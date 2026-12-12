import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const web = fileURLToPath(new URL('../', import.meta.url));
const command = process.argv[2];
const native = resolve(process.env.GTA_NATIVE_DIR || join(web, '../native'));
const dist = join(web, 'dist');
const release = join(web, 'scripts', 'phone-web-release.tar.gz');

function run(program, args, cwd, env = process.env) {
  const result = spawnSync(program, args, { cwd, env, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

if (!['dev', 'build', 'release'].includes(command)) throw new Error('Expected dev, build, or release.');

if (command === 'build' && !process.env.GTA_NATIVE_DIR && !existsSync(join(native, 'pnpm-lock.yaml'))) {
  // Reclaim the two build caches created by the previous cPanel scripts.
  const cache = join(homedir(), '.cache', 'gta-phone-web');
  for (const revision of ['c5c95c2d55c2c695', 'fd7c0463d3816779']) {
    rmSync(join(cache, revision), { recursive: true, force: true });
  }
  mkdirSync(dist, { recursive: true });
  run('tar', ['-xzf', release, '-C', dist], web);
  copyFileSync(join(web, 'app.htaccess'), join(dist, '.htaccess'));
  console.log('Unpacked the GTA VI Phone web release.');
  process.exit(0);
}

if (!existsSync(join(native, 'pnpm-lock.yaml'))) throw new Error(`GTA VI Phone source was not found at ${native}. Set GTA_NATIVE_DIR to its checkout.`);
const expo = join(native, 'node_modules', 'expo', 'bin', 'cli');
if (!existsSync(expo)) {
  const { packageManager } = JSON.parse(readFileSync(join(native, 'package.json'), 'utf8'));
  run(process.execPath, [process.env.npm_execpath, 'exec', '--yes', '--package', packageManager, '--', 'pnpm', 'install', '--frozen-lockfile'], native);
}

const env = { ...process.env, EXPO_PUBLIC_GTA_WEB_BASE_PATH: command === 'dev' ? '' : '/gta-vi-ai-companion' };
if (command === 'dev') {
  run(process.execPath, [expo, 'start', '--web', '--port', '3000', ...process.argv.slice(3)], native, env);
} else {
  run(process.execPath, [expo, 'export', '--platform', 'web', '--max-workers', '2', '--output-dir', relative(native, dist)], native, env);
  for (const file of ['privacy.html', 'eula.html', 'delete-account.html', 'legal.css']) {
    copyFileSync(join(web, 'public', file), join(dist, file));
  }
  copyFileSync(join(web, 'app.htaccess'), join(dist, '.htaccess'));
  if (command === 'release') run('tar', ['-czf', release, '-C', dist, '.'], web);
}
