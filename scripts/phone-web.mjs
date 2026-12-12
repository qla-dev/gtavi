import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const web = fileURLToPath(new URL('../', import.meta.url));
const command = process.argv[2];
const revision = '567dbbdaf69e36c7c78ad14d6c4193654217ac47';
const repository = 'https://github.com/qla-dev/gta-phone.git';
const sibling = resolve(web, '../native');

function run(program, args, cwd, env = process.env) {
  const result = spawnSync(program, args, { cwd, env, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

function phoneSource() {
  if (process.env.GTA_NATIVE_DIR) return resolve(process.env.GTA_NATIVE_DIR);
  if (existsSync(join(sibling, 'package.json')) && existsSync(join(sibling, 'pnpm-lock.yaml'))) return sibling;

  const checkout = join(homedir(), '.cache', 'gta-phone-web', revision);
  const patch = join(web, 'scripts', 'phone-web.patch');
  mkdirSync(checkout, { recursive: true });
  if (!existsSync(join(checkout, '.git'))) run('git', ['init', '--quiet'], checkout);
  if (!existsSync(join(checkout, 'package.json'))) {
    run('git', ['fetch', '--quiet', '--depth=1', repository, revision], checkout);
    run('git', ['checkout', '--quiet', '--detach', revision], checkout);
  }
  const applied = spawnSync('git', ['apply', '--reverse', '--check', patch], { cwd: checkout });
  if (applied.status !== 0) run('git', ['apply', patch], checkout);
  return checkout;
}

if (command !== 'dev' && command !== 'build') throw new Error('Expected dev or build.');

const native = phoneSource();
const expo = join(native, 'node_modules', 'expo', 'bin', 'cli');
if (!existsSync(expo)) {
  const { packageManager } = JSON.parse(readFileSync(join(native, 'package.json'), 'utf8'));
  run(process.execPath, [process.env.npm_execpath, 'exec', '--yes', '--package', packageManager, '--', 'pnpm', 'install', '--frozen-lockfile'], native);
}

const env = { ...process.env, EXPO_PUBLIC_GTA_WEB_BASE_PATH: command === 'build' ? '/gta-vi-ai-companion' : '' };
if (command === 'dev') {
  run(process.execPath, [expo, 'start', '--web', '--port', '3000', ...process.argv.slice(3)], native, env);
} else {
  const dist = join(web, 'dist');
  run(process.execPath, [expo, 'export', '--platform', 'web', '--output-dir', relative(native, dist)], native, env);
  for (const file of ['privacy.html', 'eula.html', 'delete-account.html', 'legal.css']) {
    copyFileSync(join(web, 'public', file), join(dist, file));
  }
}
