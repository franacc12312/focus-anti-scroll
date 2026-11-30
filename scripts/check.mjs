import { readFile, access, readdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { build, root } from './build.mjs';
await build();
const manifest = JSON.parse(await readFile(root + 'manifest.json', 'utf8'));
const pkg = JSON.parse(await readFile(root + 'package.json', 'utf8'));
assert.equal(manifest.version, pkg.version, 'Manifest/package versions differ');
assert.equal(pkg.license, 'MIT');
await access(root + 'LICENSE');
assert.equal(manifest.manifest_version, 3);
assert.deepEqual(manifest.permissions, ['storage']);
assert(!manifest.host_permissions.includes('<all_urls>'));
const approvedHosts = ['instagram.com', 'www.instagram.com', 'x.com', 'www.x.com', 'twitter.com', 'www.twitter.com', 'youtube.com', 'www.youtube.com'].map(host => `https://${host}/*`);
assert.deepEqual([...manifest.host_permissions].sort(), approvedHosts.sort());
assert.deepEqual(manifest.content_scripts.flatMap(entry => entry.matches).sort(), approvedHosts.sort());
assert.equal(manifest.default_locale, 'en');
const english = JSON.parse(await readFile(root + '_locales/en/messages.json', 'utf8'));
const spanish = JSON.parse(await readFile(root + '_locales/es/messages.json', 'utf8'));
assert.deepEqual(Object.keys(english).sort(), Object.keys(spanish).sort(), 'Locale keys differ');
for (const key of Object.keys(english)) {
  assert(english[key].message && spanish[key].message, `Empty translation: ${key}`);
  assert.deepEqual(english[key].message.match(/\$\d/g) || [], spanish[key].message.match(/\$\d/g) || [], `Placeholder mismatch: ${key}`);
}
for (const entry of manifest.content_scripts) {
  assert.equal(entry.run_at, 'document_start');
  for (const path of [...entry.js, ...entry.css]) await access(root + path);
}
for (const file of Object.values(manifest.icons)) await access(root + file);
await access(root + manifest.options_ui.page);
await access(root + manifest.action.default_popup);
for (const file of await readdir(root + 'src', { recursive: true })) {
  if (!/\.(js|html)$/.test(file)) continue;
  const source = await readFile(root + 'src/' + file, 'utf8');
  for (const match of source.matchAll(/(?:F\.t\('([^']+)'|data-i18n(?:-placeholder|-label)?="([^"]+)")/g)) assert(english[match[1] || match[2]], `Missing translation in ${file}: ${match[1] || match[2]}`);
  if (file.endsWith('.html')) {
    assert(!/<script(?![^>]*\bsrc=)[^>]*>\s*\S/.test(source), `Inline script in ${file}`);
    continue;
  }
  assert(!/\b(fetch|XMLHttpRequest|WebSocket|sendBeacon|eval)\s*\(/.test(source), `Unexpected network/dynamic code API in ${file}`);
  const result = spawnSync(process.execPath, ['--check', root + 'src/' + file], { stdio: 'inherit' });
  assert.equal(result.status, 0, `Syntax error in ${file}`);
}
const testFiles = (await readdir(root + 'tests')).filter(file => file.endsWith('.test.mjs')).map(file => 'tests/' + file);
const tests = spawnSync(process.execPath, ['--test', ...testFiles], { cwd: root, stdio: 'inherit' });
assert.equal(tests.status, 0, 'Tests failed');
console.log('Manifest, assets, runtime syntax, local-only checks and tests passed.');
