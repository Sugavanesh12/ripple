import assert from 'node:assert/strict';
import { test } from 'node:test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, renameSync, unlinkSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { trace } from '../src/trace.ts';

test('trace committed changes using route ownership from both revisions', async t => {
  const repo = mkdtempSync(join(tmpdir(), 'ripple-tracer-'));
  t.after(() => rmSync(repo, {recursive:true, force:true}));
  const git = (...args: string[]) => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8' }).trim();
  const write = (file: string, data: string) => writeFileSync(join(repo, file), data);
  git('init', '-q');
  git('config', 'core.autocrlf', 'false');
  git('config', 'user.email', 'fixture@example.com');
  git('config', 'user.name', 'Ripple fixture');
  const files: Record<string,string> = {
    'routes.ts': "import { B } from './b'; export const routes = [{path:'a',loadComponent:()=>import('./a').then(m=>m.A)}, {path:'b',component:B}, {path:'c',loadComponent:()=>import('./c').then(m=>m.C)}];",
    'shared.ts': "import { seed } from './seed'; export class Shared { initial=seed }",
    'seed.ts': 'export const seed=1;',
    'main.ts': '// bootstrap', 'angular.json': '{}', 'package-lock.json': '{}',
    'a.ts': "import { Shared } from './shared'; import { Child } from './child'; @Component({imports:[Child],templateUrl:'./a.html',styleUrl:'./a.css'}) export class A { state=inject(Shared) }",
    'child.ts': "@Component({selector:'my-child',template:'hello'}) export class Child {}",
    'a.html': '<my-child/>', 'a.css': 'h1{}',
    'b.ts': "import { Shared } from './shared'; @Component({template:''}) export class B { constructor(state: Shared) {} }",
    'c.ts': "@Component({template:''}) export class C {}",
    'styles.css': 'body{}', 'unknown.txt': 'x', 'README.md': 'docs', 'c.spec.ts': '// test',
  };
  for (const [file,data] of Object.entries(files)) write(file,data);
  git('add','.'); git('commit','-qm','baseline');
  const base = git('rev-parse','HEAD');
  const cases = [
    ['shared.ts',['/a','/b'],'inject'], ['c.ts',['/c'],'lazy'],
    ['seed.ts',['/a','/b'],'import'], ['main.ts',['/a','/b','/c'],'global'],
    ['angular.json',['/a','/b','/c'],'global'], ['package-lock.json',['/a','/b','/c'],'global'],
    ['a.html',['/a'],'template'], ['child.ts',['/a'],'template'], ['a.css',['/a'],'style'],
    ['styles.css',['/a','/b','/c'],'global'], ['unknown.txt',['/a','/b','/c'],'unknown'],
    ['README.md',[],'ignored'], ['c.spec.ts',[],'ignored'],
    ['delete',['/a'],'base'], ['rename',['/a'],'rename'],
  ] as const;
  for (const [file, expected, kind] of cases) await t.test(file, () => {
    git('checkout','-q','--detach',base);
    if (file === 'delete') unlinkSync(join(repo,'a.css'));
    else if (file === 'rename') {
      renameSync(join(repo,'a.html'),join(repo,'page.html'));
      write('a.ts',files['a.ts'].replace('a.html','page.html'));
    } else write(file,files[file]+'\n');
    git('add','-A'); git('commit','-qm','change');
    const result = trace({repo,baseSha:base,headSha:'HEAD'});
    assert.deepEqual(result.routes.map(r=>r.route),expected);
    assert.ok(result.changedFiles.length);
    if (kind === 'global' || kind === 'unknown') {
      assert.equal(result.mode,'all');
      assert.ok(result.unresolved.some(item=>item.file===file && item.reason));
    } else {
      assert.equal(result.mode,'affected');
      for (const r of result.routes) {
        assert.ok(r.paths.some(p=>p.edges.at(-1)?.to===r.route));
        if (kind === 'base') assert.ok(r.paths.some(p=>p.side==='base' && p.changedFile==='a.css'));
        else if (kind === 'rename') {
          assert.ok(result.changedFiles.some(f=>f.oldPath==='a.html' && f.path==='page.html'));
          assert.ok(r.paths.some(p=>p.side==='head' && p.changedFile==='page.html'));
        } else assert.ok(r.paths.some(p=>p.edges.some(e=>e.via===kind)));
      }
    }
  });
  await t.test('a configured inventory cannot hide a statically removed route', () => {
    git('checkout','-q','--detach',base);
    write('angular.json',JSON.stringify({projects:{store:{projectType:'application'}}}));
    git('add','.'); git('commit','-qm','configured');
    const configured = git('rev-parse','HEAD');
    write('routes.ts',"import { B } from './b'; export const routes = [{path:'b',component:B}];");
    git('add','.'); git('commit','-qm','remove routes');
    const result = trace({repo,project:'store',baseSha:configured,headSha:'HEAD',routeInventory:['/a','/b','/c']});
    assert.deepEqual(result.routes.map(r => [r.route,r.existsOn]),[['/a','base'],['/b','both'],['/c','base']]);
  });
  await t.test('lazy child tables retain their parent URL', () => {
    git('checkout','-q','--detach',base);
    write('routes.ts',"export const routes=[{path:'account',loadChildren:()=>import('./child-routes').then(m=>m.routes)}]");
    write('child-routes.ts',"export const routes=[{path:'details',loadComponent:()=>import('./c').then(m=>m.C)}]");
    git('add','.'); git('commit','-qm','nested baseline');
    const nestedBase = git('rev-parse','HEAD');
    write('c.ts',files['c.ts']+'\n');
    git('add','.'); git('commit','-qm','nested change');
    const result = trace({repo,baseSha:nestedBase,headSha:'HEAD'});
    assert.equal(result.mode,'affected');
    assert.deepEqual(result.routes.map(r=>r.route),['/account/details']);
  });
  await t.test('computed routes preserve inventory and explicit reasons', () => {
    git('checkout','-q','--detach',base);
    write('routes.ts',"export const routes=[{path:choosePath(),loadComponent:()=>import('./a')}];");
    git('add','.'); git('commit','-qm','computed route');
    const result = trace({repo,baseSha:base,headSha:'HEAD',routeInventory:['/a','/b','/c']});
    assert.equal(result.mode,'all');
    assert.deepEqual(result.routes.map(r=>r.route),['/a','/b','/c']);
    assert.ok(result.unresolved.some(issue=>issue.file==='routes.ts' && /Computed/.test(issue.reason)));
  });
  await t.test('changed-line hunks are literal, bounded text with notes', () => {
    git('checkout','-q','--detach',base);
    const lines = Array.from({length:20}, (_, i) => 'retain unique baseline line ' + i).join('\n');
    write('old.txt', lines + '\nold fare\n');
    write('pure.txt', 'unchanged fare\n');
    write('reordered.txt', lines + '\n');
    git('add','-A'); git('commit','-qm','patch baseline');
    const patchBase = git('rev-parse','HEAD');
    renameSync(join(repo,'old.txt'), join(repo,'b-renamed.txt'));
    write('b-renamed.txt', lines + '\nnew fare\n');
    renameSync(join(repo,'pure.txt'), join(repo,'c-pure-renamed.txt'));
    renameSync(join(repo,'reordered.txt'), join(repo,'d-reordered.txt'));
    const [first, ...rest] = lines.split('\n');
    write('d-reordered.txt', [...rest, first].join('\n') + '\n');
    unlinkSync(join(repo,'a.css'));
    const markup = '<script>window.untrusted = true</script>';
    write('[fare].txt', markup + '\n');
    write('f.txt', 'other file\n');
    writeFileSync(join(repo,'binary.bin'), Buffer.from([0,255,0,0,1,2]));
    for (let i = 0; i < 18; i++) write('large-' + i + '.txt', 'é'.repeat(12000) + '\n');
    git('add','-A'); git('commit','-qm','patch head');
    const {changedFiles} = trace({repo,baseSha:patchBase,headSha:'HEAD'});
    const patches = new Map(changedFiles.map(file => [file.path,file]));
    assert.deepEqual(patches.get('[fare].txt')?.patch, {
      text: '@@ -0,0 +1 @@\n+' + markup, truncated:false,
    });
    assert.match(patches.get('a.css')!.patch.text, /^-h1\{\}$/m);
    const rename = patches.get('b-renamed.txt')!;
    assert.equal(rename.oldPath, 'old.txt');
    assert.match(rename.patch.text, /-old fare\n\+new fare/);
    assert.match(patches.get('binary.bin')!.patch.note!, /Binary/);
    assert.equal(patches.get('c-pure-renamed.txt')!.oldPath, 'pure.txt');
    assert.deepEqual(patches.get('c-pure-renamed.txt')!.patch, {
      text: '', truncated: false, note: 'No changed text lines.',
    });
    const reordered = patches.get('d-reordered.txt')!;
    assert.equal(reordered.oldPath, 'reordered.txt');
    assert.ok(reordered.patch.text.includes('-' + first));
    assert.ok(reordered.patch.text.includes('+' + first));
    const large = changedFiles.filter(file => file.path.startsWith('large-'));
    assert.ok(large.every(({patch}) => patch.truncated && patch.note && Buffer.byteLength(patch.text) <= 8192));
    assert.ok(large.every(({patch}) => !patch.text.includes('\uFFFD')));
    assert.ok(large.some(({patch}) => patch.note === 'Report hunk size limit reached.'));
    assert.ok(changedFiles.reduce((sum, {patch}) => sum + Buffer.byteLength(patch.text), 0) <= 131072);
  });
});
