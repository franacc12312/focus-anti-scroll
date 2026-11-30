import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { setup } from './helpers.mjs';
const html = await readFile(new URL('../src/options/index.html', import.meta.url), 'utf8');

test('Discovery stays local and legacy synchronized discovery is migrated and removed', async () => {
  const legacy = [{ id: 'tab:private', label: 'Private group', enabled: true }];
  const h = await setup('https://x.com', '', { focusDiscoveredTimelines: legacy });
  try {
    const settings = await h.F.readSettings();
    assert.equal(settings.lists[0].label, 'Private group');
    assert.equal(h.stored.focusDiscoveredTimelines, undefined);
    assert.equal(h.localStored.focusDiscoveredTimelines[0].label, 'Private group');
    assert.equal(h.stored.focusSettings, undefined);
  } finally { await h.close(); }
});

test('Existing local discovery wins over legacy Sync data from a different device', async () => {
  const h = await setup('https://x.com', '', { focusDiscoveredTimelines: [{ id: '123', label: 'Old' }] }, { focusDiscoveredTimelines: [{ id: '456', label: 'Current' }] });
  try {
    const settings = await h.F.readSettings();
    assert.equal(settings.lists[0].id, '456');
    assert.equal(h.stored.focusDiscoveredTimelines, undefined);
  } finally { await h.close(); }
});

test('Export/import round trips explicit settings, ignores unknown fields, and never disables blocking', async () => {
  const h = await setup('https://x.com');
  try {
    const settings = h.F.normalizeSettings({ version: 2, defaultTimeline: '123', followingAllowed: false, lists: [{ id: '123', label: 'Research', enabled: true }], pause: true, arbitraryCode: 'bad' });
    const imported = h.F.importSettings(h.F.exportSettings(settings));
    assert.equal(JSON.stringify(imported), JSON.stringify(settings));
    assert.equal(imported.pause, undefined);
    assert.equal(imported.arbitraryCode, undefined);
    assert.equal(h.stored.focusSettings, undefined, 'Import only stages settings');
  } finally { await h.close(); }
});

test('Import rejects malformed, oversized, duplicate, incompatible and all-blocked configurations', async () => {
  const h = await setup('https://x.com');
  try {
    const wrap = settings => JSON.stringify({ format: 'focus-anti-scroll', schemaVersion: 2, settings });
    for (const invalid of ['nope', '{}', 'x'.repeat(32769), wrap({ ...h.F.defaults(), version: 99 }), wrap({ ...h.F.defaults(), followingAllowed: false }), wrap({ ...h.F.defaults(), defaultTimeline: 'invalid' }), wrap({ ...h.F.defaults(), lists: [{ id: 'https://evil.test', label: 'bad', enabled: true }] }), wrap({ ...h.F.defaults(), lists: [{ id: '123', label: 'A', enabled: true }, { id: '123', label: 'B', enabled: true }] })]) {
      assert.throws(() => h.F.importSettings(invalid));
    }
  } finally { await h.close(); }
});

test('Diagnostics excludes identifiers, labels, URLs and raw settings', async () => {
  const h = await setup('https://x.com');
  try {
    const settings = h.F.normalizeSettings({ defaultTimeline: '123456789', lists: [{ id: '123456789', label: 'Private people' }] });
    const report = JSON.stringify(h.F.diagnostics(settings));
    assert(!report.includes('123456789'));
    assert(!report.includes('Private people'));
    assert(!report.includes('https:'));
    assert.equal(JSON.parse(report).timelineCount, 1);
  } finally { await h.close(); }
});

test('Options fully renders in English and has no Crypto-specific default', async () => {
  const h = await setup('https://extension.test', html, {}, {}, 'en');
  try {
    await h.load('options/options.js'); await h.tick();
    assert.equal(h.document.documentElement.lang, 'en');
    assert.equal(h.document.querySelector('h1').textContent, 'Choose what you see.');
    assert.equal(h.document.getElementById('default').value, 'following');
    assert(!h.document.body.textContent.includes('Crypto'));
    assert(!h.document.body.textContent.includes('Siguiendo'));
    for (const node of h.document.querySelectorAll('[data-i18n]')) assert.notEqual(node.textContent, node.dataset.i18n);
    assert.deepEqual(h.errors, []);
  } finally { await h.close(); }
});

test('A second options window cannot silently overwrite saved changes', async () => {
  const h = await setup('https://extension.test', html);
  try {
    await h.load('options/options.js'); await h.tick();
    await h.window.chrome.storage.sync.set({ focusSettings: { ...h.F.defaults(), lists: [{ id: '123', label: 'Other window', enabled: true }] } });
    assert.equal(h.document.getElementById('save').disabled, true);
    h.document.getElementById('settings-form').dispatchEvent(new h.window.Event('submit', { cancelable: true }));
    await h.tick();
    assert.equal(h.stored.focusSettings.lists[0].label, 'Other window');
  } finally { await h.close(); }
});

test('Options locks edits while saving and restores controls afterward', async () => {
  const h = await setup('https://extension.test', html);
  try {
    await h.load('options/options.js'); await h.tick();
    let finish;
    h.window.chrome.storage.sync.set = () => new Promise(resolve => { finish = resolve; });
    h.document.getElementById('settings-form').dispatchEvent(new h.window.Event('submit', { cancelable: true }));
    assert.equal(h.document.getElementById('settings-fields').disabled, true);
    finish(); await h.tick();
    assert.equal(h.document.getElementById('settings-fields').disabled, false);
  } finally { await h.close(); }
});

test('A delayed notification for the same saved settings does not lock the options page', async () => {
  const h = await setup('https://extension.test', html);
  try {
    await h.load('options/options.js'); await h.tick();
    h.document.getElementById('settings-form').dispatchEvent(new h.window.Event('submit', { cancelable: true }));
    await h.tick();
    await h.window.chrome.storage.sync.set({ focusSettings: h.stored.focusSettings });
    assert.equal(h.document.getElementById('save').disabled, false);
    assert.equal(h.document.getElementById('settings-fields').disabled, false);
  } finally { await h.close(); }
});
