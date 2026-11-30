import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { unzipSync, strFromU8 } from 'fflate';
import { packageExtension } from '../scripts/package.mjs';
import { root } from '../scripts/build.mjs';

test('Release ZIP is reproducible, self-contained and contains only distributable files', async () => {
  const first = await packageExtension();
  const second = await packageExtension();
  assert.equal(first.digest, second.digest);
  const files = unzipSync(await readFile(root + 'dist/' + first.filename));
  const names = Object.keys(files);
  for (const name of names) assert(/^(manifest\.json|PRIVACY\.md|LICENSE|src\/|icons\/|_locales\/)/.test(name), name);
  assert(names.includes('LICENSE'));
  assert(names.includes('_locales/en/messages.json'));
  assert(!names.some(name => /node_modules|tests\/|VALIDATION|\.git/.test(name)));
  const manifest = JSON.parse(strFromU8(files['manifest.json']));
  for (const entry of manifest.content_scripts) for (const file of [...entry.js, ...entry.css]) assert(files[file], file);
  for (const [name, bytes] of Object.entries(files)) {
    if (/\.(js|css|html|json|md)$/.test(name)) assert(!strFromU8(bytes).includes('/Users/'), `Personal path in ${name}`);
    if (name.endsWith('.html')) for (const match of strFromU8(bytes).matchAll(/(?:src|href)="([^"#:]+)"/g)) {
      if (/^https?:/.test(match[1])) continue;
      const target = new URL(match[1], 'https://extension.test/' + name).pathname.slice(1);
      assert(files[target], `Missing HTML resource ${target}`);
    }
  }
});
