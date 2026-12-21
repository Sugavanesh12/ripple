import { buildGraph, type Edge } from './graph.ts';
import { changes, ignored, revision, sources } from './git.ts';

type Side = 'base' | 'head';
type Witness = { side: Side; changedFile: string; edges: Edge[] };
type Affected = { route: string; existsOn: Side | 'both'; paths: Witness[] };

function pathsFrom(file: string, graph: ReturnType<typeof buildGraph>) {
  const paths = new Map<string,Edge[]>([[file,[]]]);
  const queue = [file];
  for (let i=0; i<queue.length; i++) {
    const current = queue[i];
    for (const edge of graph.edges.get(current) ?? []) {
      if (paths.has(edge.to)) continue;
      paths.set(edge.to,[...paths.get(current)!,edge]);
      queue.push(edge.to);
    }
  }
  return paths;
}

export function trace(input: {repo: string; baseSha: string; headSha: string; routeInventory?: readonly string[]; project?: string; all?: boolean}) {
  const {repo} = input;
  const base = revision(repo,input.baseSha);
  const head = revision(repo,input.headSha);
  const changedFiles = changes(repo,base,head);
  const unresolved: {file:string;reason:string}[] = [];
  const all = new Map<string,Affected>();
  let staticTables = true;
  const discovered = new Map<string, Side | 'both'>();
  function reason(file:string, message:string) {
    if (!unresolved.some(i=>i.file===file && i.reason===message)) unresolved.push({file,reason:message});
  }
  const relevant = changedFiles.some(f=>!ignored(f.path) || (f.oldPath && !ignored(f.oldPath)));
  if (relevant || input.all) for (const side of ['base','head'] as const) {
    const files = sources(repo,side==='base'?base:head);
    const graph = buildGraph(files,input.project);
    const recorded = input.project ? undefined : files.get('apps/booking/routes.inventory.json');
    const inventory: readonly string[] = input.routeInventory?.length ? input.routeInventory : recorded ? JSON.parse(recorded) : [];
    if (!Array.isArray(inventory) || inventory.some(route=>typeof route!=='string' || !route.startsWith('/'))) {
      throw new Error('Invalid route inventory on '+side);
    }
    if (!graph.routes.size && files.size && !inventory.length) {
      throw new Error('Could not enumerate '+side+' routes. Supply a complete route inventory.');
    }
    if (graph.issues.length) staticTables = false;
    for (const issue of graph.issues) {
      reason(issue.file,issue.reason);
    }
    for (const route of graph.routes) discovered.set(route,discovered.has(route) ? 'both' : side);
    const routes = new Set([...graph.routes,...inventory]);
    if (inventory.some(r=>!graph.routes.has(r))) reason('(route inventory)','Static discovery did not cover the supplied inventory on '+side);
    for (const route of routes) {
      const existing = all.get(route);
      if (existing) existing.existsOn='both';
      else all.set(route,{route,existsOn:side,paths:[]});
    }
    for (const change of changedFiles) {
      if ((side==='base' && change.status==='A') || (side==='head' && change.status==='D')) continue;
      const file = side==='base' ? change.oldPath ?? change.path : change.path;
      if (ignored(file)) continue;
      const global = graph.globals.has(file) || /(^|\/)(angular\.json|main\.ts|styles\.(css|scss|less|sass)|package(?:-lock)?\.json|tsconfig[^/]*\.json|[^/]+\.config\.[^/]+|pnpm-lock\.yaml|yarn\.lock)$/.test(file);
      if (global) reason(file,'Global build, bootstrap, style or dependency change');
      const paths = pathsFrom(file,graph);
      let matched = false;
      for (const route of routes) {
        const owner = [...paths.keys()].find(key=>key.endsWith('#'+route));
        const edges = owner ? [...paths.get(owner)!,{from:owner,via:'route' as const,to:route}] : paths.get(route);
        if (edges?.length) {
          matched = true;
          all.get(route)!.paths.push({side,changedFile:file,edges});
        }
      }
      if (!matched && !global) reason(file,'No proven route owner on '+side);
    }
  }
  // The configured inventory is shared across revisions. It must not erase an
  // observed route addition or deletion when both route tables are static.
  if (input.project && staticTables) {
    for (const [route, presence] of discovered) all.get(route)!.existsOn = presence;
  }
  const mode = unresolved.length || input.all ? 'all' : 'affected';
  if (mode==='all' && !all.size) throw new Error('Missing route inventory for fallback');
  const routes = [...all.values()].filter(r=>mode==='all' || r.paths.length).sort((a,b)=>a.route.localeCompare(b.route));
  return {base,head,changedFiles,mode,routes,unresolved};
}
