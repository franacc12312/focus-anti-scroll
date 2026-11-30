import { mkdir, readFile, writeFile } from 'node:fs/promises';
import vm from 'node:vm';
import { deflateSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../', import.meta.url));
export async function build() {
  const context = vm.createContext({ Focus: {} });
  for (const site of ['instagram', 'x', 'youtube']) {
    vm.runInContext(await readFile(root + `src/sites/${site}.config.js`, 'utf8'), context);
    const css = '/* Generated from ' + site + '.config.js. Run npm run build after editing selectors. */\n' +
      context.Focus[site].css.map(([selector, declarations]) => `${selector} {\n  ${declarations}\n}`).join('\n\n') + '\n';
    await writeFile(root + `src/sites/${site}.css`, css);
  }
  // Deterministic local icon rasterization; no remote assets or build dependencies.
  const crc32 = bytes => {
    let crc = 0xffffffff;
    for (const byte of bytes) {
      crc ^= byte;
      for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
    return (crc ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const name = Buffer.from(type);
    const length = Buffer.alloc(4); length.writeUInt32BE(data.length);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([name, data])));
    return Buffer.concat([length, name, data, crc]);
  };
  await mkdir(root + 'icons', { recursive: true });
  for (const size of [16, 32, 48, 128]) {
    const raw = Buffer.alloc(size * (size * 4 + 1));
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const px = (x + .5) / size, py = (y + .5) / size;
      const focus = ((px > .24 && px < .34) || (px > .24 && px < .75 && py > .24 && py < .34) || (px > .24 && px < .65 && py > .46 && py < .56)) && py > .24 && py < .77;
      const color = focus ? [211, 239, 176, 255] : [17, 23, 19, 255];
      const i = y * (size * 4 + 1) + 1 + x * 4;
      color.forEach((channel, j) => { raw[i + j] = channel; });
    }
    const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6;
    await writeFile(root + `icons/${size}.png`, Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
  }
  console.log('Built CSS and icons. Load this project folder unpacked in Chrome.');
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await build();
