import test from 'node:test';
import assert from 'node:assert/strict';
import { setup } from './helpers.mjs';

test('Instagram preserves stories and dialogs, restores posts on SPA navigation', async () => {
  const h = await setup('https://www.instagram.com/', '<nav><a href="/reels/">Reels</a><a href="/direct/inbox/">DM</a></nav><main><div id="stories"><a href="/stories/me/">Story</a></div><article id="feed">Feed</article><div role="dialog"><article id="post">Opened post</article></div></main>');
  try {
    await h.site('instagram');
    const style = id => h.window.getComputedStyle(h.document.getElementById(id)).display;
    assert.equal(style('feed'), 'none');
    assert.notEqual(style('stories'), 'none');
    assert.notEqual(style('post'), 'none');
    h.window.history.pushState({}, '', '/explore/');
    await h.tick(300);
    assert.equal(h.document.documentElement.hasAttribute('data-focus-ig-home'), false);
    // Happy DOM caches descendant styles after ancestor-attribute changes.
    // Invalidate its cache; Chrome performs this invalidation automatically.
    h.document.getElementById('feed').setAttribute('data-test-render', 'explore');
    assert.notEqual(style('feed'), 'none');
    h.window.history.replaceState({}, '', '/');
    h.document.body.append(h.document.createElement('div'));
    await h.tick();
    h.document.getElementById('feed').setAttribute('data-test-render', 'home');
    assert.equal(style('feed'), 'none');
    assert.deepEqual(h.errors, []);
  } finally { await h.close(); }
});

test('Instagram single reel prunes only identified next reels and preserves viewer', async () => {
  const h = await setup('https://www.instagram.com/reel/abc/', '<main><article id="current"><a href="/reel/abc/">Current</a></article><article id="other"><a href="/reel/def/">Next</a></article><article id="unknown">Unknown viewer</article></main>');
  try {
    await h.site('instagram');
    assert.equal(h.document.getElementById('current').hasAttribute('data-focus-extra-reel'), false);
    assert.equal(h.document.getElementById('other').hasAttribute('data-focus-extra-reel'), true);
    assert.equal(h.document.getElementById('unknown').hasAttribute('data-focus-extra-reel'), false);
  } finally { await h.close(); }
});

const xMarkup = '<main data-testid="primaryColumn"><nav role="tablist"><button role="tab" aria-selected="true">Para ti</button><button role="tab" aria-selected="false">Siguiendo</button><button role="tab" aria-selected="false">Cripto</button><button role="tab" aria-selected="false">Alfa</button></nav><div contenteditable="true" id="composer">Post</div><section role="region" id="timeline">Posts</section></main><aside id="trends">Trends</aside>';
const wireTabs = h => {
  const tabs = [...h.document.querySelectorAll('[role="tab"]')];
  for (const tab of tabs) tab.addEventListener('click', () => { tabs.forEach(item => item.setAttribute('aria-selected', String(item === tab))); });
  return tabs;
};

test('X discovers pinned button tabs, selects Cripto, syncs options and blocks For You', async () => {
  const h = await setup('https://x.com/home', xMarkup, { focusSettings: { version: 1, defaultTimeline: 'auto', lists: [{ id: 'tab:cripto', label: 'Cripto', enabled: true }] } });
  try {
    const tabs = wireTabs(h);
    await h.site('x');
    await h.tick(30);
    assert.equal(tabs[2].getAttribute('aria-selected'), 'true');
    assert.equal(tabs[0].hasAttribute('data-focus-x-hidden'), true);
    assert.equal(tabs[1].hasAttribute('data-focus-x-hidden'), false);
    assert.equal(h.document.documentElement.hasAttribute('data-focus-x-allowed'), true);
    tabs[0].click();
    assert.equal(tabs[0].getAttribute('aria-selected'), 'false');
    tabs[3].click();
    await h.tick();
    assert.equal(tabs[3].getAttribute('aria-selected'), 'true');
    await h.tick(650);
    assert.equal(h.localStored.focusDiscoveredTimelines[0].label, 'Cripto');
    assert.equal(h.localStored.focusDiscoveredTimelines.length, 2);
    assert.notEqual(h.window.getComputedStyle(h.document.getElementById('composer')).visibility, 'hidden');
    assert.notEqual(h.window.getComputedStyle(h.document.getElementById('trends')).visibility, 'hidden');
    assert.deepEqual(h.errors, []);
  } finally { await h.close(); }
});

test('X explicit Following default wins over remembered Cripto and settings update live', async () => {
  const h = await setup('https://x.com/home', xMarkup, { focusSettings: { defaultTimeline: 'following', followingAllowed: true, lists: [{ id: 'tab:cripto', label: 'Cripto', enabled: true }, { id: 'tab:alfa', label: 'Alfa', enabled: false }] } });
  try {
    const tabs = wireTabs(h);
    tabs[2].click();
    await h.site('x');
    assert.equal(tabs[1].getAttribute('aria-selected'), 'true');
    assert.equal(tabs[3].hasAttribute('data-focus-x-hidden'), true);
    await h.window.chrome.storage.sync.set({ focusSettings: { ...h.stored.focusSettings, defaultTimeline: 'tab:cripto', followingAllowed: false } });
    await h.tick();
    assert.equal(tabs[2].getAttribute('aria-selected'), 'true');
    assert.equal(tabs[1].hasAttribute('data-focus-x-hidden'), true);
    h.window.history.pushState({}, '', '/search?q=hello');
    await h.tick(300);
    assert.equal(h.document.documentElement.hasAttribute('data-focus-x-home'), false);
    assert.equal(h.document.getElementById('focus-timelines'), null);
    assert.equal(tabs[0].hasAttribute('data-focus-x-hidden'), false);
  } finally { await h.close(); }
});

test('X allows recovery when the saved default tab no longer exists', async () => {
  const h = await setup('https://x.com/home', xMarkup, { focusSettings: { defaultTimeline: 'tab:missing', followingAllowed: true, lists: [{ id: 'tab:missing', label: 'Missing', enabled: true }] } });
  try {
    const tabs = wireTabs(h);
    await h.site('x');
    assert.equal(h.document.documentElement.hasAttribute('data-focus-x-allowed'), false);
    tabs[1].click();
    await h.tick();
    assert.equal(h.document.documentElement.hasAttribute('data-focus-x-allowed'), true);
    assert.equal(tabs[1].getAttribute('aria-selected'), 'true');
  } finally { await h.close(); }
});

test('X supports the new frontend with native timeline identities independent of language', async () => {
  const h = await setup('https://x.com/home', '<main><header data-page-header><div role="tablist"><button role="tab" data-pinned-timeline="for-you" aria-selected="true">Localized recommendations</button><button role="tab" data-pinned-timeline="following" aria-selected="false">Localized following</button><button role="tab" aria-selected="false">Crypto</button></div></header><div data-media-upload-dropzone><form id="composer">Compose</form></div><div id="urt:home">Posts</div></main><aside id="trends">Trends</aside>');
  try {
    const tabs = wireTabs(h);
    await h.site('x');
    assert.equal(tabs[0].hasAttribute('data-focus-x-hidden'), true);
    assert.equal(tabs[1].hasAttribute('data-focus-x-hidden'), false);
    assert.equal(tabs[1].getAttribute('aria-selected'), 'true');
    assert.equal(h.document.documentElement.hasAttribute('data-focus-x-allowed'), true);
    assert.equal(h.document.getElementById('focus-timelines'), null);
    const pointer = new h.window.Event('pointerdown', { bubbles: true, cancelable: true });
    tabs[0].dispatchEvent(pointer);
    assert.equal(pointer.defaultPrevented, true);
    assert.notEqual(h.window.getComputedStyle(h.document.getElementById('composer')).visibility, 'hidden');
    assert.notEqual(h.window.getComputedStyle(h.document.getElementById('trends')).visibility, 'hidden');
  } finally { await h.close(); }
});

test('X rediscovers a replaced navigation bar without overriding the chosen default', async () => {
  const h = await setup('https://x.com/home', '<main data-testid="primaryColumn"><nav role="tablist"><button role="tab" aria-selected="true">Para ti</button><button role="tab" aria-selected="false">Siguiendo</button></nav></main>');
  try {
    wireTabs(h);
    await h.site('x');
    assert.equal(h.document.querySelector('[aria-selected="true"]').textContent, 'Siguiendo');
    h.document.querySelector('nav[role="tablist"]').outerHTML = '<nav role="tablist"><button role="tab" aria-selected="true">Siguiendo</button><button role="tab" aria-selected="false">Cripto</button><button role="tab" aria-selected="false">Para ti</button></nav>';
    wireTabs(h);
    await h.tick();
    assert.equal(h.document.querySelector('[aria-selected="true"]').textContent, 'Siguiendo');
    const last = [...h.document.querySelectorAll('[role="tab"]')].at(-1);
    assert.equal(last.hasAttribute('data-focus-x-hidden'), true);
  } finally { await h.close(); }
});

test('X retries selection when the tab appears before its click handlers', async () => {
  const h = await setup('https://x.com/home', xMarkup, { focusSettings: { version: 1, defaultTimeline: 'auto', lists: [{ id: 'tab:cripto', label: 'Cripto', enabled: true }] } });
  try {
    await h.site('x');
    assert.equal(h.document.querySelector('[aria-selected="true"]').textContent, 'Para ti');
    wireTabs(h);
    await h.tick(1150);
    assert.equal(h.document.querySelector('[aria-selected="true"]').textContent, 'Cripto');
    assert.equal(h.document.documentElement.hasAttribute('data-focus-x-allowed'), true);
  } finally { await h.close(); }
});

test('X waits for the requested tab even when another allowed tab is already selected', async () => {
  const h = await setup('https://x.com/home', xMarkup, { focusSettings: { version: 1, defaultTimeline: 'auto', lists: [{ id: 'tab:cripto', label: 'Cripto', enabled: true }] } });
  try {
    const tabs = [...h.document.querySelectorAll('[role="tab"]')];
    tabs[0].setAttribute('aria-selected', 'false');
    tabs[1].setAttribute('aria-selected', 'true');
    await h.site('x');
    assert.equal(h.document.documentElement.hasAttribute('data-focus-x-allowed'), false);
    wireTabs(h);
    await h.tick(1150);
    assert.equal(tabs[2].getAttribute('aria-selected'), 'true');
    assert.equal(h.document.documentElement.hasAttribute('data-focus-x-allowed'), true);
  } finally { await h.close(); }
});

test('X reacts when the new header and native timeline attributes hydrate late', async () => {
  const h = await setup('https://x.com/home', '<main><header><div role="tablist"><button role="tab" data-pinned-timeline="for-you" aria-selected="true">Recommendations</button><button role="tab" aria-selected="false">Following localized</button></div></header><div id="urt:home">Posts</div></main>');
  try {
    const tabs = wireTabs(h);
    await h.site('x');
    h.document.querySelector('header').setAttribute('data-page-header', '');
    tabs[1].setAttribute('data-pinned-timeline', 'following');
    await h.tick();
    assert.equal(tabs[1].getAttribute('aria-selected'), 'true');
    assert.equal(h.document.documentElement.hasAttribute('data-focus-x-allowed'), true);
  } finally { await h.close(); }
});

test('YouTube removes Shorts and home recommendations but restores subscriptions', async () => {
  const h = await setup('https://www.youtube.com/', '<header><input id="search"></header><ytd-browse page-subtype="home"><div id="contents">Recommendations</div></ytd-browse><ytd-reel-shelf-renderer id="shorts">Shorts</ytd-reel-shelf-renderer><ytd-video-renderer id="short-result"><a href="/shorts/abc">Short</a></ytd-video-renderer><ytd-video-renderer id="regular"><a href="/watch?v=abc">Video</a></ytd-video-renderer>');
  try {
    await h.site('youtube');
    for (const id of ['contents', 'shorts', 'short-result']) assert.equal(h.window.getComputedStyle(h.document.getElementById(id)).display, 'none', id);
    assert.notEqual(h.window.getComputedStyle(h.document.getElementById('regular')).display, 'none');
    h.window.history.pushState({}, '', '/feed/subscriptions');
    h.document.querySelector('ytd-browse').setAttribute('page-subtype', 'subscriptions');
    await h.tick();
    assert.notEqual(h.window.getComputedStyle(h.document.getElementById('contents')).display, 'none');
    assert.deepEqual(h.errors, []);
  } finally { await h.close(); }
});

test('YouTube hides watch suggestions without hiding video, comments or playlist', async () => {
  const h = await setup('https://www.youtube.com/watch?v=abc', '<video id="video"></video><div id="related">Suggested</div><div id="comments">Comments</div><ytd-playlist-panel-renderer id="playlist">Playlist</ytd-playlist-panel-renderer><button class="ytp-autonav-toggle-button" aria-checked="true">Autoplay</button>');
  try {
    let clicked = 0;
    const toggle = h.document.querySelector('button');
    toggle.addEventListener('click', () => { clicked++; toggle.setAttribute('aria-checked', 'false'); });
    await h.site('youtube');
    assert.equal(clicked, 1);
    assert.equal(h.window.getComputedStyle(h.document.getElementById('related')).display, 'none');
    for (const id of ['video', 'comments', 'playlist']) assert.notEqual(h.window.getComputedStyle(h.document.getElementById(id)).display, 'none');
    assert.deepEqual(h.errors, []);
  } finally { await h.close(); }
});

test('Router observes URL-only changes, mutations and bfcache restore', async () => {
  const h = await setup('https://example.test/');
  try {
    await h.load('shared/router.js');
    const paths = [];
    h.F.watch((url, changed) => { if (changed) paths.push(url.pathname); });
    h.window.history.pushState({}, '', '/second');
    await h.tick(300);
    assert.deepEqual(paths, ['/', '/second']);
    const hide = new h.window.Event('pagehide');
    Object.defineProperty(hide, 'persisted', { value: true });
    h.window.dispatchEvent(hide);
    h.window.history.replaceState({}, '', '/restored');
    const show = new h.window.Event('pageshow');
    Object.defineProperty(show, 'persisted', { value: true });
    h.window.dispatchEvent(show);
    await h.tick();
    assert.deepEqual(paths, ['/', '/second', '/restored']);
  } finally { await h.close(); }
});

const xLayeredTabs = `<main><header data-page-header><div role="tablist">
  <button role="tab" aria-selected="true" data-pinned-timeline="for-you"><span aria-hidden="true">Para ti</span><span>Para ti</span></button>
  <button role="tab" aria-selected="false" data-pinned-timeline="following"><span aria-hidden="true">Siguiendo</span><span>Siguiendo</span></button>
  <button role="tab" aria-selected="false"><span><span aria-hidden="true"><svg></svg>Cripto</span><span><svg aria-hidden="true"></svg>Cripto</span></span></button>
  <button role="tab" aria-selected="false"><span aria-hidden="true">Alfa</span><span>Alfa</span></button>
  <button role="tab" aria-selected="false"><span aria-hidden="true">Bora Bora</span><span>Bora Bora</span></button>
</div></header><form id="composer">Compose</form>
<section id="feed" aria-labelledby="heading"><h2 id="heading">Tu cronología de inicio</h2>
<div><ul><li data-index="0"><div role="article" data-href="/test/status/1">Post</div></li></ul></div></section>
</main><aside><section aria-labelledby="other" id="trends"><h2 id="other">Trends</h2><ul><li>Topic</li></ul></section></aside>`;

test('X ignores hidden sizing labels for selection, disabled tabs and local discovery', async () => {
  const stored = { focusSettings: { version: 2, defaultTimeline: 'tab:cripto', followingAllowed: false,
    lists: [{ id: 'tab:cripto', label: 'Cripto', enabled: true }, { id: 'tab:alfa', label: 'Alfa', enabled: false }] } };
  const h = await setup('https://x.com/home', xLayeredTabs, stored, {
    focusDiscoveredTimelines: [{ id: 'tab:criptocripto', label: 'CriptoCripto', enabled: true }]
  });
  try {
    const tabs = wireTabs(h);
    await h.site('x');
    assert.equal(tabs[2].getAttribute('aria-selected'), 'true');
    for (const i of [0, 1, 3]) assert(tabs[i].hasAttribute('data-focus-x-hidden'));
    tabs[3].click();
    assert.equal(tabs[2].getAttribute('aria-selected'), 'true');
    assert(h.document.documentElement.hasAttribute('data-focus-x-allowed'));
    await h.tick(650);
    assert.deepEqual(h.localStored.focusDiscoveredTimelines.map(t => t.label), ['Cripto', 'Alfa', 'Bora Bora']);
    assert.equal(stored.focusSettings.defaultTimeline, 'tab:cripto');
    assert.deepEqual(h.errors, []);
  } finally { await h.close(); }
});

test('X hides the indexed Home feed until selection succeeds, while preserving composer and trends', async () => {
  const h = await setup('https://x.com/home', xLayeredTabs);
  const visibility = id => {
    // X remounts the timeline on navigation. Recreate it so happy-dom also
    // invalidates its cached :has() match when only the root markers change.
    const node = h.document.getElementById(id);
    const next = node.cloneNode(true);
    node.replaceWith(next);
    return h.window.getComputedStyle(next).visibility;
  };
  try {
    await h.site('x');
    assert.equal(visibility('feed'), 'hidden');
    for (const id of ['composer', 'trends']) assert.notEqual(visibility(id), 'hidden');
    const tabs = wireTabs(h);
    tabs[1].click();
    await h.tick();
    assert.notEqual(visibility('feed'), 'hidden');
    tabs[1].setAttribute('aria-selected', 'false');
    tabs[0].setAttribute('aria-selected', 'true');
    await h.tick();
    assert.equal(visibility('feed'), 'hidden');
    h.window.history.pushState({}, '', '/search?q=example');
    await h.tick(300);
    assert.notEqual(visibility('feed'), 'hidden');
  } finally { await h.close(); }
});

test('X repairs saved sizing-copy IDs without changing the stored preferences', async () => {
  const prefs = { version: 2, defaultTimeline: 'tab:criptocripto', followingAllowed: false, lists: [
    { id: 'tab:criptocripto', label: 'CriptoCripto', enabled: true },
    { id: 'tab:alfaalfa', label: 'AlfaAlfa', enabled: false }
  ] };
  const h = await setup('https://x.com/home', xLayeredTabs, { focusSettings: prefs });
  try {
    const tabs = wireTabs(h);
    await h.site('x');
    assert.equal(tabs[2].getAttribute('aria-selected'), 'true');
    assert(tabs[0].hasAttribute('data-focus-x-hidden'));
    assert(tabs[1].hasAttribute('data-focus-x-hidden'));
    assert(tabs[3].hasAttribute('data-focus-x-hidden'));
    assert(h.document.documentElement.hasAttribute('data-focus-x-allowed'));
    await h.tick(650);
    const settings = await h.F.readSettings();
    assert.equal(settings.defaultTimeline, 'tab:cripto');
    assert.equal(settings.followingAllowed, false);
    assert.deepEqual(Array.from(settings.lists, ({ id, label, enabled }) => [id, label, enabled]), [
      ['tab:cripto', 'Cripto', true], ['tab:alfa', 'Alfa', false], ['tab:bora bora', 'Bora Bora', true]
    ]);
    assert.deepEqual(h.stored.focusSettings, prefs);
    assert.deepEqual(h.errors, []);
  } finally { await h.close(); }
});

test('X refuses to discover unknown recommendation tabs on legacy layouts with unsupported labels', async () => {
  const h = await setup('https://x.com/home', '<main><header data-page-header><div role="tablist"><button role="tab" aria-selected="true">Localized recommendations</button><button role="tab" aria-selected="false">Following</button><button role="tab" aria-selected="false">Research</button><a role="tab" aria-selected="false" href="/i/lists/123">Verified list</a></div></header><section aria-labelledby="title"><h2 id="title">Feed</h2><ul><li data-index="0">Post</li></ul></section></main>', {
    focusSettings: { version: 2, followingAllowed: true, defaultTimeline: 'following', lists: [
      { id: 'tab:localized recommendations', label: 'Localized recommendations', enabled: true }
    ] }
  });
  try {
    const tabs = wireTabs(h);
    await h.site('x');
    assert.equal(tabs[1].getAttribute('aria-selected'), 'true');
    for (const index of [0, 2]) assert(tabs[index].hasAttribute('data-focus-x-hidden'));
    assert(!tabs[3].hasAttribute('data-focus-x-hidden'), 'A verified list URL remains usable');
    tabs[0].click();
    assert.equal(tabs[1].getAttribute('aria-selected'), 'true');
    tabs[1].setAttribute('aria-selected', 'false');
    tabs[0].setAttribute('aria-selected', 'true');
    await h.tick();
    assert(!h.document.documentElement.hasAttribute('data-focus-x-allowed') || tabs[0].getAttribute('aria-selected') === 'false');
    await h.tick(650);
    assert.deepEqual(h.localStored.focusDiscoveredTimelines.map(t => t.id), ['123']);
    assert.deepEqual(h.errors, []);
  } finally { await h.close(); }
});

test('X allows custom labels after native built-ins hydrate and treats verified list URLs as lists', async () => {
  const h = await setup('https://x.com/home', '<main><header data-page-header><div role="tablist"><button role="tab" aria-selected="true">Localized recommendations</button><button role="tab" aria-selected="false">Localized following</button><button role="tab" aria-selected="false">Research</button><a role="tab" aria-selected="false" href="/i/lists/123">Following</a></div></header></main>');
  try {
    const tabs = wireTabs(h);
    await h.site('x');
    assert(!h.document.documentElement.hasAttribute('data-focus-x-allowed'));
    assert(tabs[2].hasAttribute('data-focus-x-hidden'));
    assert(!tabs[3].hasAttribute('data-focus-x-hidden'));
    tabs[0].setAttribute('data-pinned-timeline', 'for-you');
    tabs[1].setAttribute('data-pinned-timeline', 'following');
    await h.tick();
    assert(tabs[0].hasAttribute('data-focus-x-hidden'));
    assert.equal(tabs[1].getAttribute('aria-selected'), 'true');
    assert(!tabs[2].hasAttribute('data-focus-x-hidden'));
    assert(h.document.documentElement.hasAttribute('data-focus-x-allowed'));
    tabs[2].click();
    await h.tick();
    assert.equal(tabs[2].getAttribute('aria-selected'), 'true');
    assert.deepEqual(h.errors, []);
  } finally { await h.close(); }
});
