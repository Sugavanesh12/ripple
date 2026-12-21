import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { compare } from '../../compare/src/compare.ts';
import { capture } from './capture.ts';
import type { Trace } from './types.ts';

export type Adapter = Pick<Parameters<typeof capture>[0], 'recipe' | 'flows' | 'prepare'>;

export async function runComparison(repo: string, trace: Trace, intentText: string, output: string, adapter: Adapter) {
  await mkdir(output, { recursive: true });
  const artifactDir = await mkdtemp(join(output, 'run-'));
  const options = { repo: resolve(repo), trace, artifactDir, requireRouteCheckpoint:true, ...adapter };
  const base = await capture({ ...options, side: 'base' });
  const head = await capture({ ...options, side: 'head' });
  const report = compare({ trace, base, head, intentText, knownRoutes: Object.keys(adapter.flows), artifactDir });
  const path = join(artifactDir, 'report.json');
  await writeFile(path, JSON.stringify(report, null, 2) + '\n');
  return { report, path };
}
