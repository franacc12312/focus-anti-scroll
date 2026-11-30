import { readdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { root } from './build.mjs';
const files = (await readdir(root + 'tests')).filter(file => file.endsWith('.test.mjs')).sort().map(file => 'tests/' + file);
const result = spawnSync(process.execPath, ['--test', ...files], { cwd: root, stdio: 'inherit' });
process.exitCode = result.status ?? 1;
