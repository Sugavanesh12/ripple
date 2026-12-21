import assert from 'node:assert/strict';
import {test} from 'node:test';
import {mkdtemp, mkdir, writeFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {validateConfig, validateJourneys} from '../src/check.ts';
import {buildEnvironment} from '../../runner/src/build.ts';
import {ignored} from '../../tracer/src/git.ts';
import {buildGraph} from '../../tracer/src/graph.ts';
import {runComparison} from '../../runner/src/comparison.ts';

test('rejects invalid applications, paths, inventories and duplicate checkpoints', () => {
  const valid = {project:'catalog',output:'dist/catalog/browser',routes:['/basket'],journeys:'flows/shop.ts'};
  assert.deepEqual(validateConfig(valid),valid);
  for (const invalid of [{project:'--help'},{output:'../other'},{routes:[]},{routes:['/a','/a']},
    {journeys:'/tmp/app.ts'},{command:'npm run build'},{routes:['//other']}]) {
    assert.throws(() => validateConfig({...valid,...invalid}));
  }
  const adapter = {prepare:async () => {}, flows:{'/basket':{checkpoints:['a','a'],run:async () => {}}}};
  assert.throws(() => validateJourneys(valid.routes,adapter));
  assert.throws(() => validateJourneys(['/other'],adapter));
});

test('production docs and flows screens trigger checks while repository tooling stays excluded', () => {
  for (const path of ['src/app/docs/help.ts', 'src/app/flows/checkout.ts']) assert.equal(ignored(path),false);
  for (const path of ['docs/architecture.md','flows/checkout.ts','src/app/flows/checkout.spec.ts']) {
    assert.equal(ignored(path),true);
  }
});

test('inline Angular providers register routes without promoting nested paths', () => {
  const graph = buildGraph(new Map([
    ['angular.json', JSON.stringify({projects:{shop:{projectType:'application',sourceRoot:'src'}}})],
    ['src/main.ts', "bootstrapApplication(App,{providers:[provideRouter([{path:'shop',children:[{path:'item',component:Item}]}])]});"],
    ['other/main.ts', "const routes=[{path:'outside',component:Other}];"],
  ]), 'shop');
  assert.deepEqual([...graph.routes],['/shop/item']);
});

test('a parent component also owns its nested screens', () => {
  const graph = buildGraph(new Map([
    ['routes.ts', "const routes=[{path:'shop',component:Shop,children:[{path:'item',component:Item}]}];"],
  ]));
  assert.ok(graph.edges.get('routes.ts#/shop')?.some(edge => edge.to === '/shop/item'));
});

test('untrusted child builds receive no workflow commands or token variables', () => {
  process.env.RIPPLE_SENTINEL = 'test';
  try {
    const env = buildEnvironment();
    for (const key of ['RIPPLE_SENTINEL','GITHUB_TOKEN','GITHUB_OUTPUT','NODE_OPTIONS']) assert.ok(!(key in env));
  } finally { delete process.env.RIPPLE_SENTINEL; }
});

test('a misdirected journey cannot pass and missing flows are unchecked', async t => {
  const output = await mkdtemp(join(tmpdir(),'ripple-config-'));
  t.after(() => rm(output,{recursive:true,force:true}));
  const trace = {base:'a'.repeat(40),head:'b'.repeat(40),mode:'all',changedFiles:[],unresolved:[],
    routes:['/expected','/missing'].map(route => ({route,existsOn:'both' as const,paths:[]}))};
  const {report} = await runComparison('.',trace,'',output,{
    prepare: async () => {},
    flows:{'/expected':{checkpoints:[],async run(page) {await page.goto('/other');}}},
    async recipe(_repo,_sha,dir) {
      await mkdir(dir);
      await writeFile(join(dir,'index.html'),'<main><h1>Other</h1></main>');
      return dir;
    },
  });
  assert.equal(report.verdict,'incomplete');
  for (const side of Object.values(report.captures)) {
    assert.deepEqual(side.coverage.map(c => c.status),['error','not checked']);
    assert.equal(side.checkpoints[0].route,'/other');
  }
});
