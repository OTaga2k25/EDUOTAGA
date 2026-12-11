import { readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = fileURLToPath(new URL('../', import.meta.url));
const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 13)) {
  console.error('EDUOTAGA tests require Node.js 22.13+ for the mobile TypeScript tests.');
  process.exit(1);
}
function discover(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name);
    if (entry.isDirectory() && !['node_modules', '.git', '.next', 'dist', '.expo'].includes(entry.name)) return discover(path);
    return entry.isFile() && /\.test\.(?:cjs|mjs|js)$/.test(entry.name) ? [path] : [];
  });
}
const files = ['tests', 'apps/web/public/experiments', 'apps/mobile/tests']
  .flatMap(dir => discover(resolve(root, dir))).sort();
if (!files.length) throw new Error('No test files found');
console.log('Running ' + files.length + ' test files');
const result = spawnSync(process.execPath, ['--experimental-strip-types', '--test', ...files], {
  cwd: root, stdio: 'inherit',
});
if (result.error) console.error(result.error);
process.exit(result.status ?? 1);
