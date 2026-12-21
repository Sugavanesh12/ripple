import { posix } from 'node:path';
import { parseTemplate, TmplAstElement, TmplAstTemplate } from '@angular/compiler';
import { Project, Node, SyntaxKind, ts, type ObjectLiteralExpression, type SourceFile } from 'ts-morph';

export type Via = 'import' | 'inject' | 'template' | 'style' | 'lazy' | 'route';
export type Edge = { from: string; via: Via; to: string };
export type Issue = { file: string; reason: string };

function property(obj: ObjectLiteralExpression, key: string) {
  const prop = obj.getProperty(key);
  return Node.isPropertyAssignment(prop) ? prop.getInitializer() : undefined;
}

function literal(node?: Node) {
  return Node.isStringLiteral(node) || Node.isNoSubstitutionTemplateLiteral(node) ? node.getLiteralValue() : undefined;
}

function pathOf(source: SourceFile) { return source.getFilePath().slice(1); }

export function buildGraph(files: Map<string,string>, selected?: string) {
  const edges = new Map<string, Edge[]>();
  const routes = new Set<string>();
  const globals = new Set<string>();
  const issues: Issue[] = [];
  const bootstrap = new Set<string>();
  const templates: { owner: string; text: string }[] = [];
  const selectors = new Map<string,string[]>();
  const compiler = ts.parseConfigFileTextToJson('tsconfig.json', files.get('tsconfig.json') ?? '{}').config?.compilerOptions;
  const project = new Project({ useInMemoryFileSystem: true, compilerOptions: {
    moduleResolution: ts.ModuleResolutionKind.Bundler, experimentalDecorators: true,
    baseUrl: posix.resolve('/',compiler?.baseUrl ?? '.'), paths: compiler?.paths,
  } });
  function add(from: string, via: Via, to: string) {
    const list = edges.get(from) ?? [];
    if (!list.some(e => e.via === via && e.to === to)) list.push({from,via,to});
    edges.set(from,list);
  }
  const roots: string[] = [];
  if (files.has('angular.json')) {
    const config = ts.parseConfigFileTextToJson('angular.json', files.get('angular.json')!).config;
    const projects = config?.projects ?? {};
    if (selected && (!Object.hasOwn(projects, selected) || projects[selected].projectType !== 'application')) {
      throw Error('Unknown Angular application: ' + selected);
    }
    for (const app of (selected ? [projects[selected]] : Object.values(projects)) as any[]) {
      if (app.projectType === 'library') continue;
      if (app.sourceRoot) roots.push(app.sourceRoot + '/');
      const build = (app.architect ?? app.targets)?.build?.options;
      for (const style of build?.styles ?? []) globals.add(typeof style === 'string' ? style : style.input);
      if (build?.browser ?? build?.main) globals.add(build.browser ?? build.main);
    }
  }
  for (const [path,source] of files) {
    if (path.endsWith('.ts') && !path.endsWith('.d.ts') && (!roots.length || roots.some(root=>path.startsWith(root)))) {
      project.createSourceFile('/'+path,source);
    }
  }
  const routeArrays: { node: Node; file: string }[] = [];
  const nestedArrays = new Set<Node>();
  for (const source of project.getSourceFiles()) {
    const file = pathOf(source);
    const named = new Map<string,string>();
    for (const decl of [...source.getImportDeclarations(), ...source.getExportDeclarations()]) {
      const target = decl.getModuleSpecifierSourceFile();
      if (!target) {
        const spec = decl.getModuleSpecifierValue();
        if (spec && (spec.startsWith('.') || Object.keys(compiler?.paths ?? {}).some(alias=>spec.startsWith(alias.split('*')[0])))) {
          issues.push({file,reason:'Unresolved project import: '+spec});
        }
        continue;
      }
      const dependency = pathOf(target);
      // A route table can import several eager components. Connect each
      // component to its own route below instead of every sibling route.
      let routeOnly = false;
      if (Node.isImportDeclaration(decl)) {
        const bindings = decl.getNamedImports().map(imp=>imp.getAliasNode() ?? imp.getNameNode());
        const def = decl.getDefaultImport();
        if (def) bindings.push(def);
        for (const binding of bindings) named.set(binding.getText(),dependency);
        routeOnly = bindings.length>0 && bindings.every(binding=>{
          if (!Node.isIdentifier(binding)) return false;
          const refs = binding.findReferencesAsNodes().filter(ref=>ref.getSourceFile()===source && !ref.getFirstAncestorByKind(SyntaxKind.ImportDeclaration));
          return refs.length>0 && refs.every(ref=>{
            const parent=ref.getParent();
            return Node.isPropertyAssignment(parent) && parent.getName()==='component' && parent.getInitializer()===ref;
          });
        });
      }
      if (!routeOnly) add(dependency,'import',file);
    }
    for (const call of source.getDescendantsOfKind(SyntaxKind.CallExpression)) {
      const fn = call.getExpression().getText();
      if (call.getExpression().getKind()===SyntaxKind.ImportKeyword && literal(call.getArguments()[0])===undefined) {
        issues.push({file,reason:'Computed dynamic import'});
      }
      if (fn === 'bootstrapApplication') { bootstrap.add(file); globals.add(file); }
      if (fn === 'inject') {
        const token = call.getArguments()[0]?.getText();
        if (named.has(token)) add(named.get(token)!,'inject',file);
      }
    }
    for (const ctor of source.getDescendantsOfKind(SyntaxKind.Constructor)) {
      for (const param of ctor.getParameters()) {
        const token = param.getDecorator('Inject')?.getArguments()[0]?.getText() ?? param.getTypeNode()?.getText();
        if (token && named.has(token)) add(named.get(token)!,'inject',file);
      }
    }
    for (const provider of source.getDescendantsOfKind(SyntaxKind.ObjectLiteralExpression)) {
      if (provider.getProperty('provide') && (provider.getProperty('useFactory') || provider.getProperty('useExisting'))) {
        issues.push({file,reason:'Indirect provider binding requires runtime resolution'});
      }
    }
    for (const cls of source.getClasses()) {
      const decorator = cls.getDecorator('Component');
      if (!decorator) continue;
      const meta = decorator.getArguments()[0];
      if (!Node.isObjectLiteralExpression(meta)) { issues.push({file,reason:'Computed component metadata'}); continue; }
      const selector = literal(property(meta,'selector'));
      if (selector) selectors.set(selector,[...(selectors.get(selector) ?? []),file]);
      for (const key of ['templateUrl','styleUrl','styleUrls','template']) {
        const value = property(meta,key);
        if (!value) continue;
        for (const item of Node.isArrayLiteralExpression(value) ? value.getElements() : [value]) {
          const text = literal(item);
          if (text === undefined) { issues.push({file,reason:'Computed '+key}); continue; }
          if (key === 'template') templates.push({owner:file,text});
          else {
            const resource = posix.join(posix.dirname(file),text);
            add(resource,key==='templateUrl'?'template':'style',file);
            if (key==='templateUrl' && files.has(resource)) templates.push({owner:file,text:files.get(resource)!});
          }
        }
      }
    }
    for (const array of source.getDescendantsOfKind(SyntaxKind.ArrayLiteralExpression)) {
      if (array.getElements().some(e => Node.isObjectLiteralExpression(e) && e.getProperty('path'))) {
        routeArrays.push({node:array,file});
        const parent = array.getParent();
        const router = Node.isCallExpression(parent) && parent.getExpression().getText() === 'provideRouter';
        if (!router && array.getFirstAncestorByKind(SyntaxKind.ArrayLiteralExpression)) nestedArrays.add(array);
      }
    }
  }
  for (const {owner,text} of templates) {
    const parsed = parseTemplate(text,owner);
    if (parsed.errors?.length) issues.push({file:owner,reason:'Template parse failed'});
    function visit(nodes: readonly any[]) {
      for (const node of nodes) {
        if (node instanceof TmplAstElement || node instanceof TmplAstTemplate) {
          const name = node instanceof TmplAstElement ? node.name : node.tagName;
          for (const child of selectors.get(name ?? '') ?? []) {
            if (edges.get(child)?.some(e=>e.to===owner)) add(child,'template',owner);
          }
        }
        if (Array.isArray(node.children)) visit(node.children);
        if (Array.isArray(node.branches)) visit(node.branches);
      }
    }
    visit(parsed.nodes);
  }
  function moduleFile(owner: string, spec: string) {
    const base = posix.join(posix.dirname(owner),spec);
    return [base,base+'.ts',base+'/index.ts'].find(path=>files.has(path));
  }
  const children = new Map<Node,Node>();
  for (const {node,file} of routeArrays) {
    if (!Node.isArrayLiteralExpression(node)) continue;
    for (const obj of node.getElements().filter(Node.isObjectLiteralExpression)) {
      const loader = property(obj,'loadChildren');
      if (!loader) continue;
      const spec = literal(loader.getDescendantsOfKind(SyntaxKind.CallExpression).find(c=>c.getExpression().getKind()===SyntaxKind.ImportKeyword)?.getArguments()[0]);
      const targets = spec ? routeArrays.filter(a=>a.file===moduleFile(file,spec) && !a.node.getFirstAncestorByKind(SyntaxKind.ArrayLiteralExpression)) : [];
      if (targets.length === 1) { children.set(obj,targets[0].node); nestedArrays.add(targets[0].node); }
      else issues.push({file,reason:'Could not enumerate lazy child routes'});
    }
  }
  function walk(node: Node, prefix: string, parents: string[], visited: Set<Node>) {
    if (!Node.isArrayLiteralExpression(node) || visited.has(node)) {
      issues.push({file:pathOf(node.getSourceFile()),reason:'Computed or cyclic child routes'}); return;
    }
    const file = pathOf(node.getSourceFile());
    for (const obj of node.getElements()) {
      if (!Node.isObjectLiteralExpression(obj)) { issues.push({file,reason:'Computed route entry'}); continue; }
      if (obj.getProperty('redirectTo')) continue;
      const part = literal(property(obj,'path'));
      if (part === undefined) { issues.push({file,reason:'Computed route path'}); continue; }
      const route = posix.join('/',prefix,part).replace(/\/$/,'') || '/';
      const lazy = property(obj,'loadComponent');
      const eager = property(obj,'component');
      const child = children.get(obj) ?? property(obj,'children');
      if (lazy || eager) {
        routes.add(route);
        for (const parent of [...parents,file]) add(parent,'route',route);
        const anchor = file+'#'+route;
        if (lazy) {
          const calls = lazy.getDescendantsOfKind(SyntaxKind.CallExpression);
          const spec = literal(calls.find(c=>c.getExpression().getKind()===SyntaxKind.ImportKeyword)?.getArguments()[0]);
          const target = spec && moduleFile(file,spec);
          if (target) add(target,'lazy',anchor);
          else issues.push({file,reason:'Unresolved lazy component for '+route});
        } else if (Node.isIdentifier(eager)) {
          for (const def of eager.getDefinitions()) add(pathOf(def.getSourceFile()),'import',anchor);
        } else issues.push({file,reason:'Computed component for '+route});
        add(anchor,'route',route);
      }
      if (child) {
        const owners = [...parents,file];
        if (lazy || eager) owners.push(file + '#' + route);
        walk(child,route,owners,new Set([...visited,node]));
      }
    }
  }
  for (const {node} of routeArrays) if (!nestedArrays.has(node)) walk(node,'',[],new Set());
  for (const file of bootstrap) for (const route of routes) add(file,'route',route);
  // Prefer specific ownership over a generic import when both explain the same link.
  for (const list of edges.values()) list.sort((a,b)=>Number(a.via==='import')-Number(b.via==='import') || a.to.localeCompare(b.to));
  return {edges,routes,globals,issues};
}
