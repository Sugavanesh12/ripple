import {test, expect} from '@playwright/test';
import axe from 'axe-core';
import {createHash} from 'node:crypto';
import type {Page} from '@playwright/test';
import {readFileSync, mkdirSync, readdirSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import type {ReportV1} from '../src/report';

function plant(): ReportV1 {
  return JSON.parse(readFileSync('apps/report-ui/public/sample/report.json', 'utf8'));
}

async function checkAccessibility(page: Page) {
  await page.addScriptTag({content:axe.source});
  const issues = await page.evaluate(async () => (await (window as unknown as {axe:typeof axe}).axe.run(document,
    {runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]));
  expect(issues).toEqual([]);
}

test('evidence map, keyboard-operated slider, raw details and responsive capture', async ({page}, info) => {
  await page.goto('/?report=replay/report.json');
  await expect(page.getByRole('heading', {name: '2 screens have possible side effects'})).toBeVisible();
  await expect(page.locator('.card')).toHaveCount(4);
  await expect(page.locator('.source')).toContainText('booking-state.ts');
  await expect(page.locator('.patch .plus')).toContainText('10');
  await expect(page.locator('.summary').last()).toContainText('Total due: £120 → £130');
  await expect(page.locator('.summary .amber')).toHaveCount(2);
  await expect(page.getByText('Screen files that use it')).toBeVisible();
  await expect(page.locator('.card img')).toHaveCount(8);
  for (const img of await page.locator('.card img').all()) await img.evaluate(async e => (e as HTMLImageElement).decode());
  const screenshot = (name:string) => page.screenshot({path:'test-results/report-ui/' + info.project.name + '-' + name + '.png',fullPage:true});
  await screenshot('side-effect');
  await page.getByRole('button', {name:/^Review \/booking/}).click();
  await expect(page.locator('.summary').first()).toBeFocused();
  const slider = page.getByRole('slider');
  await slider.focus();
  await page.keyboard.press('ArrowRight');
  await expect(slider).toHaveValue('51');
  await expect(page.locator('.overlay')).toHaveCSS('clip-path','inset(0px 0px 0px 51%)');
  for (const label of ['API requests','Console errors','Accessibility violations','Code path']) {
    await page.getByText(label,{exact:true}).click();
  }
  await expect(page.locator('.evidence')).toContainText('/api/trips');
  await expect(page.locator('.evidence')).toContainText('None recorded');
  await expect(page.locator('.evidence')).toContainText('booking-state.ts');
  await checkAccessibility(page);
  await page.getByText('Show technical details').click();
  await expect(page.getByRole('link',{name:/View raw report/})).toBeVisible();
  if (info.project.name === 'mobile') await page.setViewportSize({width:320,height:700});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('archived incomplete report gives the reason and fallback for missing code', async ({page}, info) => {
  await page.goto('/?report=sample/report.json');
  await expect(page.locator('.hero h2')).toContainText('Check incomplete');
  await expect(page.locator('.verdict')).toContainText('£120');
  await expect(page.getByText('Code lines not available for this report')).toBeVisible();
  await page.screenshot({path:'test-results/report-ui/'+info.project.name+'-incomplete.png',fullPage:true});
  await page.locator('.summary').click();
  await expect(page.locator('.evidence .alert')).toContainText('Not checked');
});

test('clear verdict requires full coverage and renders diff text literally', async ({page},info) => {
  const report = JSON.parse(readFileSync('apps/report-ui/public/replay/report.json','utf8'));
  report.findings = [];
  report.verdict = 'clear';
  report.trace.changedFiles[0].patch.text = '+<b id="raw-patch">literal diff</b>';
  await page.route('**/replay/report.json',route=>route.fulfill({json:report}));
  await page.goto('/?report=replay/report.json');
  await expect(page.getByRole('heading',{name:'All clear'})).toBeVisible();
  await expect(page.locator('.patch')).toContainText('<b id="raw-patch">');
  await expect(page.locator('#raw-patch')).toHaveCount(0);
  report.captures.head.coverage[0].status='not checked';
  await page.reload();
  await expect(page.locator('.hero h2')).toContainText('Check incomplete');
  await expect(page.getByRole('heading',{name:'All clear'})).toHaveCount(0);
});

test('rejects unsupported and malformed reports without showing a clear verdict', async ({page}) => {
  await page.route('**/bad.json', route => route.fulfill({json: {schemaVersion: 2}}));
  await page.goto('/?report=bad.json');
  await expect(page.getByRole('alert')).toContainText('Check incomplete');
  await expect(page.getByText('No side effects found')).toHaveCount(0);
  const malformed = plant();
  await page.route('**/malformed.json', route => route.fulfill({json:{
    ...malformed, findings: [{...malformed.findings[0], diffImage: '../outside.png'}]
  }}));
  await page.goto('/?report=malformed.json');
  await expect(page.getByRole('alert')).toContainText('Ripple v1 report format');
});

test('opens the extracted planted report offline and preserves all raw records', async ({page, context}) => {
  await page.route('https://api.github.com/**/pulls?**', route => route.fulfill({json: []}));
  const folder = resolve(process.env.RIPPLE_IMPORT_FOLDER ?? 'apps/report-ui/public/shared-state');
  await page.goto('/?view=developer');
  const button = page.getByRole('button', {name:'Open report'});
  await expect(button).toBeEnabled();
  await expect(button).toHaveAccessibleDescription('Extract the report ZIP, then select its folder.');
  await context.setOffline(true);
  const chooser = page.waitForEvent('filechooser');
  await button.click();
  await (await chooser).setFiles(folder);
  await expect(page.getByText('Planted-bug sample')).toHaveCount(0);
  await page.getByText('Show technical details').click();
  await expect(page.locator('.technical')).toContainText('6 changes');
  await expect(page.locator('.card')).toHaveCount(4);
  await expect(page.locator('.coverage b')).toHaveText(['4','4','0','0']);
  const raw = page.getByRole('link', {name:'View raw report (9 findings)'});
  await expect(raw).toHaveAttribute('href', /^blob:/);
  const report = await raw.evaluate(async a => (await fetch((a as HTMLAnchorElement).href)).json());
  await expect(page.locator('.technical')).toContainText(report.trace.head.slice(0,7));
  for (const img of await page.getByRole('img').all()) {
    await expect(img).toHaveAttribute('src', /^blob:/);
    await expect.poll(() => img.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
});

test('invalid folder selections explain the error and preserve the current report', async ({page}, info) => {
  const dir = info.outputPath('folder');
  mkdirSync(dir, {recursive:true});
  writeFileSync(join(dir, 'readme.txt'), '');
  await page.goto('/?report=replay/report.json');
  await expect(page.getByRole('button', {name:'Open report'})).toBeEnabled();
  const pick = async (reason: string) => {
    await page.locator('input[type=file]').setInputFiles(dir);
    await expect(page.getByRole('alert')).toContainText(reason);
    await expect(page.getByText('Planted-bug sample')).toBeVisible();
  };
  await pick('No report.json');
  const json = join(dir, 'report.json');
  writeFileSync(json, '{');
  await pick('invalid JSON');
  writeFileSync(json, '{}');
  await pick('Ripple v1 report format');
  const report = plant();
  writeFileSync(json, JSON.stringify(report));
  await pick('Missing image');
  report.captures.base.checkpoints.length = 0;
  report.captures.head.checkpoints.length = 0;
  report.findings[0].baseEvidence = '../outside.png';
  writeFileSync(json, JSON.stringify(report));
  await pick('unsafe image path');
  mkdirSync(join(dir, 'another'));
  writeFileSync(join(dir, 'another/report.json'), '{}');
  await pick('Multiple reports');
});


test('a direct PR report link opens evidence and resolves assets under the same PR', async ({page}) => {
  const discovery: string[] = [];
  await page.route('https://api.github.com/**', route => {
    discovery.push(route.request().url());
    return route.abort();
  });
  await page.route('**/reports/pr-7/**', async route => {
    const path = new URL(route.request().url()).pathname.slice('/reports/pr-7/'.length);
    await route.fulfill({path: join('apps/report-ui/public/replay', path)});
  });
  await page.goto('/?report=reports/pr-7/report.json');
  await expect(page.locator('.sample')).toHaveText('PR #7 · Saved snapshot');
  await expect(page.getByText(/verified at load/)).toHaveCount(0);
  await expect(page.getByRole('heading', {name:'2 screens have possible side effects'})).toBeVisible();
  await expect(page.getByText('Planted-bug sample')).toHaveCount(0);
  const image = page.locator('.card img').first();
  await expect(image).toHaveAttribute('src', /\/reports\/pr-7\/assets\//);
  await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await page.locator('.summary').first().click();
  await expect(page.getByRole('slider')).toBeVisible();
  expect(discovery).toEqual([]);
  await page.locator('input[type=file]').setInputFiles(resolve('apps/report-ui/public/shared-state'));
  await expect(page.getByText(/Saved snapshot/)).toHaveCount(0);
});


test('zero affected screens never suggests any screens passed', async ({page}) => {
  const report: ReportV1 = JSON.parse(fixtureReport.toString());
  report.trace.routes = [];
  report.trace.mode = 'affected';
  report.trace.unresolved = [];
  report.trace.changedFiles = [{status:'M', path:'README.md', oldPath:null}];
  for (const side of Object.values(report.captures)) {
    side.coverage = [];
    side.checkpoints = [];
  }
  report.findings = [];
  report.verdict = 'clear';
  await page.route('**/reports/pr-17/report.json', route => route.fulfill({json:report}));
  await page.goto('/?report=reports/pr-17/report.json');
  await expect(page.locator('.hero h2')).toHaveText('No affected screens');
  await expect(page.locator('.verdict')).toContainText('No screen checks ran');
  await expect(page.locator('.hero')).not.toContainText('checked screens below');
  await expect(page.locator('.legend')).toHaveCount(0);
  await expect(page.locator('.coverage b')).toHaveText(['0','0','0','0']);
  await expect(page.locator('.source')).toContainText('README.md');
  report.diagnostics.push({message:'Trace failed', nextAction:'Check configuration'});
  await page.reload();
  await expect(page.locator('.hero h2')).toHaveText('Check incomplete');
  await expect(page.locator('.verdict')).toContainText('Trace failed');
  await expect(page.locator('.screens')).toContainText('Screen coverage could not be confirmed');
  await expect(page.getByText('No affected screens', {exact:true})).toHaveCount(0);
});

test('long changed file choices fit the impact map and switch the diff', async ({page}) => {
  const report: ReportV1 = JSON.parse(fixtureReport.toString());
  const longPath = 'packages/report-ui/very-long-folder-name/another-folder/a-long-component-name.ts';
  report.trace.changedFiles.push({path:longPath, oldPath:null, status:'M',
    patch:{text:'+new label', truncated:false}});
  await page.route('**/replay/report.json', route => route.fulfill({json:report}));
  await page.goto('/?report=replay/report.json');
  const picker = page.getByRole('combobox', {name:'Changed file'});
  await picker.selectOption({label:longPath});
  await expect(page.locator('.patch')).toContainText('+new label');
  for (const width of [375, 320]) {
    await page.setViewportSize({width,height:740});
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
  await picker.selectOption({index:0});
  await expect(page.locator('.source')).toContainText('booking-state.ts');
});

test('returning from a full image restores the selected screen', async ({page}) => {
  await page.goto('/?report=replay/report.json');
  const review = page.locator('.summary').last();
  await review.click();
  await page.getByRole('link',{name:'Full before image'}).click();
  await expect(page).toHaveURL(/\.png$/);
  await page.goBack();
  await expect(review).toHaveAttribute('aria-expanded','true');
  await expect(page.locator('.evidence')).toContainText('Total due');
  await review.click();
  await page.reload();
  await expect(review).toHaveAttribute('aria-expanded','false');
});

test('the homepage links to the open bug demo separately from the sample', async ({page}) => {
  await page.goto('/');
  const hero = page.locator('.hero');
  const sample = hero.getByRole('link', {name: 'Full report', exact: true});
  await expect(sample).toHaveAttribute('href', '?report=replay/report.json');
  const pr = hero.getByRole('link', {name: 'View real GitHub PR', exact: true});
  await expect(pr).toBeInViewport();
  await expect(pr).toHaveAttribute('href', 'https://github.com/Sugavanesh12/ripple/pull/23');
  await expect(pr).toHaveAccessibleDescription('PR #23 targets step 2 only.');
  await sample.focus();
  await page.keyboard.press('Tab');
  await expect(pr).toBeFocused();
});

test('story navigation and project evidence are reachable on narrow screens', async ({page}) => {
  await page.setViewportSize({width:320,height:710});
  await page.goto('/');
  await expect(page.locator('.hero')).toContainText('Angular screens before and after a pull request');
  // Use a solid surface so the text contrast stays independent of the illustration.
  await expect(page.locator('.rail')).toHaveCSS('background-color', /^rgb\(/);
  for (const name of ['GitHub','Benchmark','The story','Developer view']) {
    await expect(page.getByRole('link',{name,exact:true})).toBeVisible();
  }
  await expect(page.getByRole('link',{name:'GitHub',exact:true})).toHaveAttribute('href','https://github.com/Sugavanesh12/ripple');
  await page.getByRole('link',{name:'Benchmark',exact:true}).click();
  await expect(page).toHaveURL(/#benchmark$/);
  await expect(page.locator('#benchmark')).toBeInViewport();
  await expect(page.getByRole('link',{name:'Verified benchmark run'})).toHaveAttribute('href',/EVIDENCE\.md#december-29-frozen-benchmark$/);
  await expect(page.getByRole('link',{name:'Open PR #16 report'})).toHaveAttribute('href','https://sugavanesh12.github.io/ripple/?report=reports/pr-16/report.json');
  await expect(page.getByRole('link',{name:'PR #16 discussion'})).toHaveAttribute('href','https://github.com/Sugavanesh12/ripple/pull/16');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

const githubRepo = {full_name:'Sugavanesh12/ripple'};
const sum = (value: string | Buffer) => createHash('sha256').update(value).digest('hex');
const fixtureReport = readFileSync('apps/report-ui/public/replay/report.json');
const fixtureHead = JSON.parse(fixtureReport.toString()).trace.head;
const prBody = 'ripple-intent: /booking/step-2';

async function currentFixture(page: Page, {
  mode = 'current',
}: {mode?: 'current' | 'pending' | 'failed-run' | 'no-index' | 'legacy' | 'attempt' | 'edited' | 'stale-head' | 'stale-base' | 'checksum' | 'image-checksum' | 'branch-drift' | 'base-race' | 'retry-race' | 'detail-retry' | 'new-run-race' | 'new-pr-race' | 'run-recheck-error' | 'index-error' | 'github-error' | 'no-pr'} = {}) {
  const older = {number:17, state:'open', body:prBody, head:{sha:fixtureHead, ref:'older', repo:githubRepo},
    base:{sha:'b'.repeat(40), ref:'main', repo:githubRepo}};
  const current = {...older, number:21, head:{...older.head, ref:'newest'}};
  const fork = {...current, number:25, head:{...current.head, repo:{full_name:'fork/ripple'}}};
  const newestRun = {id:107, run_number:7, run_attempt:mode === 'attempt' ? 2 : 1,
    head_sha: fixtureHead, head_branch:'newest', head_repository:githubRepo,
    pull_requests:[{number:21}], status:mode === 'pending' ? 'in_progress' : 'completed', conclusion:mode === 'failed-run' ? 'failure' : 'success'};
  const olderRun = {...newestRun, id:106, run_number:6, status:'completed'};
  const files = Object.fromEntries(
    readdirSync('apps/report-ui/public/replay/assets').map(name =>
      ['assets/'+name, sum(readFileSync('apps/report-ui/public/replay/assets/'+name))]));
  files['report.json'] = mode === 'checksum' ? 'c'.repeat(64) : sum(fixtureReport);
  const entry = {pr:21, run:107, attempt:1, head:mode === 'stale-head' ? 'a'.repeat(40) : fixtureHead,
    base:mode === 'stale-base' ? 'a'.repeat(40) : older.base.sha,
    bodyDigest:sum(mode === 'edited' ? prBody + ' old' : prBody), files};
  const requested: string[] = [];
  let loadingImages = false;
  await page.route('https://api.github.com/**', route => {
    const url = new URL(route.request().url());
    requested.push(url.pathname);
    if (mode === 'github-error') return route.fulfill({status:403});
    if (url.pathname.endsWith('/pulls')) {
      const pulls = [fork,current,older];
      if (loadingImages && mode === 'new-pr-race') {
        pulls.unshift({...current, number:26, head:{...current.head, ref:'opened-during-load'}});
      }
      return route.fulfill({json:mode === 'no-pr' ? [fork] : pulls});
    }
    if (url.pathname.endsWith('/branches/main')) {
      return route.fulfill({json:{commit:{sha:mode === 'branch-drift' ? 'd'.repeat(40) : current.base.sha}}});
    }
    if (url.pathname.endsWith('/pulls/21')) return route.fulfill({json:mode === 'base-race'
      ? {...current, base:{...current.base, sha:'a'.repeat(40)}} : current});
    if (url.pathname.endsWith('/actions/runs/107')) {
      return route.fulfill({json:mode === 'detail-retry' ? {...newestRun, run_attempt:2} : newestRun});
    }
    if (url.searchParams.get('branch') !== 'newest') throw Error('Selected a different PR');
    const workflow_runs = [olderRun,newestRun];
    if (loadingImages) {
      if (mode === 'retry-race') workflow_runs[1] = {...newestRun, run_attempt:2, status:'in_progress'};
      if (mode === 'new-run-race') workflow_runs.push({...newestRun, id:108, run_number:8, status:'queued'});
      if (mode === 'run-recheck-error') return route.fulfill({status:503});
    }
    return route.fulfill({json:{total_count:workflow_runs.length, workflow_runs}});
  });
  await page.route('**/reports/index.json', route => {
    if (mode === 'no-index') return route.fulfill({status:404});
    if (mode === 'index-error') return route.fulfill({json:{bad:true}});
    const published = mode === 'legacy' ? {pr:21, run:107, files} : entry;
    return route.fulfill({json:[{...entry,pr:17,run:106},published]});
  });
  await page.route('**/reports/pr-21/**', route => {
    const url = new URL(route.request().url());
    const file = url.pathname.slice('/reports/pr-21/'.length);
    requested.push(file);
    const path = join('apps/report-ui/public/replay', file);
    if (file.endsWith('.png')) loadingImages = true;
    if (mode === 'image-checksum' && file.endsWith('.png')) {
      return route.fulfill({contentType:'image/png', body:Buffer.concat([readFileSync(path), Buffer.from([1])])});
    }
    return route.fulfill({path});
  });
  return requested;
}

test('homepage explains the captured regression without PR discovery', async ({page}, info) => {
  const discovery: string[] = [];
  await page.route(/^https:\/\/api\.github\.com\/|\/reports\/index\.json/, route => {
    discovery.push(route.request().url());
    return route.abort();
  });
  const replay: ReportV1 = JSON.parse(fixtureReport.toString());
  await page.goto('/');
  await expect(page.getByRole('heading', {name: /One line of code/i})).toBeVisible();
  await expect(page.getByRole('link', {name: 'Developer view', exact: true})).toHaveAttribute('href', '?view=developer');
  await expect(page.getByRole('button', {name: /Review/})).toHaveAttribute('aria-pressed', 'true');
  const detail = page.locator('#detail');
  await expect(detail).toContainText('Total due: £120 → £130');
  await expect(page.getByRole('img', {name: 'Total due: £120 → £130'})).toBeVisible();
  await page.evaluate(() => Promise.all(Array.from(document.images, img => img.decode())));
  const price = await page.locator('.total strong').boundingBox();
  const badge = await page.locator('.paper .alert').boundingBox();
  expect(badge!.y).toBeGreaterThan(price!.y + price!.height);
  await page.screenshot({path: 'test-results/report-ui/' + info.project.name + '-homepage.png', fullPage: true});
  await page.getByRole('link', {name: /Trace the £10 change/i}).click();
  await expect(page).toHaveURL(/#story$/);
  const summary = page.locator('summary').filter({hasText: 'booking-state.ts'});
  const patch = page.locator('details').filter({has: summary});
  await summary.press('Enter');
  await expect(patch).toHaveJSProperty('open', true);
  for (const line of replay.trace.changedFiles[0].patch!.text.split('\n').slice(1)) {
    await expect(patch).toContainText(line);
  }
  if (info.project.name === 'mobile') await page.setViewportSize({width:320,height:700});
  for (const [i, name] of ['Trip', 'Travellers', 'Extras', 'Review'].entries()) {
    const button = page.getByRole('button', {name: new RegExp(name)});
    const finding = replay.findings.find(f => f.route === '/booking/step-' + (i+1))!;
    await expect(button).toContainText(finding.classification === 'intended' ? 'Intended screen' : 'Possible side effect');
    await button.press('Enter');
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#story').getByRole('button', {pressed: true})).toHaveCount(1);
    await expect(detail).toContainText(finding.detail);
    const pair = detail.locator('img');
    await expect(pair).toHaveCount(2);
    const sources = await pair.evaluateAll(async (images: HTMLImageElement[]) => Promise.all(images.map(async image => {
      await image.decode();
      return new URL(image.src).pathname;
    })));
    expect(sources).toEqual(['/replay/' + finding.previews!.before, '/replay/' + finding.previews!.after]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await checkAccessibility(page);
  await page.getByRole('link', {name: 'Full report', exact: true}).click();
  await expect(page).toHaveURL('/?report=replay/report.json');
  await expect(page.getByRole('heading', {name: '2 screens have possible side effects'})).toBeVisible();
  expect(discovery).toEqual([]);
});

test('explicit report overrides developer discovery even when both query options are present', async ({page}) => {
  const requested = await currentFixture(page);
  await page.goto('/?view=developer&report=sample/report.json');
  await expect(page.getByText('Planted-bug sample')).toBeVisible();
  await expect(page.locator('.hero h2')).toContainText('Check incomplete');
  await page.getByRole('link', {name: 'Ripple homepage'}).click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', {name: /One line of code/i})).toBeVisible();
  expect(requested).toEqual([]);
});

test('Developer view opens evidence for the newest qualifying PR and identifies what was checked', async ({page}) => {
  await currentFixture(page);
  await page.goto('/');
  await page.getByRole('link', {name: 'Developer view', exact: true}).click();
  await expect(page).toHaveURL('/?view=developer');
  await expect(page.getByText('PR #21 · verified at load')).toBeVisible();
  await expect(page.locator('.card')).toHaveCount(4);
  const image = page.locator('.card img').first();
  await expect(image).toHaveAttribute('src', /^blob:/);
  const actual = await image.evaluate(async (img: HTMLImageElement) =>
    Array.from(new Uint8Array(await (await fetch(img.src)).arrayBuffer())));
  const checksums = readdirSync('apps/report-ui/public/replay/assets')
    .map(name => sum(readFileSync(join('apps/report-ui/public/replay/assets', name))));
  expect(checksums).toContain(sum(Buffer.from(actual)));
  await page.locator('.summary').last().click();
  const full = page.getByRole('link',{name:'Full before image'});
  await expect(full).toHaveAttribute('href', /^blob:/);
  await expect(full).toHaveAttribute('target','_blank');
  await expect(full).toHaveAttribute('rel','noopener');
  const popup = page.waitForEvent('popup');
  await full.click();
  const imagePage = await popup;
  await expect(imagePage.locator('img')).toBeVisible();
  await imagePage.close();
  await expect(page.locator('.evidence')).toBeVisible();
  await expect(page.getByRole('link',{name:'Open the sample report'})).toHaveAttribute('href','?report=replay/report.json');
});

test('rejects screenshot bytes that disagree with their published checksum', async ({page}) => {
  await currentFixture(page, {mode:'image-checksum'});
  await page.goto('/?view=developer');
  await expect(page.getByRole('alert')).toContainText('Image checksum does not match');
  await expect(page.getByText('PR #21 · verified at load')).toHaveCount(0);
  await expect(page.locator('.card img')).toHaveCount(0);
});

test('offers a fresh replay when a base-only update leaves old evidence', async ({page}) => {
  await currentFixture(page, {mode:'stale-base'});
  await page.goto('/?view=developer');
  await expect(page.getByRole('link',{name:'Open PR #21'}))
    .toHaveAttribute('href','https://github.com/sugavanesh12/ripple/pull/21');
  await expect(page.getByText(/Edit the PR description/)).toBeVisible();
  await expect(page.getByText('PR #21 · verified at load')).toHaveCount(0);
  await page.unrouteAll();
  await currentFixture(page);
  await page.reload();
  await expect(page.getByText('PR #21 · verified at load')).toBeVisible();
});

test('withholds evidence when both PR responses lag behind main', async ({page}) => {
  await currentFixture(page, {mode:'branch-drift'});
  await page.goto('/?view=developer');
  await expect(page.getByText(/The report is behind main/)).toBeVisible();
  await expect(page.getByText(/verified at load/)).toHaveCount(0);
  await expect(page.locator('.card')).toHaveCount(0);
});

test('withholds the verified badge if the base changes during initial load', async ({page}) => {
  await currentFixture(page, {mode:'base-race'});
  await page.goto('/?view=developer');
  await expect(page.getByText(/The base changed while the report was opening/)).toBeVisible();
  await expect(page.getByText('PR #21 · verified at load')).toHaveCount(0);
  await expect(page.locator('.card')).toHaveCount(0);
});

for (const [mode, message] of [
  ['detail-retry', 'The latest Ripple check changed while the report was opening.'],
  ['retry-race', 'The latest Ripple check changed while the report was opening.'],
  ['new-run-race', 'The latest Ripple check changed while the report was opening.'],
  ['new-pr-race', 'The newest qualifying PR changed while the report was opening.'],
  ['run-recheck-error', 'GitHub could not verify current PR evidence (HTTP 503).'],
] as const) {
  test('withholds superseded or unverifiable evidence after images start loading: '+mode, async ({page}) => {
    const requested = await currentFixture(page, {mode});
    await page.goto('/?view=developer');
    await expect(page.getByText(message, {exact:false})).toBeVisible();
    expect(requested.some(path => path.endsWith('.png'))).toBe(true);
    await expect(page.getByText(/verified at load/)).toHaveCount(0);
    await expect(page.locator('.card')).toHaveCount(0);
  });
}

for (const [mode, message] of [
  ['no-pr','No qualifying open pull requests.'],
  ['pending','Waiting for Ripple to finish checking PR #21.'],
  ['failed-run','The latest Ripple run for PR #21 did not succeed.'],
  ['no-index','Waiting for current evidence for PR #21 to be published.'],
  ['legacy','Waiting for current evidence for PR #21 to be published.'],
  ['attempt','Waiting for current evidence for PR #21 to be published.'],
  ['edited','Waiting for current evidence for PR #21 to be published.'],
  ['stale-head','Waiting for current evidence for PR #21 to be published.'],
  ['stale-base','Waiting for current evidence for PR #21 to be published.'],
  ['index-error','The published evidence index is invalid.'],
  ['github-error','GitHub could not verify current PR evidence'],
  ['checksum','The published report does not match its evidence index.'],
] as const) {
  test('keeps stale or unavailable evidence out of the developer view: '+mode, async ({page}) => {
    const requested = await currentFixture(page, {mode});
    await page.goto('/?view=developer');
    await expect(page.getByText(message, {exact:false})).toBeVisible();
    await expect(page.locator('.card')).toHaveCount(0);
    await expect(page.getByText('Planted-bug sample')).toHaveCount(0);
    if (mode === 'legacy' || mode === 'no-index') {
      await expect(page.getByRole('link',{name:'Open PR #21'})).toBeVisible();
    }
    if (mode !== 'checksum') expect(requested).not.toContain('report.json');
  });
}
