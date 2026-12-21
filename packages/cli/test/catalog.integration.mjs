import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {cp, mkdir, mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {dirname, join, relative, resolve} from 'node:path';
import {check} from '../src/check.ts';

const start = performance.now();
const seconds = since => Number(((performance.now() - since) / 1000).toFixed(2));
const output = resolve('test-results/catalog');
await mkdir(output, {recursive:true});
const run = await mkdtemp(join(output,'case-'));
const repo = await mkdtemp(join(tmpdir(),'ripple-catalog-'));
const command = (app, args) => execFileSync(app,args,{cwd:repo,encoding:'utf8',windowsHide:true}).trim();
const git = (...args) => command('git',args);
function commit(name) {
  git('add','--','src');
  git('-c','user.name=Ripple fixture','-c','user.email=fixture@example.com','commit','-qm',name);
  return git('rev-parse','HEAD');
}

try {
  await cp('examples/catalog',repo,{recursive:true});
  // Reuse the existing locked workspaces for build dependencies only.
  for (const path of ['package.json','package-lock.json','apps/booking/package.json','apps/report-ui/package.json',
    ...['action','cli','compare','contracts','runner','tracer'].map(name => 'packages/'+name+'/package.json')]) {
    await cp(path,join(repo,path));
  }
  git('init','-q');
  git('config','core.autocrlf','false');
  git('add','.');
  const base = commit('Catalog baseline');
  command(process.execPath,[process.env.npm_execpath,'ci','--ignore-scripts','--no-audit','--no-fund','--prefer-offline']);
  const results = {setupSeconds:seconds(start),cases:[]};
  console.log('Output',run,'setup',results.setupSeconds);
  for (const [name,file,from,to] of [
    ['identical'],
    ['intended','catalog','Stationery','New stationery'],
    ['shared','price','12','15'],
    ['interrupted','basket','Checkout','Pay'],
  ]) {
    git('checkout','-q','--detach',base);
    let head = base;
    if (file) {
      const path = join(repo,'src',file+'.ts');
      const text = await readFile(path,'utf8');
      assert.ok(text.includes(from));
      await writeFile(path,text.replace(from,to));
      head = commit(name);
    }
    const compilerStart = performance.now();
    command(process.execPath,['node_modules/@angular/compiler-cli/bundles/src/bin/ngc.js','-p','tsconfig.json','--noEmit']);
    const compilerSeconds = seconds(compilerStart);
    const checkStart = performance.now();
    const {report,path} = await check({repo,base,head,output:run,all:name==='identical',intentText:'ripple-intent: /catalog'});
    const row = {name,base,head,report:relative(run,path),compilerPassed:true,compilerSeconds,rippleSeconds:seconds(checkStart),verdict:report.verdict,
      findings:report.findings.map(f => [f.route,f.signal,f.classification])};
    results.cases.push(row);
    console.log(row);
    await writeFile(join(run,'metrics.json'),JSON.stringify(results,null,2));
    assert.equal(report.trace.base,base);
    assert.equal(report.trace.head,head);
    if (name === 'interrupted') {
      assert.equal(report.verdict,'incomplete');
      assert.equal(report.trace.mode,'affected');
      assert.deepEqual(report.captures.base.coverage.map(c => [c.route,c.status]),[['/basket','passed']]);
      assert.deepEqual(report.captures.head.coverage.map(c => [c.route,c.status]),[['/basket','error']]);
      assert.ok(report.captures.head.errors.some(error => error.route === '/basket'));
      assert.ok(report.diagnostics.length);
      for (const id of ['subtotal','flow-error']) {
        const checkpoint = report.captures.head.checkpoints.find(c => c.route === '/basket' && c.id === id);
        assert.ok(checkpoint);
        assert.ok((await readFile(join(dirname(path),checkpoint.screenshot))).length);
      }
    } else {
      if (name !== 'identical') assert.equal(report.trace.mode,'affected');
      if (name === 'shared') {
        assert.ok(report.trace.routes.every(route => route.paths.some(p => p.changedFile === 'src/price.ts')));
      }
      const expected = name === 'intended' ? ['/catalog'] : ['/basket','/catalog'];
      for (const side of Object.values(report.captures)) {
        assert.deepEqual(side.coverage.map(c => c.route),expected);
        assert.ok(side.coverage.every(c => c.status === 'passed'));
      }
      assert.equal(report.verdict,name === 'shared' ? 'review' : 'clear');
      if (name === 'identical') assert.equal(report.findings.length,0);
      else assert.ok(report.findings.some(f => f.route === '/catalog' && f.signal === 'visual' && f.classification === 'intended'));
      if (name === 'shared') assert.ok(report.findings.some(f => f.route === '/basket'
        && f.signal === 'visual' && f.classification === 'possible-side-effect'));
    }
  }
} finally {
  await rm(repo,{recursive:true,force:true,maxRetries:3});
}
