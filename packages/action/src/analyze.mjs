import {reportSummary, visualEvidenceIds} from '../../contracts/src/report-summary.ts';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile, appendFile, readdir, lstat } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const digest = body => createHash('sha256').update(body ?? '').digest('hex');

export function pullRequest(event) {
  const pr = event.pull_request;
  if (!Number.isSafeInteger(pr?.number) || pr.number < 1 ||
      ![pr.base?.sha, pr.head?.sha].every(sha => typeof sha === 'string' && /^[0-9a-f]{40}$/.test(sha)) ||
      (pr.body != null && typeof pr.body !== 'string')) {
    throw new Error('Invalid pull request event');
  }
  return pr;
}

export function summarize(report, imageIds = new Map()) {
  const {trace, captures, findings, verdict} = report;
  if (report.schemaVersion !== 1 || !['clear', 'review', 'incomplete'].includes(verdict) ||
      !Array.isArray(trace?.routes) || !Array.isArray(findings) || !Array.isArray(report.diagnostics)) {
    throw new Error('Invalid Ripple report');
  }
  const sides = ['base', 'head'];
  if (trace.routes.some(route => !['base', 'head', 'both'].includes(route.existsOn))) {
    throw new Error('Invalid route presence');
  }
  for (const side of sides) {
    const capture = captures[side];
    if (capture.side !== side || capture.revision !== trace[side] ||
        !['complete', 'incomplete'].includes(capture.status) ||
        !Array.isArray(capture.coverage) || !Array.isArray(capture.errors)) {
      throw new Error('Invalid Ripple capture');
    }
  }
  if (findings.some(f => !['intended', 'possible-side-effect'].includes(f.classification))) {
    throw new Error('Invalid finding classification');
  }
  const {incomplete, affected, checked, unexpected, intended} = reportSummary(report, imageIds);
  return {verdict: incomplete ? 'incomplete' : unexpected.length ? 'review' : 'clear',
    routes: affected, checked, possible: unexpected.length, intended: intended.length};
}

async function verifyArtifact(reportPath) {
  const assets = join(dirname(reportPath), 'assets');
  const assetDir = await lstat(assets).catch(error => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
  if (assetDir && !assetDir.isDirectory()) throw new Error('Invalid screenshot directory');
  const names = assetDir ? await readdir(assets) : [];
  if (names.length > 200 || names.some(name => !/^[\w-]+\.png$/.test(name))) {
    throw new Error('Invalid evidence asset list');
  }
  let bytes = 0;
  for (const path of [reportPath, ...names.map(name => join(assets, name))]) {
    const info = await lstat(path);
    if (!info.isFile()) throw new Error('Invalid evidence file');
    bytes += info.size;
  }
  if (bytes > 64 * 1024 * 1024) throw new Error('Report exceeds the artifact size limit');
}

export function headline({verdict, routes}) {
  if (verdict === 'clear') return routes === 0 ? 'No affected screens' : 'No side effects found';
  return verdict === 'review' ? 'Review possible side effects' : 'Check incomplete';
}

export function feedback(report, imageIds) {
  const {routes, unexpected, intended, incomplete} = reportSummary(report, imageIds);
  const selected = new Set(routes.map(route => route.url));
  for (const {route} of [...unexpected, ...intended]) {
    if (!selected.has(route)) {
      routes.push({url:route, status:'observed during another journey'});
      selected.add(route);
    }
  }
  const lines = ['| Route | Coverage | Outside intent | Intended |','| --- | --- | --- | --- |'];
  for (const {url, status} of routes.slice(0, 100)) {
    const label = /^\/[\w/-]{0,180}$/.test(url) ? url : '(see report)';
    const outside = unexpected.filter(change => change.route === url).length;
    const inside = intended.filter(change => change.route === url).length;
    lines.push('| ' + label + ' | ' + status + ' | ' + outside + ' | ' + inside + ' |');
  }
  if (routes.length > 100) lines.push('', (routes.length - 100) + ' additional routes in the artifact.');
  if (routes.length) return lines.join('\n');
  return incomplete ? 'Route coverage could not be confirmed.' : 'No affected routes selected. No journeys ran.';
}

export function comparisonRefs(pr, git) {
  const base = git('merge-base', pr.base.sha, pr.head.sha);
  if (!/^[0-9a-f]{40}$/.test(base)) throw Error('Invalid merge base');
  return {base,head:pr.head.sha};
}

async function main() {
  const pr = pullRequest(JSON.parse(await readFile(process.env.GITHUB_EVENT_PATH, 'utf8')));
  const repo = process.cwd();
  const out = resolve(process.argv[2]);
  const git = (...args) => execFileSync('git', args, {encoding:'utf8'}).trim();
  const {base, head} = comparisonRefs(pr, git);
  const {check} = await import('../../cli/src/check.ts');
  const result = await check({repo, base, head, output:join(out,'report'),
    intentText:Buffer.byteLength(pr.body ?? '') <= 65536 ? pr.body ?? '' : ''});
  if (result.report.trace.base !== base || result.report.trace.head !== head) throw Error('Unexpected comparison revisions');
  await verifyArtifact(result.path);
  const imageIds = await visualEvidenceIds(result.report, path => readFile(join(dirname(result.path), path)));
  const counts = summarize(result.report, imageIds);
  await mkdir(join(out, 'summary'), {recursive:true});
  await writeFile(join(out, 'summary', 'summary.json'), JSON.stringify({
    version:1, pr:pr.number, head:pr.head.sha, base:pr.base.sha, bodyDigest:digest(pr.body), ...counts
  }));
  await appendFile(process.env.GITHUB_STEP_SUMMARY,
    '## Ripple · ' + headline(counts) + '\n\nRoutes checked: ' + counts.checked + '/' + counts.routes +
    '\n\nPossible side effects: ' + counts.possible + ' / On intended route: ' + counts.intended +
    '\n\nCompared merge base ' + base + ' with PR head ' + head +
    '\n\n' + feedback(result.report, imageIds) + '\n\nDownload the report artifact for screenshots and details.\n');
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    await main();
  } catch (error) {
    // Print one escaped line so PR-controlled messages cannot become workflow commands.
    const detail = JSON.stringify(String(error?.message ?? error).slice(0, 1000))
      .replaceAll(':', '\\u003a').replaceAll('[', '\\u005b');
    console.error('Ripple tooling failure: ' + detail);
    process.exitCode = 1;
  }
}
