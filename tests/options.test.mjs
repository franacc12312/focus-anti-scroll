import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { setup } from './helpers.mjs';
const html = await readFile(new URL('../src/options/index.html', import.meta.url), 'utf8');

test('Options imports detected tabs, adds validated lists and saves the chosen default', async () => {
  const h = await setup('https://extension.test/options', html, { focusDiscoveredTimelines: [{ id: 'tab:cripto', label: 'Cripto', enabled: true }] });
  try {
    await h.load('options/options.js');
    await h.tick();
    const $ = id => h.document.getElementById(id);
    assert.match($('lists').textContent, /Cripto/);
    assert.equal($('settings-fields').disabled, false);
    $('new-label').value = 'My List';
    $('new-list').value = 'https://evil.test/i/lists/123';
    $('add-list').click();
    assert.equal($('status').hasAttribute('data-error'), true);
    $('new-list').value = 'https://x.com/i/lists/123';
    $('add-list').click();
    $('default').value = '123';
    $('default').dispatchEvent(new h.window.Event('change'));
    $('settings-form').dispatchEvent(new h.window.Event('submit', { cancelable: true }));
    await h.tick();
    assert.equal(h.stored.focusSettings.defaultTimeline, '123');
    assert.equal(h.stored.focusSettings.lists.length, 2);
    assert.match($('status').textContent, /Guardado/);
  } finally { await h.close(); }
});

test('Options protects last allowed timeline and renders untrusted labels as text', async () => {
  const h = await setup('https://extension.test/options', html);
  try {
    await h.load('options/options.js'); await h.tick();
    const following = h.document.getElementById('following');
    following.checked = false;
    following.dispatchEvent(new h.window.Event('change'));
    assert.equal(following.checked, true);
    await h.window.chrome.storage.local.set({ focusDiscoveredTimelines: [{ id: 'tab:test', label: '<img src=x onerror=alert(1)>', enabled: true }] });
    await h.tick();
    assert.equal(h.document.querySelector('#lists img'), null);
    assert.match(h.document.getElementById('lists').textContent, /<img/);
  } finally { await h.close(); }
});

test('Options shows storage failures instead of claiming to save', async () => {
  const h = await setup('https://extension.test/options', html);
  try {
    await h.load('options/options.js'); await h.tick();
    h.window.chrome.storage.sync.set = async () => { throw new Error('Quota exceeded'); };
    h.document.getElementById('settings-form').dispatchEvent(new h.window.Event('submit', { cancelable: true }));
    await h.tick();
    assert.match(h.document.getElementById('status').textContent, /No se pudo guardar/);
    assert.equal(h.document.getElementById('save').disabled, false);
  } finally { await h.close(); }
});
