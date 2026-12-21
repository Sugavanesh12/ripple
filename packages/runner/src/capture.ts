import { chromium, type Page } from 'playwright';
import axe from 'axe-core';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import { installRenderTracking, trackPageActivity } from './settle.ts';
import { serve, type Recipe } from './build.ts';
import type { Capture, Checkpoint, FlowRegistry, Side, Trace } from './types.ts';

declare global { interface Window { axe: typeof axe } }

function canonicalJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalJson);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([k, v]) => [k, canonicalJson(v)]));
  return value;
}
function requestBody(raw: string | null) {
  if (raw === null) return null;
  try { return JSON.stringify(canonicalJson(JSON.parse(raw))); } catch { return raw; }
}
function counted<T extends object>(entries: T[]) {
  const groups = new Map<string, T & { count: number }>();
  for (const entry of entries) {
    const key = JSON.stringify(entry);
    const group = groups.get(key);
    if (group) group.count++;
    else groups.set(key, { ...entry, count: 1 });
  }
  return [...groups.values()];
}
type Options = { requireRouteCheckpoint?: boolean; repo: string; trace: Trace; side: Side; artifactDir: string; flows: FlowRegistry; recipe: Recipe; prepare(page: Page): Promise<void> };

export async function capture({ requireRouteCheckpoint, repo, trace, side, artifactDir, flows, recipe, prepare }: Options): Promise<Capture> {
  const selected = trace.routes.filter(r => r.existsOn === 'both' || r.existsOn === side);
  const result: Capture = { side, revision: trace[side], status: 'complete', coverage: [], checkpoints: [], errors: [] };
  function issue(route: string | null, cause: unknown, nextAction: string) {
    result.status = 'incomplete';
    result.errors.push({ route, checkpoint: null, message: cause instanceof Error ? cause.message : String(cause), nextAction });
  }
  for (const { route } of selected) {
    const flow = flows[route];
    result.coverage.push({ route, status: flow ? 'error' : 'not checked', required: flow ? [...flow.checkpoints, 'flow-end'] : [] });
    if (!flow) issue(route, 'Missing flow', 'Define a flow for this route.');
  }
  if (!result.coverage.some(row => row.status === 'error')) return result;
  const temp = await mkdtemp(join(tmpdir(), 'ripple-build-'));
  let server: Awaited<ReturnType<typeof serve>> | undefined;
  let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined;
  try {
    await mkdir(join(artifactDir, 'assets'), { recursive: true });
    server = await serve(await recipe(repo, result.revision, join(temp, 'checkout')));
    const { origin } = server;
    browser = await chromium.launch();
    for (const row of result.coverage) {
      if (row.status === 'not checked') continue;
      const context = await browser.newContext({ baseURL: origin, viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'UTC', colorScheme: 'light', reducedMotion: 'reduce', serviceWorkers: 'block' });
      try {
        await context.route('**/*', r => new URL(r.request().url()).origin === origin ? r.continue() : r.abort());
        const page = await context.newPage();
        page.setDefaultTimeout(10000);
        const activity = trackPageActivity(page);
        const screen = (url = page.url()) => {
          const location = new URL(url);
          return location.origin === origin ? location.pathname : undefined;
        };
        const requests: Omit<Checkpoint['requests'][number], 'count'>[] = [];
        const errors: Omit<Checkpoint['consoleErrors'][number], 'count'>[] = [];
        page.on('request', req => {
          if (!['xhr', 'fetch'].includes(req.resourceType())) return;
          const url = new URL(req.url()); url.searchParams.sort();
          const route = screen(req.frame().url()) ?? screen();
          requests.push({ route, method: req.method(), pathAndQuery: url.pathname + url.search, body: requestBody(req.postData()) });
        });
        page.on('console', msg => { if (msg.type() === 'error') errors.push({ route: screen(), message: msg.text().replaceAll(origin, '<origin>') }); });
        page.on('pageerror', err => errors.push({ route: screen(), message: err.message.replaceAll(origin, '<origin>') }));
        await prepare(page);
        await page.addInitScript(installRenderTracking);
        await page.addInitScript(() => {
          document.addEventListener('DOMContentLoaded', () => {
            const style = document.createElement('style');
            style.textContent = '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}';
            document.head.append(style);
          }, { once: true });
        });
        const seen = new Set<string>();
        async function checkpoint(page: Page, id: string, observation?: Checkpoint['observation']) {
          if (seen.has(id)) throw Error('Duplicate checkpoint ' + id);
          const version = await activity.settle();
          const route = screen();
          if (!route) throw Error('No demo screen was loaded at checkpoint ' + id);
          if (route !== row.route) observation = undefined;
          if (!observation && id !== 'flow-error') observation = await flows[route]?.observe?.(page, id);
          const identity = route === row.route ? [route, id] : [row.route, id, route];
          const key = createHash('sha256').update(JSON.stringify(identity)).digest('hex');
          const screenshot = 'assets/' + side + '-' + key + '.png';
          const bytes = await page.screenshot({ animations: 'disabled', caret: 'hide' });
          if (!await page.evaluate(() => Boolean(window.axe))) await page.addScriptTag({ content: axe.source });
          const violations = await page.evaluate(async () => {
            const scan = await window.axe.run(document, { resultTypes: ['violations'] });
            return scan.violations.flatMap(v => v.nodes.map(node => ({ rule: v.id, target: JSON.stringify(node.target) })));
          });
          if (screen() !== route || activity.revision() !== version) {
            throw Error('Page changed during checkpoint ' + id);
          }
          await writeFile(join(artifactDir, screenshot), bytes);
          function onScreen<T extends {route?: string}>(entries: T[]) {
            return counted(entries.splice(0).map(({route: source, ...record}) =>
              source && source !== route ? {...record, route: source} : record));
          }
          result.checkpoints.push({ route, ...(route !== row.route && {flowRoute: row.route}), id, screenshot,
            ...(observation && {observation}), requests: onScreen(requests), consoleErrors: onScreen(errors), violations });
          seen.add(id);
        }
        try {
          await flows[row.route].run(page, checkpoint);
        } catch (error) {
          // Keep events since the last named checkpoint, including failed requests.
          if (!page.isClosed()) {
            try { await checkpoint(page, 'flow-error'); }
            catch (captureError) { issue(row.route, captureError, 'Inspect the last available checkpoint.'); }
          }
          throw error;
        }
        await checkpoint(page, 'flow-end');
        for (const id of row.required) if (!seen.has(id)) throw Error('Missing checkpoint ' + id);
        if (requireRouteCheckpoint && !result.checkpoints.some(point => !point.flowRoute && point.route === row.route)) {
          throw Error('The journey never captured its configured route ' + row.route);
        }
        row.status = 'passed';
      } catch (e) { issue(row.route, e, 'Inspect the failed flow and its last captured checkpoint.'); }
      finally { await context.close(); }
    }
  } catch (e) { issue(null, e, 'Check the build, static server and installed Chromium.'); }
  finally {
    try { await browser?.close(); } finally {
      try { await server?.close(); } finally { await rm(temp, { recursive: true, force: true, maxRetries: 3 }); }
    }
  }
  return result;
}
