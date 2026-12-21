import test from 'node:test';
import assert from 'node:assert/strict';
import { setup } from './helpers.mjs';

test('Instagram redirects only the plural Reels feed', async () => {
  const h = await setup('https://www.instagram.com/');
  try {
    for (const path of ['/reels', '/reels/', '/reels/abc/']) assert.equal(h.F.redirectFor('instagram', new URL(path, h.window.location.href)), '/');
    for (const path of ['/', '/reel/abc/', '/direct/inbox/', '/stories/person/42/', '/explore/', '/p/abc/', '/somebody/']) assert.equal(h.F.redirectFor('instagram', new URL(path, h.window.location.href)), null, path);
  } finally { await h.close(); }
});

test('Shorts redirect preserves playback time and playlist, strips tracking', async () => {
  const h = await setup('https://www.youtube.com/');
  try {
    assert.equal(h.F.redirectFor('youtube', new URL('https://www.youtube.com/shorts/abc-_123?t=32&list=PLabc&index=2&si=tracking')), '/watch?v=abc-_123&t=32&list=PLabc&index=2');
    for (const path of ['/watch?v=abc', '/results?search_query=test', '/feed/subscriptions', '/playlist?list=PL1', '/@channel/shorts']) assert.equal(h.F.redirectFor('youtube', new URL(path, h.window.location.href)), null);
  } finally { await h.close(); }
});

test('List parser rejects spoofed URLs, credentials and non-list routes', async () => {
  const h = await setup('https://x.com');
  try {
    for (const value of ['123', 'https://x.com/i/lists/123', 'https://twitter.com/i/lists/123/?s=20']) assert.equal(h.F.listId(value), '123');
    for (const value of ['https://x.com.evil.test/i/lists/123', 'javascript:alert(1)', 'https://user:pass@x.com/i/lists/123', 'https://x.com/home', '1e12', 'https://x.com/i/lists/123/members', 'http://x.com/i/lists/123']) assert.equal(h.F.listId(value), null);
  } finally { await h.close(); }
});

test('Malformed settings cannot disable every timeline; duplicate IDs are removed', async () => {
  const h = await setup('https://x.com');
  try {
    assert.equal(h.F.normalizeSettings({ followingAllowed: false, lists: [] }).followingAllowed, true);
    const settings = h.F.normalizeSettings({ followingAllowed: false, defaultTimeline: 'bad', lists: [null, { id: '123', label: 'Crypto' }, { id: '123' }, { id: 'bad' }] });
    assert.equal(settings.lists.length, 1);
    assert.equal(settings.defaultTimeline, '123');
    assert.equal(settings.followingAllowed, false);
  } finally { await h.close(); }
});

test('Fresh installs default to Following; v1 migration uses saved enabled lists without topic bias', async () => {
  const h = await setup('https://x.com');
  try {
    const discovered = [{ id: 'tab:cripto', label: 'Cripto' }, { id: 'tab:alfa', label: 'Alfa' }];
    const settings = h.F.normalizeSettings(h.F.defaults(), discovered);
    assert.equal(h.F.effectiveDefault(settings), 'following');
    const migrated = h.F.normalizeSettings({ version: 1, defaultTimeline: 'auto', lists: [
      { id: 'tab:disabled', label: 'Disabled', enabled: false },
      { id: 'tab:research', label: 'Research', enabled: true },
      { id: 'tab:cripto', label: 'Cripto', enabled: true }
    ] }, discovered);
    assert.equal(migrated.defaultTimeline, 'tab:research');
    assert.equal(h.F.landingPath(migrated), '/home');
    assert.equal(h.F.normalizeSettings({ version: 1, defaultTimeline: 'auto' }, discovered).defaultTimeline, 'following');
    assert.equal(h.F.normalizeSettings({ version: 2, defaultTimeline: 'tab:alfa', lists: discovered }, discovered).defaultTimeline, 'tab:alfa');
    settings.lists[0].enabled = false;
    const merged = h.F.normalizeSettings(settings, discovered);
    assert.equal(merged.lists[0].enabled, false);
    assert.equal(h.F.effectiveDefault(merged), 'following');
  } finally { await h.close(); }
});

test('X list access redirects only timelines; utilities and management remain allowed', async () => {
  const h = await setup('https://x.com');
  try {
    const settings = h.F.normalizeSettings({ defaultTimeline: '123', lists: [{ id: '123', label: 'Crypto' }, { id: '456', enabled: false }] });
    for (const path of ['/', '/home', '/i/lists/456', '/i/lists/789']) assert.equal(h.F.xRedirect(new URL(path, 'https://x.com'), settings), '/i/lists/123');
    for (const path of ['/home?focus=following', '/i/lists/123', '/i/lists/456/members', '/i/lists/create', '/explore', '/messages', '/i/chat', '/notifications', '/someone', '/search?q=hi', '/compose/post']) assert.equal(h.F.xRedirect(new URL(path, 'https://x.com'), settings), null, path);
    settings.followingAllowed = false;
    assert.equal(h.F.xRedirect(new URL('https://x.com/home?focus=following'), settings), '/i/lists/123');
  } finally { await h.close(); }
});

test('X sizing-copy compatibility preserves an explicitly saved canonical choice and real repeated names', async () => {
  const h = await setup('https://x.com');
  try {
    const discovery = [{ id: 'tab:alfa', label: 'Alfa', enabled: true, legacyId: 'tab:alfaalfa' }];
    const prefs = { version: 2, defaultTimeline: 'tab:alfaalfa', followingAllowed: true, lists: [
      { id: 'tab:alfaalfa', label: 'AlfaAlfa', enabled: true },
      { id: 'tab:alfa', label: 'Alfa', enabled: false }
    ] };
    const repaired = h.F.normalizeSettings(prefs, discovery);
    assert.deepEqual(Array.from(repaired.lists, ({ id, enabled }) => [id, enabled]), [['tab:alfa', false]]);
    assert.equal(repaired.defaultTimeline, 'following');
    const collision = h.F.normalizeSettings(prefs, [...discovery, { id: 'tab:alfaalfa', label: 'AlfaAlfa', enabled: true }]);
    assert.equal(collision.defaultTimeline, 'tab:alfaalfa');
    assert.equal(collision.lists.length, 2);
  } finally { await h.close(); }
});
