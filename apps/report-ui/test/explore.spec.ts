import {test, expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import type {ReportV1} from '../src/report';

function report(folder: string): ReportV1 {
  return JSON.parse(readFileSync(`apps/report-ui/public/${folder}/report.json`, 'utf8'));
}

test('Explore navigation lands on the heading from a direct #explore link', async ({page}) => {
  await page.goto('/#explore');
  await expect(page.getByRole('heading', {name: 'Explore Ripple'})).toBeInViewport();
  const link = page.getByRole('link', {name: 'Explore', exact: true});
  await expect(link).toHaveAttribute('aria-current', 'location');
  await expect(link).toHaveCSS('text-decoration-line', 'underline');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', {name: /^API\b/})).toBeFocused();
});

test('Explore navigation preserves ?from=judge on first activation and history traversal', async ({page}) => {
  await page.goto('/?from=judge');
  const heading = page.getByRole('heading', {name: 'Explore Ripple'});
  const link = page.getByRole('link', {name: 'Explore', exact: true});
  await expect(heading).not.toBeInViewport();
  await link.click();
  await expect(heading).toBeInViewport();
  await expect(page).toHaveURL('/?from=judge#explore');
  await page.goBack();
  await expect(page).toHaveURL('/?from=judge');
  await expect(link).toBeInViewport();
  await expect(link).not.toHaveAttribute('aria-current', 'location');
  await page.goForward();
  await expect(link).toHaveAttribute('aria-current', 'location');
  await expect(heading).toBeInViewport();
  await expect(page).toHaveURL('/?from=judge#explore');
});

test('Explore leads with the saved confirmation request and links each review outcome', async ({page}) => {
  await page.goto('/');
  await page.getByRole('link', {name: 'Explore', exact: true}).click();
  await expect(page).toHaveURL(/#explore$/);
  const section = page.locator('#explore');
  await expect(section.getByRole('heading', {name: 'Explore Ripple', level: 2})).toBeInViewport();
  await expect(section.getByRole('button', {name: /^API\b/, pressed: true})).toBeVisible();
  const proof = section.locator('.proof');
  await expect(proof).toHaveAttribute('aria-live', 'polite');
  await expect(proof).toContainText('Possible side effect');
  await expect(proof).toContainText('Travellers');
  await expect(proof).toContainText('Review');
  await expect(proof).toContainText('POST');
  await expect(proof).toContainText('/api/confirm');
  const choices = section.getByRole('group', {name: 'Evidence examples'}).getByRole('button');
  await expect(choices).toHaveCount(4);
  for (const button of await choices.all()) {
    await expect(button).toHaveAccessibleName((await button.innerText()).replace(/\s+/g, ' ').trim());
  }
  const {captures} = report('shared-state');
  const totals = [captures.base, captures.head].map(side => {
    const confirmation = side.checkpoints.find(p => p.route === '/booking/step-4' && p.id === 'booking-confirmed');
    const request = confirmation?.requests?.find(r => r.method === 'POST' && r.pathAndQuery === '/api/confirm');
    return JSON.parse(String(request?.body)).total;
  });
  await expect(proof.getByRole('heading', {level: 3})).toContainText('£' + (totals[1] - totals[0]));
  await expect(proof).toContainText(new RegExp(`Before.*£${totals[0]}.*After.*£${totals[1]}`, 's'));
  await expect(proof.getByRole('link', {name: /saved report/i})).toHaveAttribute('href', /\?report=shared-state\/report\.json$/);
  await expect(section.getByRole('link', {name: /intended change/i})).toHaveAttribute('href', /\?report=reports\/pr-16\/report\.json$/);
  await expect(section.getByRole('link', {name: /incomplete check/i})).toHaveAttribute('href', /\?report=sample\/report\.json$/);
  await expect(section.getByRole('link', {name: /bot comment/i})).toHaveAttribute('href',
    'https://github.com/Sugavanesh12/ripple/pull/16#issuecomment-7943292028');
});

test('keyboard selection shows the console and accessibility benchmark evidence independently', async ({page}) => {
  await page.goto('/');
  const section = page.locator('#explore');
  const proof = section.locator('.proof');
  await section.getByRole('button', {name: /^API\b/}).focus();
  for (const [name, key, id, evidence] of [
    ['Console', 'Space', 'B10', 'Bike reservation validation failed'],
    ['Accessibility', 'Enter', 'B13', 'button-name']
  ]) {
    const button = section.getByRole('button', {name: new RegExp('^' + name + '\\b')});
    await page.keyboard.press('Tab');
    await expect(button).toBeFocused();
    await page.keyboard.press(key);
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(section.getByRole('button', {pressed: true})).toHaveCount(1);
    await expect(proof).toContainText(evidence);
    await expect(proof).not.toContainText('/api/confirm');
    await expect(proof.getByRole('link', {name: /planted bug/i})).toHaveAttribute('href',
      `https://github.com/Sugavanesh12/ripple/blob/main/benchmark/patches/${id}.patch`);
    await expect(proof.getByRole('link', {name: new RegExp(id)})).toHaveAttribute('href', /benchmark\/RESULTS\.md#after-fix$/);
  }
  await expect(proof).toContainText('<button type="button"></button>');
  await expect(proof.locator('button')).toHaveCount(0);
  await expect(proof).not.toContainText('Bike reservation validation failed');
});

test('visual evidence uses both original Review crops and resets when switching back', async ({page}) => {
  await page.goto('/');
  const section = page.locator('#explore');
  const proof = section.locator('.proof');
  await section.getByRole('button', {name: /^Visual\b/}).click();
  const finding = report('replay').findings.find(f => f.route === '/booking/step-4' && f.signal === 'visual')!;
  await expect(proof).toContainText('Extras');
  await expect(proof.getByRole('link', {name: /saved report/i})).toHaveAttribute('href', /\?report=replay\/report\.json$/);
  const images = proof.getByRole('img');
  await expect(images).toHaveCount(2);
  const paths = await images.evaluateAll(async (pair: HTMLImageElement[]) => Promise.all(pair.map(async img => {
    await img.decode();
    return new URL(img.src).pathname;
  })));
  expect(paths).toEqual(['/replay/' + finding.previews!.before, '/replay/' + finding.previews!.after]);
  await section.getByRole('button', {name: /^API\b/}).click();
  await expect(images).toHaveCount(0);
  await expect(proof).toContainText('/api/confirm');
});

test('all four examples fit a 320px phone', async ({page}) => {
  await page.setViewportSize({width: 320, height: 700});
  await page.goto('/');
  await page.getByRole('link', {name: 'Explore', exact: true}).click();
  const section = page.locator('#explore');
  for (const name of ['API', 'Console', 'Accessibility', 'Visual']) {
    const button = section.getByRole('button', {name: new RegExp('^' + name + '\\b')});
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(section.locator('.proof').getByRole('heading', {level: 3})).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  }
});
