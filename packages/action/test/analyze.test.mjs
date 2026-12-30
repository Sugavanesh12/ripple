import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {visualEvidenceIds} from '../../contracts/src/report-summary.ts';
import { test } from 'node:test';
import { digest, pullRequest, summarize, comparisonRefs, feedback, headline } from '../src/analyze.mjs';

const sample = () => JSON.parse(readFileSync('apps/report-ui/public/shared-state/report.json'));
const partial = () => JSON.parse(readFileSync('apps/report-ui/public/sample/report.json'));

test('PR text is preserved as data, and changes to the description have distinct digests', () => {
  const body = '$(touch example)\n<script>example</script>\nripple-intent: /booking/step-2';
  const pr = {number:2, body, base:{sha:'a'.repeat(40)}, head:{sha:'b'.repeat(40)}};
  assert.equal(pullRequest({pull_request:pr}).body, body);
  assert.notEqual(digest(body), digest(body.replace('step-2','step-4')));
  assert.throws(() => pullRequest({pull_request:{...pr, head:{sha:'HEAD'}}}));
});

test('real reports distinguish findings and incomplete runs from invalid reports', async () => {
  const ids = await visualEvidenceIds(sample(), path => readFileSync('apps/report-ui/public/shared-state/' + path));
  assert.deepEqual(summarize(sample(), ids), { verdict:'review', routes:4, checked:4, possible:3, intended:3 });
  assert.deepEqual(summarize(sample()), { verdict:'review', routes:4, checked:4, possible:4, intended:3 });
  assert.deepEqual(summarize(partial()), { verdict:'incomplete', routes:1, checked:0, possible:1, intended:0 });
  const report = sample();
  report.captures.head.coverage[0].status = 'not checked';
  assert.equal(summarize(report).verdict, 'incomplete');
  assert.equal(summarize(report).checked, 3);
  report.captures.head.revision = 'bad';
  assert.throws(() => summarize(report), /Invalid Ripple capture/);
});

test('any capture error makes a valid report incomplete even when every route passed', () => {
  const report = sample();
  report.captures.head.errors.push({message:'Interrupted'});
  assert.equal(summarize(report).verdict, 'incomplete');
});

test('intent text classifies only an exact, unique and known route through the real comparator', async () => {
  const {compare} = await import('../../compare/src/compare.ts');
  const route = '/booking/step-4';
  const trace = {base:'a'.repeat(40), head:'b'.repeat(40), routes:[{route, existsOn:'head'}]};
  const capture = side => ({side, revision:trace[side], status:'complete', coverage:[], errors:[], checkpoints:[]});
  const base = capture('base'), head = capture('head');
  head.coverage = [{route, status:'not checked', required:[]}];
  for (const [intentText, classification] of [
    ['untrusted $(text)\nripple-intent: /booking/step-4', 'intended'],
    ['ripple-intent: /booking/step-4 $(text)', 'possible-side-effect'],
    ['ripple-intent: /booking/step-4\nripple-intent: /booking/step-4', 'possible-side-effect'],
    ['ripple-intent: /unknown', 'possible-side-effect'],
  ]) {
    const report = compare({trace, base, head, intentText, artifactDir:'.'});
    assert.equal(report.findings[0].classification, classification);
    assert.equal(summarize(report).verdict, 'incomplete');
  }
});

test('merge base and exact head are distinct from the event base tip', () => {
  const pr = {base:{sha:'a'.repeat(40)}, head:{sha:'b'.repeat(40)}};
  const result = comparisonRefs(pr, (...args) => {
    assert.deepEqual(args, ['merge-base',pr.base.sha,pr.head.sha]);
    return 'c'.repeat(40);
  });
  assert.deepEqual(result,{base:'c'.repeat(40),head:pr.head.sha});
});

test('feedback lists coverage and suppresses arbitrary Markdown from route names', () => {
  const report = sample();
  assert.match(feedback(report,new Map()), /\/booking\/step-4 \| checked/);
  report.trace.routes[0].route = '/unexpected\n<script>unsafe</script>';
  const rendered = feedback(report,new Map());
  assert.doesNotMatch(rendered,/unsafe/);
  assert.match(rendered,/\(see report\)/);
  assert.match(rendered,/not checked|error/);
  report.trace.routes = [];
  assert.match(feedback(report,new Map()),/observed during another journey/);
});

test('a zero-route summary distinguishes no checks from a failed or contradictory run', () => {
  const report = sample();
  report.trace.routes = [];
  report.trace.unresolved = [];
  report.findings = [];
  report.verdict = 'clear';
  assert.equal(headline(summarize(report)), 'Check incomplete');
  assert.match(feedback(report,new Map()), /could not be confirmed/);
  for (const capture of Object.values(report.captures)) {
    capture.coverage = [];
    capture.checkpoints = [];
  }
  assert.equal(headline(summarize(report)), 'No affected screens');
  assert.match(feedback(report,new Map()), /No journeys ran/);
  report.verdict = 'incomplete';
  assert.equal(headline(summarize(report)), 'Check incomplete');
});
