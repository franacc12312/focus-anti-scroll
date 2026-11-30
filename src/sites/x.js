(() => {
  const F = globalThis.Focus;
  const C = F.x;
  let settings = F.defaults();
  let ready = false;
  let lastClick = 0;
  let lastClickedTab = null;
  let selectionRetry;
  let selectingDefault = false;
  let rendered = '';
  let chooseDefault = true;
  let discoverySignature = '';
  let discoveryTimer;
  const tabKind = tab => {
    const nativeKind = tab.getAttribute('data-pinned-timeline');
    if (nativeKind === 'for-you' || nativeKind === 'following') return nativeKind;
    const name = (tab.textContent || tab.getAttribute('aria-label') || '').trim();
    if (C.forYou.test(name)) return 'for-you';
    if (C.following.test(name)) return 'following';
    const link = tab.matches(C.link) ? tab : tab.querySelector(C.link);
    const id = link && F.listId(new URL(link.href, location.href).href);
    if (id) return id;
    // X can render pinned list tabs as buttons rather than links.
    const matches = settings.lists.filter(list => list.label.normalize('NFC').toLowerCase() === name.normalize('NFC').toLowerCase());
    return matches.length === 1 ? matches[0].id : F.tabId(name);
  };
  const allowed = kind => kind === 'following' ? settings.followingAllowed : settings.lists.some(list => list.id === kind && list.enabled);
  const discover = tabs => {
    const found = tabs.map(tab => ({ id: tabKind(tab), label: tab.textContent.trim().slice(0, 60), enabled: true }))
      .filter(item => item.label && item.id !== 'following' && item.id !== 'for-you').slice(0, F.MAX_LISTS);
    if (!found.length) return;
    const signature = JSON.stringify(found);
    if (signature === discoverySignature) return;
    discoverySignature = signature;
    settings = F.normalizeSettings(settings, found);
    clearTimeout(discoveryTimer);
    discoveryTimer = setTimeout(async () => {
      try {
        const stored = await chrome.storage.local.get(F.DISCOVERY_KEY);
        if (JSON.stringify(stored[F.DISCOVERY_KEY]) !== signature) await chrome.storage.local.set({ [F.DISCOVERY_KEY]: found });
      } catch { /* Discovery remains available in memory if local storage is unavailable. */ }
    }, 600);
  };
  const refresh = F.watch((url, changed) => {
    const home = F.isXHome(url);
    F.attr(document.documentElement, 'data-focus-x-home', home ? '' : null);
    if (changed) {
      F.attr(document.documentElement, 'data-focus-x-allowed', null);
      lastClick = 0;
      chooseDefault = true;
    }
    if (!ready) return;
    const tabs = [...document.querySelectorAll(C.tabs)];
    if (home) discover(tabs);
    const target = F.xRedirect(url, settings);
    F.attr(document.documentElement, 'data-focus-x-list-blocked', target && !home ? '' : null);
    if (target) { location.replace(target); return; }
    for (const tab of tabs) {
      const kind = tabKind(tab);
      F.attr(tab, 'data-focus-x-hidden', home && !allowed(kind) ? '' : null);
    }
    if (home) {
      const selected = tabs.find(tab => tab.getAttribute('aria-selected') === 'true');
      const requestedTab = url.searchParams.get('focusTab');
      const requested = requestedTab && allowed(requestedTab) ? requestedTab : settings.followingAllowed && url.searchParams.get('focus') === 'following' ? 'following' : F.effectiveDefault(settings);
      const selectedKind = selected && tabKind(selected);
      if (chooseDefault && selectedKind === requested) chooseDefault = false;
      const isAllowed = selected && allowed(selectedKind) && !chooseDefault;
      F.attr(document.documentElement, 'data-focus-x-allowed', isAllowed ? '' : null);
      if (!isAllowed) {
        const destination = tabs.find(tab => tabKind(tab) === requested);
        if (destination && (destination !== lastClickedTab || Date.now() - lastClick > 1000)) {
          lastClick = Date.now();
          lastClickedTab = destination;
          selectingDefault = true;
          try { destination.click(); } finally { selectingDefault = false; }
          // A tab can exist before X attaches its handlers. Recheck after hydration.
          clearTimeout(selectionRetry);
          selectionRetry = setTimeout(refresh, 1100);
        }
      }
    }
    const primary = document.querySelector(C.primary);
    // Home already has the native tab bar; add shortcuts only on list detail pages.
    const timeline = /^\/i\/lists\/\d+\/?$/.test(url.pathname);
    const oldNav = document.getElementById('focus-timelines');
    if (!timeline) { oldNav?.remove(); rendered = ''; return; }
    const signature = JSON.stringify(settings);
    if (primary && (!oldNav || rendered !== signature)) {
      oldNav?.remove();
      const nav = document.createElement('nav');
      nav.id = 'focus-timelines';
      nav.setAttribute('aria-label', 'Focus · ' + F.t('allowedTimelines'));
      const items = settings.lists.filter(list => list.enabled).map(list => [list.label, F.isTabId(list.id) ? '/home?focusTab=' + encodeURIComponent(list.id) : '/i/lists/' + list.id]);
      if (settings.followingAllowed) items.unshift([F.t('following'), '/home?focus=following']);
      for (const [label, href] of items) {
        const link = document.createElement('a');
        link.textContent = label;
        link.href = href;
        nav.append(link);
      }
      primary.prepend(nav);
      rendered = signature;
    }
  });
  F.readSettings().then(value => { settings = value; }).catch(() => {
    // Storage can be temporarily unavailable; keep blocking For You.
  }).finally(() => { ready = true; refresh(); });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync' && changes[F.SETTINGS_KEY]) {
      F.readSettings().then(value => { settings = value; chooseDefault = true; lastClick = 0; ready = true; refresh(); }).catch(() => {});
    } else if (area === 'local' && changes[F.DISCOVERY_KEY]) {
      settings = F.normalizeSettings(settings, changes[F.DISCOVERY_KEY].newValue);
      refresh();
    }
  });
  const guardTab = event => {
    if (!F.isXHome(new URL(location.href))) return;
    const tab = event.target.closest?.(C.tab);
    if (tab && tab.closest(C.primary) && !allowed(tabKind(tab))) {
      event.preventDefault();
      event.stopImmediatePropagation();
    } else if (!selectingDefault && event.type === 'click' && tab && tab.closest(C.primary)) {
      // A deliberate allowed selection also recovers a renamed/missing default tab.
      chooseDefault = false;
    }
  };
  document.addEventListener('pointerdown', guardTab, true);
  document.addEventListener('click', guardTab, true);
})();
