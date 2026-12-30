import { Component, signal } from '@angular/core';
import {screenCards} from './screens';
import {currentEvidence, type EvidenceStatus} from './current-evidence';
import {JsonPipe} from '@angular/common';
import { bootstrapApplication } from '@angular/platform-browser';
import {overview, type ReportV1} from './report';
import {folderReport, hostedReport, type ReportSource} from './load-report';
import {visualEvidenceIds} from '../../../packages/contracts/src/report-summary.ts';

@Component({
  imports: [JsonPipe],
  selector: 'ripple-overview',
  templateUrl: './overview.html',
  styleUrl: './styles.css',
})
class Overview {
  readonly mainAnchor = location.pathname + location.search + '#main';
  readonly data = signal<{ report: ReportV1; view: ReturnType<typeof overview>; source: ReportSource; cards: ReturnType<typeof screenCards> } | null>(null);
  readonly error = signal('');
  readonly opened = signal('');
  readonly sourceIndex = signal(0);
  openScreen(url: string, focus = false) {
    this.opened.set(this.opened() === url && !focus ? '' : url);
    const data = this.data();
    if (data && !data.source.rawUrl.startsWith('blob:')) {
      // Back from a hosted screenshot can reload the app. Keep only the selection on this history entry.
      const {base, head} = data.report.trace;
      history.replaceState({...history.state, ripple: {base, head, screen: this.opened()}}, '');
    }
    if (focus) document.getElementById('screen-' + url)?.focus();
  }
  readonly isPossible = (card: ReturnType<typeof screenCards>[number]) => card.possible;
  readonly isUnchecked = (card: ReturnType<typeof screenCards>[number]) => !!card.reason;
  readonly hasChanges = (card: ReturnType<typeof screenCards>[number]) => !!card.records.length;
  linked(targets: {url:string}[] | undefined, url:string) {
    return targets?.some(t => t.url === url);
  }
  linkedFiles(targets: ReturnType<typeof overview>['sources'][number]['targets']) {
    return [...new Set(targets.flatMap(t => t.paths.flatMap(p => p.edges.filter(e =>
      e.via !== 'route' && !e.to.includes('#') && e.to !== p.changedFile).map(e => e.to))))];
  }
  readonly channels = [
    {key:'requests', label:'API requests'}, {key:'consoleErrors', label:'Console errors'},
    {key:'violations', label:'Accessibility violations'}
  ] as const;
  filename(path: string) { return path.split('#')[0].split('/').pop(); }
  readonly sample = signal(false);
  readonly snapshotPr = signal<string | null>(null);
  readonly currentPr = signal<number | null>(null);
  readonly empty = signal<EvidenceStatus | null>(null);
  readonly busy = signal(true);
  readonly signals = {visual: 'Screenshot', request: 'API request', console: 'Console error', axe: 'Accessibility', route: 'Route'};
  constructor() {
    const path = new URLSearchParams(location.search).get('report');
    if (path === null) {
      void this.open(async () => {
        const result = await currentEvidence(document.baseURI);
        if ('message' in result) {
          this.empty.set(result);
          return;
        }
        return result;
      });
    } else {
      void this.open(async () => {
        const url = new URL(path, document.baseURI);
        const sample = ['replay/report.json', 'sample/report.json', 'shared-state/report.json']
          .some(file => url.pathname === new URL(file, document.baseURI).pathname);
        const snapshot = url.pathname.match(/\/reports\/pr-([1-9]\d*)\/report\.json$/)?.[1];
        return {source: await hostedReport(url), sample, snapshot};
      });
    }
  }

  selectFolder(input: HTMLInputElement) {
    const files = Array.from(input.files ?? []);
    input.value = '';
    if (files.length) void this.open(async () => ({source: await folderReport(files)}));
  }

  private async open(load: () => Promise<{source: ReportSource; pr?: number; snapshot?: string; sample?: boolean; ids?: Map<string, number>} | undefined>) {
    this.busy.set(true);
    this.error.set('');
    let pending: ReportSource | undefined;
    try {
      const selected = await load();
      if (!selected) return;
      const source = pending = selected.source;
      const report = source.report;
      const view = overview(report, selected.ids ?? await visualEvidenceIds(report, source.read));
      this.data()?.source.close();
      const saved = history.state?.ripple;
      const restore = !source.rawUrl.startsWith('blob:') && saved?.head === report.trace.head
        && saved.base === report.trace.base && view.routes.some(route => route.url === saved.screen);
      this.opened.set(restore ? saved.screen : '');
      this.sourceIndex.set(0);
      this.data.set({report, view, source, cards:screenCards(report, view)});
      this.sample.set(selected.sample ?? false);
      this.snapshotPr.set(selected.snapshot ?? null);
      this.currentPr.set(selected.pr ?? null);
      this.empty.set(null);
      pending = undefined;
    } catch (e) {
      this.error.set(e instanceof SyntaxError ? 'The report file contains invalid JSON.' :
        e instanceof Error ? e.message : 'The report could not be loaded.');
    } finally {
      pending?.close();
      this.busy.set(false);
    }
  }
}
async function start() {
  const query = new URLSearchParams(location.search);
  if (query.has('report') || query.get('view') === 'developer') {
    return bootstrapApplication(Overview);
  }
  const {Story} = await import('./story');
  document.title = 'Ripple · The £10 surprise';
  return bootstrapApplication(Story);
}

start().catch(console.error);
