import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { rippleBookingFlows as bookingFlows, prepareBooking } from '../../../flows/booking-flows.ts';
import { runComparison } from './comparison.ts';
import { buildBooking, type Recipe } from './build.ts';
import type { Trace } from './types.ts';

export async function runBooking(repo: string, trace: Trace, intentText: string, output: string, recipe: Recipe = buildBooking) {
  return runComparison(repo, trace, intentText, output, { recipe, flows: bookingFlows, prepare: prepareBooking });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const [file, intent = ''] = process.argv.slice(2);
    if (!file) throw Error('Usage: npm run capture:booking -- <trace.json> ["ripple-intent: /route"]');
    const trace = JSON.parse((await readFile(file, 'utf8')).replace(/^\uFEFF/, ''));
    const result = await runBooking(process.cwd(), trace, intent, resolve('test-results/ripple'));
    console.log(result.path);
    process.exitCode = result.report.verdict === 'clear' ? 0 : result.report.verdict === 'review' ? 1 : 2;
  } catch (e) { console.error(e); process.exitCode = 2; }
}
