import { execFileSync } from 'node:child_process';

function git(repo: string, args: string[], input?: string) {
  return execFileSync('git', ['-C', repo, ...args], { input, maxBuffer: 128 * 1024 * 1024, windowsHide: true });
}

export function revision(repo: string, ref: string) {
  return git(repo, ['rev-parse', '--verify', '--end-of-options', ref + '^{commit}']).toString().trim();
}

export function changes(repo: string, base: string, head: string) {
  const fields = git(repo, ['diff', '--no-ext-diff', '--no-textconv', '--name-status', '-z', '-M', base, head, '--']).toString().split('\0');
  const files: { status: string; path: string; oldPath: string | null }[] = [];
  for (let i = 0; fields[i];) {
    const status = fields[i++][0];
    const first = fields[i++];
    const renamed = status === 'R';
    files.push({ status, path: renamed ? fields[i++] : first, oldPath: renamed ? first : null });
  }
  return files;
}

export function ignored(path: string) {
  return /^(docs|flows)(\/|$)|(^|\/)(tests?|__tests__)(\/|$)|\.(spec|test)\.[cm]?[jt]sx?$|\.(md|mdx|rst)$|(^|\/)(playwright\.config\.[cm]?[jt]s|tsconfig\.spec\.json)$/i.test(path);
}

// Read immutable blobs directly. Git paths may contain whitespace or newlines.
export function sources(repo: string, sha: string) {
  const listing = git(repo, ['ls-tree', '-rz', sha]).toString().split('\0');
  const blobs = [];
  for (const entry of listing) {
    const tab = entry.indexOf('\t');
    const file = entry.slice(tab + 1);
    if (tab < 0 || ignored(file) || !/\.(ts|html|json)$/i.test(file) || /(^|\/)package-lock\.json$/.test(file)) continue;
    const [mode, type, id] = entry.slice(0, tab).split(' ');
    if (type === 'blob' && mode.startsWith('100')) blobs.push({ file, id });
  }
  const result = new Map<string, string>();
  if (!blobs.length) return result;
  const data = git(repo, ['cat-file', '--batch'], blobs.map(b => b.id).join('\n') + '\n');
  let offset = 0;
  for (const { file } of blobs) {
    const end = data.indexOf(10, offset);
    const size = Number(data.toString('ascii', offset, end).split(' ')[2]);
    result.set(file, data.toString('utf8', end + 1, end + 1 + size));
    offset = end + size + 2;
  }
  return result;
}
