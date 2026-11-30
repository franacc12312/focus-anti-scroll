import { cp, mkdir, rm, readFile, readdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { zipSync } from 'fflate';
import { fileURLToPath } from 'node:url';
import { root } from './build.mjs';
export async function packageExtension() {
  const manifest = JSON.parse(await readFile(root + 'manifest.json', 'utf8'));
  const stage = root + 'dist/focus';
  await rm(stage, { recursive: true, force: true });
  await mkdir(stage, { recursive: true });
  // Explicit publication allowlist: no local data, logs, tests or dependencies.
  for (const path of ['manifest.json', 'src', '_locales', 'icons', 'PRIVACY.md', 'LICENSE']) await cp(root + path, stage + '/' + path, { recursive: true });
  const files = {};
  async function collect(directory, prefix = '') {
    for (const entry of (await readdir(directory, { withFileTypes: true })).sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0)) {
      const name = prefix + entry.name;
      if (entry.isDirectory()) await collect(directory + '/' + entry.name, name + '/');
      else files[name] = [new Uint8Array(await readFile(directory + '/' + entry.name)), { mtime: new Date(2020, 0, 1), level: 9 }];
    }
  }
  await collect(stage);
  const filename = `focus-${manifest.version}.zip`;
  const zip = zipSync(files);
  const digest = createHash('sha256').update(zip).digest('hex');
  await writeFile(root + 'dist/' + filename, zip);
  await writeFile(root + 'dist/' + filename + '.sha256', `${digest}  ${filename}\n`);
  console.log(`Created dist/${filename} and SHA-256 checksum; unpacked files in dist/focus.`);
  return { filename, digest };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await packageExtension();
