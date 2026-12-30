export type Side = 'base' | 'head';
export type TracePath = { side: Side; changedFile: string; edges: {from: string; via: string; to: string}[] };
export type Route = {route: string; existsOn: Side | 'both'; paths: TracePath[]};
type ScreenEvent = {route?: string} & Record<string, unknown>;
type Capture = {
  side: Side; revision: string; status: 'complete' | 'incomplete';
  coverage: {route: string; status: 'passed' | 'not checked' | 'error'; required: string[]}[];
  checkpoints: {route: string; flowRoute?: string; id: string; screenshot: string; requests?: ScreenEvent[]; consoleErrors?: ScreenEvent[]; violations?: unknown[]; observation?: {label:string; value:string}}[];
  errors: {route: string | null; message: string; nextAction: string}[];
};
export type Finding = {
  classification: 'intended' | 'possible-side-effect'; route: string; checkpoint: string | null;
  signal: 'visual' | 'request' | 'console' | 'axe' | 'route'; kind: string; detail: string;
  baseEvidence: string | null; headEvidence: string | null; diffImage: string | null;
  previews?: {before:string; after:string};
  changedPixels?: number | null;
};
export interface ReportV1 {
  schemaVersion: 1;
  trace: {base: string; head: string; mode: 'affected' | 'all'; routes: Route[];
    changedFiles: {path: string; oldPath: string | null; status: string;
      patch?: {text: string; truncated: boolean; note?: string}}[];
    unresolved: {file: string; reason: string}[]};
  intent: {status: string; route: string | null; routes?: string[]};
  verdict: 'clear' | 'review' | 'incomplete';
  findings: Finding[];
  captures: Record<Side, Capture>;
  diagnostics: {message: string; nextAction: string}[];
}

export function safeAsset(path: string | null): path is string {
  return !!path && /^assets\/[\w-]+\.png$/.test(path) && path.trim() === path;
}

export async function visualEvidenceIds(report: ReportV1, read: (path: string) => Promise<Uint8Array>) {
  const candidates = Map.groupBy(report.findings.filter(f => f.signal === 'visual'),
    f => JSON.stringify([f.route, f.classification, f.kind, f.detail, f.changedPixels]));
  const paths = new Set<string>();
  for (const group of candidates.values()) {
    if (group.length < 2) continue;
    for (const f of group) for (const path of [f.baseEvidence, f.headEvidence]) if (path) paths.add(path);
  }
  const ids = new Map<string, number>();
  const images = new Map<number, {bytes:Uint8Array; id:number}[]>();
  for (const path of paths) {
    if (!safeAsset(path)) continue;
    try {
      const bytes = await read(path);
      if (![137,80,78,71,13,10,26,10].every((n,i) => bytes[i] === n)) continue;
      const bucket = images.get(bytes.length) ?? [];
      const match = bucket.find(other => bytes.every((n,i) => n === other.bytes[i]));
      const id = match?.id ?? ids.size;
      if (!match) bucket.push({bytes, id});
      images.set(bytes.length, bucket);
      ids.set(path, id);
    } catch { /* Leave unverifiable screenshots as separate findings. */ }
  }
  return ids;
}

function routeCoverage(report: ReportV1, route: Route) {
  const sides: Side[] = route.existsOn === 'both' ? ['base', 'head'] : [route.existsOn];
  const states = sides.map(side => {
    const capture = report.captures[side];
    const rows = capture.coverage.filter(row => row.route === route.route);
    if (capture.side !== side || capture.revision !== report.trace[side] || rows.length > 1) return 'error';
    const row = rows[0];
    if (!row || row.status === 'not checked') return 'not checked';
    if (row.status === 'error' || !row.required.length) return 'error';
    const points = capture.checkpoints.filter(point => (point.flowRoute ?? point.route) === route.route).map(point => point.id);
    return row.required.every(id => points.includes(id)) && new Set(points).size === points.length ? 'checked' : 'error';
  });
  if (states.includes('error')) return 'error';
  return states.includes('not checked') ? 'not checked' : 'checked';
}

type RawRecord = {number: number; finding: Finding};
type Change = Finding & {raw: RawRecord[]};

function requestEndpoint(f: Finding) {
  if (f.signal !== 'request' || !['added','removed'].includes(f.kind)) return;
  const evidence = f.kind === 'added' ? f.headEvidence : f.baseEvidence;
  const match = evidence?.match(/^\d+ × (.+)$/s);
  if (!match) return;
  try {
    const request = JSON.parse(match[1]);
    if (typeof request?.method === 'string' && typeof request.pathAndQuery === 'string') {
      return {method: request.method, url: request.pathAndQuery};
    }
  } catch { /* Unrecognized evidence stays separate. */ }
  return;
}

function changesFor(report: ReportV1, imageIds: ReadonlyMap<string, number>) {
  const rows: RawRecord[] = report.findings.map((finding, index) => ({finding, number:index+1}));
  const requests = new Map<string, RawRecord[]>();
  for (const row of rows) {
    const f = row.finding, endpoint = requestEndpoint(f);
    if (!endpoint) continue;
    const key = JSON.stringify([f.route, f.checkpoint, f.classification, endpoint.method, endpoint.url]);
    const group = requests.get(key) ?? [];
    group.push(row);
    requests.set(key, group);
  }
  const replacements = new Map<RawRecord, Change>();
  const consumed = new Set<RawRecord>();
  for (const pair of requests.values()) {
    if (pair.length !== 2) continue;
    const removed = pair.find(r => r.finding.kind === 'removed');
    const added = pair.find(r => r.finding.kind === 'added');
    if (!removed || !added) continue;
    const endpoint = requestEndpoint(removed.finding)!;
    replacements.set(pair[0], {...removed.finding, kind:'changed', detail:endpoint.method + ' ' + endpoint.url,
      headEvidence:added.finding.headEvidence, raw:pair});
    consumed.add(pair[1]);
  }
  const changes: Change[] = [];
  const pictures = new Map<string, Change>();
  for (const row of rows) {
    if (consumed.has(row)) continue;
    const f = row.finding;
    const change = replacements.get(row) ?? {...f, raw:[row]};
    const before = imageIds.get(f.baseEvidence ?? ''), after = imageIds.get(f.headEvidence ?? '');
    if (f.signal === 'visual' && before !== undefined && after !== undefined) {
      const key = JSON.stringify([f.route, f.classification, f.kind, f.detail, f.changedPixels, before, after]);
      const previous = pictures.get(key);
      if (previous) { previous.raw.push(row); continue; }
      pictures.set(key, change);
    }
    changes.push(change);
  }
  return changes;
}

export function reportSummary(report: ReportV1, imageIds: ReadonlyMap<string, number>) {
  const routes = report.trace.routes.map(route => ({
    url: route.route, status: routeCoverage(report, route)
  }));
  const affected = routes.length;
  const errors = routes.filter(route => route.status === 'error').length;
  const checked = routes.filter(route => route.status === 'checked').length;
  const unchecked = affected - checked - errors;
  const changes = changesFor(report, imageIds);
  const unexpected = changes.filter(f => f.classification === 'possible-side-effect');
  const intended = changes.filter(f => f.classification === 'intended');
  const screens = new Set(unexpected.map(f => f.route)).size;
  const incomplete = report.verdict === 'incomplete' || checked !== affected || report.diagnostics.length > 0
    || Object.values(report.captures).some(c => c.status === 'incomplete' || c.errors.length > 0)
    || (affected === 0 && (changes.length > 0 || report.trace.unresolved.length > 0
      || Object.values(report.captures).some(c => c.coverage.length > 0 || c.checkpoints.length > 0)))
    || (report.verdict === 'review' && !unexpected.length);
  return {routes, checked, affected, unchecked, errors, unexpected, intended, screens, incomplete};
}
