import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {assetUrl, overview, type ReportV1} from '../src/report.ts';

function plant(): ReportV1 {
  return JSON.parse(readFileSync(new URL('../public/sample/report.json', import.meta.url), 'utf8'));
}

function completed(): ReportV1 {
  const report = plant();
  report.captures.head = structuredClone(report.captures.base);
  report.captures.head.side = 'head';
  report.captures.head.revision = report.trace.head;
  report.diagnostics = [];
  report.verdict = 'review';
  return report;
}

test('real planted run keeps the finding and incomplete status in the headline', () => {
  const v = overview(plant());
  assert.equal(v.headline, '1 screen has a possible side effect · Check incomplete');
  assert.deepEqual([v.affected, v.checked, v.unchecked, v.errors], [1, 0, 0, 1]);
  assert.equal(v.routes[0].paths.length, 1);
  assert.equal(v.routes[0].paths[0].revision, 'Base and head');
});

test('complete comparison renders review, plural findings or clear according to classification', () => {
  const r = completed();
  assert.equal(overview(r).headline, '1 screen has a possible side effect');
  r.findings.push(structuredClone(r.findings[0]));
  assert.equal(overview(r).headline, '1 screen has a possible side effect');
  r.findings.forEach(f => f.classification = 'intended');
  r.verdict = 'clear';
  assert.equal(overview(r).headline, 'No side effects found');
  assert.equal(overview(r).checked, 1);
  r.verdict = 'incomplete';
  assert.equal(overview(r).headline, '2 intended differences · Check incomplete');
});

test('zero routes with contradictory findings cannot be treated as unaffected', () => {
  const report = completed();
  report.trace.routes = [];
  report.trace.unresolved = [];
  for (const side of Object.values(report.captures)) {
    side.coverage = [];
    side.checkpoints = [];
  }
  report.verdict = 'clear';
  report.findings[0].classification = 'intended';
  assert.equal(overview(report).incomplete, true);
});

test('zero routes with leftover capture evidence is incomplete', () => {
  const report = completed();
  report.trace.routes = [];
  report.trace.unresolved = [];
  report.findings = [];
  report.verdict = 'clear';
  for (const side of Object.values(report.captures)) side.coverage = [];
  assert.equal(overview(report).incomplete, true);
  for (const side of Object.values(report.captures)) side.checkpoints = [];
  assert.equal(overview(report).incomplete, false);
  report.captures.head.coverage.push({route:'/booking/step-4', required:[], status:'error'});
  assert.equal(overview(report).incomplete, true);
});

test('missing flow and missing required checkpoint each override a clear verdict', () => {
  const r = completed();
  r.findings = [];
  r.verdict = 'clear';
  r.captures.head.checkpoints.pop();
  assert.equal(overview(r).errors, 1);
  assert.equal(overview(r).headline, 'Check incomplete');
  r.captures.head.coverage = [];
  assert.equal(overview(r).unchecked, 1);
  assert.equal(overview(r).headline, 'Check incomplete');
  r.trace.routes[0].existsOn = 'base';
  assert.equal(overview(r).headline, 'No side effects found');
});

test('only local evidence PNGs can become image links', () => {
  const origin = new URL('https://example.test/reports/run/report.json');
  assert.equal(assetUrl('assets/base-a.png', origin), 'https://example.test/reports/run/assets/base-a.png');
  for (const path of [null, 'https://example.test/image.png', '../base.png', 'assets/../base.png', 'assets/a.svg']) {
    assert.equal(assetUrl(path, origin), null);
  }
});

test('one changed file branches to four routes and the request pairs group while unverified screenshots stay distinct', () => {
  const r: ReportV1 = JSON.parse(readFileSync(new URL('../public/shared-state/report.json', import.meta.url), 'utf8'));
  const v = overview(r);
  assert.deepEqual(v.groups.map(g => [g.url, g.records.length, g.intended, g.possible]), [
    ['/booking/step-4',4,0,4], ['/booking/step-2',3,3,0]
  ]);
  assert.equal(v.sources.length, 1);
  assert.deepEqual(v.sources[0].targets.map(t => t.change), ['No change','Changed on intended route, please review','No change','Possible side effect']);
  r.captures.head.coverage = r.captures.head.coverage.filter(c => c.route !== '/booking/step-1');
  assert.equal(overview(r).sources[0].targets[0].change, 'Check incomplete');
});

test('impact map preserves rename witnesses and explains run-all without fabricating a path', () => {
  const report = plant();
  const renamed = report.trace.changedFiles[0];
  renamed.oldPath = renamed.path;
  renamed.path = 'apps/booking/src/renamed.ts';
  renamed.status = 'R';
  report.trace.mode = 'all';
  report.trace.changedFiles.push({path:'global.css', oldPath:null, status:'M'});
  report.trace.unresolved = [{file:'global.css', reason:'Global stylesheet'}];
  const {sources, otherRoutes} = overview(report);
  assert.equal(sources[0].targets[0].paths[0].changedFile, renamed.oldPath);
  assert.deepEqual(sources[1].reasons, ['Global stylesheet']);
  assert.deepEqual(sources[1].targets.map(r => [r.url,r.paths.length]), [['/booking/step-4',0]]);
  assert.deepEqual(otherRoutes, []);
});

test('sample has six display changes and every raw record has exactly one home', () => {
  const dir = new URL('../public/shared-state/', import.meta.url);
  const r: ReportV1 = JSON.parse(readFileSync(new URL('report.json',dir), 'utf8'));
  const original = JSON.stringify(r);
  const ids = new Map<string,number>();
  const unique: Buffer[] = [];
  for (const f of r.findings.filter(f => f.signal === 'visual')) {
    for (const path of [f.baseEvidence!, f.headEvidence!]) {
      const bytes = readFileSync(new URL(path,dir));
      const match = unique.findIndex(b => b.equals(bytes));
      ids.set(path,match >= 0 ? match : unique.push(bytes)-1);
    }
  }
  const v = overview(r,ids);
  assert.equal(v.headline, '1 screen has a possible side effect');
  assert.deepEqual(v.groups.map(g => g.description), ['3 changes on step 4','3 changes on step 2']);
  assert.deepEqual(v.groups.map(g => g.records.map(f => f.raw.map(raw => raw.number))), [
    [[5],[6,9],[7,8]], [[1],[2],[3,4]]
  ]);
  assert.equal(v.groups[0].records[2].kind, 'changed');
  assert.equal(v.groups[0].records[2].baseEvidence, r.findings[6].baseEvidence);
  assert.equal(v.groups[0].records[2].headEvidence, r.findings[7].headEvidence);
  assert.equal(JSON.stringify(r), original);
});

test('different screens, methods, URLs, checkpoints and ambiguous bodies stay distinct', () => {
  const r: ReportV1 = JSON.parse(readFileSync(new URL('../public/shared-state/report.json',import.meta.url), 'utf8'));
  const [removed,added] = r.findings.filter(f => f.signal === 'request' && f.route.endsWith('step-4'));
  const other = {...added, route:'/another'};
  r.findings = [removed,added,other];
  assert.equal(overview(r).headline, '2 screens have possible side effects');
  for (const different of [
    other, {...added,checkpoint:'later'}, {...added,headEvidence:added.headEvidence!.replace('POST','PUT')},
    {...added,headEvidence:added.headEvidence!.replace('/api/confirm','/api/confirm?retry=1')},
    {...added,headEvidence:'unrecognized request'}, {...added,classification:'intended' as const}
  ]) {
    r.findings = [removed,different];
    assert.equal(overview(r).findings.length,2);
  }
  r.findings = [removed,added,{...added,headEvidence:added.headEvidence!.replace('130','140')}];
  assert.equal(overview(r).findings.length,3);
});
