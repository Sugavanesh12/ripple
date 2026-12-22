import { execFileSync, spawnSync } from 'node:child_process';

const filePatchLimit = 8 * 1024;
const reportPatchLimit = 128 * 1024;
type Patch = { text: string; truncated: boolean; note?: string };
type ChangedFile = { status: string; path: string; oldPath: string | null; patch: Patch };

function changedLines(repo: string, base: string, head: string, paths: string[], limit: number): Patch {
  if (limit === 0) return { text: '', truncated: true, note: 'Report hunk size limit reached.' };
  const result = spawnSync('git', ['-C', repo, '--literal-pathspecs', 'diff',
    '--no-ext-diff', '--no-textconv', '--no-color', '--no-relative', '--no-indent-heuristic',
    '--unified=0', '--inter-hunk-context=0', '-M', base, head, '--', ...paths],
  { maxBuffer: filePatchLimit * 2, windowsHide: true });
  const overflow = (result.error as NodeJS.ErrnoException | undefined)?.code === 'ENOBUFS';
  if (!overflow && result.status !== 0) {
    return { text: '', truncated: false, note: 'Changed-line hunks were unavailable.' };
  }
  let diff: string;
  try {
    diff = new TextDecoder('utf-8', { fatal: true }).decode(result.stdout, {stream: overflow});
  } catch {
    return { text: '', truncated: false, note: 'Non-UTF-8 changes omitted.' };
  }
  const hunks: string[] = [];
  let inHunk = false;
  let binary = false;
  for (const line of diff.split('\n')) {
    if (line.startsWith('diff --git ')) inHunk = false;
    if (!inHunk && /^Binary files .* differ$/.test(line)) binary = true;
    const heading = /^@@ -\d+(?:,\d+)? \+\d+(?:,\d+)? @@/.exec(line);
    if (heading) {
      inHunk = true;
      hunks.push(heading[0]);
    } else if (inHunk && /^(?:[-+ ]|\\ No newline at end of file$)/.test(line)) {
      hunks.push(line);
    }
  }
  const text = hunks.join('\n');
  if (binary || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(text)) {
    return { text: '', truncated: false, note: 'Binary changes omitted.' };
  }
  const bytes = Buffer.from(text);
  const truncated = overflow || bytes.length > limit;
  if (truncated) {
    const prefix = new TextDecoder().decode(bytes.subarray(0, limit), {stream: true});
    return { text: prefix, truncated, note: 'Changed-line hunks truncated at the size limit.' };
  }
  return { text, truncated, ...(!text && {note: 'No changed text lines.'}) };
}

function git(repo: string, args: string[], input?: string) {
  return execFileSync('git', ['-C', repo, ...args], { input, maxBuffer: 128 * 1024 * 1024, windowsHide: true });
}

export function revision(repo: string, ref: string) {
  return git(repo, ['rev-parse', '--verify', '--end-of-options', ref + '^{commit}']).toString().trim();
}

export function changes(repo: string, base: string, head: string) {
  const fields = git(repo, ['diff', '--no-ext-diff', '--no-textconv', '--no-relative', '--name-status', '-z', '-M', base, head, '--']).toString().split('\0');
  const files: ChangedFile[] = [];
  let remaining = reportPatchLimit;
  for (let i = 0; fields[i];) {
    const status = fields[i++][0];
    const first = fields[i++];
    const renamed = status === 'R';
    const path = renamed ? fields[i++] : first;
    const oldPath = renamed ? first : null;
    const patch = changedLines(repo, base, head, oldPath === null ? [path] : [oldPath, path],
      Math.min(filePatchLimit, remaining));
    remaining -= Buffer.byteLength(patch.text);
    files.push({ status, path, oldPath, patch });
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
