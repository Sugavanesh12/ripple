import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createServer } from 'node:http';
import { readFile, realpath, symlink } from 'node:fs/promises';
import { dirname, extname, join, resolve, sep } from 'node:path';
import type { AddressInfo } from 'node:net';

const exec = promisify(execFile);
export type Recipe = (repo: string, revision: string, checkout: string) => Promise<string>;

export async function buildBooking(repo: string, revision: string, checkout: string, installedModules?: string) {
  return buildAngular(repo, revision, checkout, 'booking', 'dist/booking/browser', installedModules);
}

export function buildEnvironment() {
  const allowed = /^(PATH|SystemRoot|ComSpec|PATHEXT|TEMP|TMP|TMPDIR|HOME|USERPROFILE|LOCALAPPDATA|APPDATA|LANG|npm_config_cache)$/i;
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => allowed.test(key)));
  return {...env, CI: '1', NG_BUILD_MAX_WORKERS: '1'};
}

export async function buildAngular(repo: string, revision: string, checkout: string, project: string,
                                   output: string, installedModules?: string) {
  if (!/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(revision)) throw Error('Expected immutable Git SHA');
  const options = { windowsHide: true, timeout: 180000, maxBuffer: 8 * 1024 * 1024 };
  await exec('git', ['clone', '--quiet', '--no-hardlinks', '--no-checkout', '--', repo, checkout], options);
  await exec('git', ['-C', checkout, 'checkout', '--quiet', '--detach', revision], options);
  const npm = process.env.npm_execpath ?? (process.platform === 'win32'
    ? join(dirname(process.execPath), 'node_modules/npm/bin/npm-cli.js') : undefined);
  const build = { ...options, cwd: checkout, env: buildEnvironment() };
  if (installedModules) {
    await symlink(installedModules, join(checkout, 'node_modules'), process.platform === 'win32' ? 'junction' : 'dir');
  } else {
    const args = ['ci', '--ignore-scripts', '--no-audit', '--no-fund', '--prefer-offline'];
    if (npm) await exec(process.execPath, [npm, ...args], build);
    else await exec('npm', args, build);
  }
  try {
    await exec(process.execPath, ['node_modules/@angular/cli/bin/ng.js', 'build', project], build);
  } catch (error) {
    const failure = error as Error & { code?: string | number; signal?: string; stdout?: string; stderr?: string };
    const output = (failure.stderr?.trim() || failure.stdout?.trim() || failure.message).slice(-2000);
    throw new Error(`Angular build failed (${failure.signal ?? failure.code ?? 'unknown exit'}). ${output}`);
  }
  const root = await realpath(checkout);
  const directory = await realpath(resolve(root, output));
  if (!directory.startsWith(root + sep) || !((await realpath(join(directory, 'index.html'))).startsWith(directory + sep))) {
    throw Error('Build output escaped its checkout');
  }
  return directory;
}

const mime: Record<string, string> = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json' };

export async function serve(directory: string) {
  const root = await realpath(directory);
  const server = createServer(async (req, res) => {
    try {
      const path = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
      const asset = extname(path) ? path : '/index.html';
      const file = await realpath(resolve(root, '.' + asset));
      if (!file.startsWith(root + sep)) throw Error('Invalid asset');
      const bytes = await readFile(file);
      res.writeHead(200, { 'Content-Type': mime[extname(file)] ?? 'application/octet-stream' }).end(bytes);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise<void>((ok, fail) => { server.once('error', fail); server.listen(0, '127.0.0.1', ok); });
  return {
    origin: 'http://127.0.0.1:' + (server.address() as AddressInfo).port,
    close: () => new Promise<void>((ok, fail) => { server.close(e => e ? fail(e) : ok()); server.closeAllConnections(); }),
  };
}
