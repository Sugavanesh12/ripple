import {readFile, realpath} from 'node:fs/promises';
import {join, resolve, sep} from 'node:path';
import {pathToFileURL} from 'node:url';
import {parseArgs} from 'node:util';
import {trace} from '../../tracer/src/trace.ts';
import {buildAngular} from '../../runner/src/build.ts';
import {runComparison, type Adapter} from '../../runner/src/comparison.ts';

function relativePath(value: unknown): value is string {
  return typeof value === 'string' && value.split('/').every(part => /^[\w-][\w.-]*$/.test(part));
}

export function validateConfig(value: unknown) {
  if (!value || typeof value !== 'object') throw Error('Expected an Angular app configuration');
  const config = value as Record<string,unknown>;
  const {project, output, routes, journeys} = config;
  if (Object.keys(config).some(key => !['project','output','routes','journeys'].includes(key))
    || typeof project !== 'string' || !/^[a-zA-Z][\w-]*$/.test(project)
    || !relativePath(output) || !relativePath(journeys) || !/\.(ts|mjs|js)$/.test(journeys)
    || !Array.isArray(routes) || !routes.length || new Set(routes).size !== routes.length
    || routes.some(route => typeof route !== 'string' || !/^\/(?:[\w-]+(?:\/[\w-]+)*)?$/.test(route))) {
    throw Error('Invalid Angular project, output, routes or journeys configuration');
  }
  return {project, output, routes: routes as string[], journeys};
}

async function trustedPath(repo: string, file: string) {
  const path = await realpath(resolve(repo, file));
  if (!path.startsWith(repo + sep)) throw Error('Configuration and journeys must be inside the trusted checkout');
  return path;
}

export function validateJourneys(routes: string[], adapter: Pick<Adapter, 'prepare'|'flows'>) {
  if (typeof adapter.prepare !== 'function' || !adapter.flows || typeof adapter.flows !== 'object'
      || Array.isArray(adapter.flows)) throw Error('Expected prepare and flows exports');
  for (const [route, flow] of Object.entries(adapter.flows)) {
    if (!routes.includes(route) || typeof flow?.run !== 'function' || !Array.isArray(flow.checkpoints)
      || new Set(flow.checkpoints).size !== flow.checkpoints.length
      || flow.checkpoints.some(id => typeof id !== 'string' || !/^[\w-]+$/.test(id) || ['flow-error','flow-end'].includes(id))
      || (flow.observe !== undefined && typeof flow.observe !== 'function')) {
      throw Error('Invalid route journey or checkpoints for ' + route);
    }
  }
}

interface CheckOptions {
  repo: string;
  base: string;
  head: string;
  output: string;
  intentText?: string;
  config?: string;
  all?: boolean;
}

export async function check({repo, base, head, output, intentText = '', config = 'ripple.json', all}: CheckOptions) {
  const root = await realpath(repo);
  // Local callers select a trusted working tree. CI checks out the PR base here.
  const settings = validateConfig(JSON.parse(await readFile(await trustedPath(root, config), 'utf8')));
  const module = await import(pathToFileURL(await trustedPath(root, settings.journeys)).href);
  const {project, routes} = settings;
  validateJourneys(routes, module);
  const selection = trace({repo:root, baseSha:base, headSha:head, project, routeInventory:routes, all});
  return runComparison(root, selection, intentText, output, {
    flows:module.flows,
    prepare:module.prepare,
    recipe:(repo, revision, checkout) => buildAngular(repo, revision, checkout, project, settings.output),
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const {values} = parseArgs({options:{
      base:{type:'string'}, head:{type:'string'}, config:{type:'string'}, all:{type:'boolean'}, intent:{type:'string'},
    }});
    const {base, head, config, all, intent} = values;
    if (!base || !head || (intent !== undefined && !/^\/[\w/-]*$/.test(intent))) {
      throw Error('Usage: npm run ripple -- --base <ref> --head <ref> [--config ripple.json] [--intent /path] [--all]');
    }
    const result = await check({repo:process.cwd(), base, head, config, all,
      output:join('test-results','ripple'), intentText:intent ? 'ripple-intent: ' + intent : ''});
    console.log(JSON.stringify({verdict:result.report.verdict, report:result.path}));
    if (result.report.verdict === 'incomplete') process.exitCode = 2;
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 2;
  }
}
