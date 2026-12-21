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
  // X renders an aria-hidden sizing copy beside the actual label. innerText
  // also includes that copy when Focus has already hidden the whole button.
  const labelText = node => {
    if (node.nodeType === Node.TEXT_NODE) return node.nodeValue;
    if (node.nodeType !== Node.ELEMENT_NODE || node.matches('[aria-hidden="true"], [hidden], svg')) return '';
    return Array.from(node.childNodes, labelText).join('');
  };
  const tabName = tab => labelText(tab).trim() || tab.getAttribute('aria-label')?.trim() || '';
  const classifyTabs = () => {
    const groups = new Map();
    for (const tab of document.querySelectorAll(C.tabs)) {
      const group = tab.closest('[role="tablist"]');
      const native = tab.getAttribute('data-pinned-timeline');
      const link = tab.matches(C.link) ? tab : tab.querySelector(C.link);
      const kind = native === 'for-you' || native === 'following' ? native : link && F.listId(link.href);
      const entry = { tab, name: tabName(tab), kind: kind || null };
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group).push(entry);
    }
    for (const entries of groups.values()) {
      // Recognize legacy text labels only when they are unique in the tab bar.
      for (const [kind, pattern] of [['for-you', C.forYou], ['following', C.following]]) {
        if (entries.some(entry => entry.kind === kind)) continue;
        const matches = entries.filter(entry => !entry.kind && pattern.test(entry.name));
        if (matches.length === 1) matches[0].kind = kind;
      }
      // A button without a native identity or list URL could be an untranslated
      // recommendation tab. Only discover name-based lists after both built-in
      // tabs are positively identified in the same navigation bar.
      const complete = ['for-you', 'following'].every(kind => entries.filter(entry => entry.kind === kind).length === 1);
      if (!complete) continue;
      for (const entry of entries) {
        if (entry.kind || !entry.name) continue;
        const matches = settings.lists.filter(list => list.label.normalize('NFC').toLowerCase() === entry.name.normalize('NFC').toLowerCase());
        entry.kind = matches.length === 1 ? matches[0].id : F.tabId(entry.name);
      }
    }
    return [...groups.values()].flat();
  };
  const allowed = kind => kind === 'following' ? settings.followingAllowed : kind !== null && kind !== 'for-you' && settings.lists.some(list => list.id === kind && list.enabled);
  const discover = tabs => {
    const found = tabs.map(({ tab, kind, name }) => {
      const item = { id: kind, label: name.slice(0, 60), enabled: true };
      const legacyName = tab.textContent.trim();
      // Keep evidence of the old sizing-copy ID in local discovery so saved
      // preferences can be read correctly without rewriting Sync automatically.
      if (F.isTabId(kind) && legacyName === name + name && F.tabId(legacyName) !== kind) {
        item.legacyId = F.tabId(legacyName);
      }
      return item;
    }).filter(item => item.id && item.label && item.id !== 'following' && item.id !== 'for-you').slice(0, F.MAX_LISTS);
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
    const tabs = classifyTabs();
    if (home) discover(tabs);
    const target = F.xRedirect(url, settings);
    F.attr(document.documentElement, 'data-focus-x-list-blocked', target && !home ? '' : null);
    if (target) { location.replace(target); return; }
    for (const { tab, kind } of tabs) {
      F.attr(tab, 'data-focus-x-hidden', home && !allowed(kind) ? '' : null);
    }
    if (home) {
      const selectedKind = tabs.find(({ tab }) => tab.getAttribute('aria-selected') === 'true')?.kind;
      const requestedTab = url.searchParams.get('focusTab');
      const requested = requestedTab && allowed(requestedTab) ? requestedTab : settings.followingAllowed && url.searchParams.get('focus') === 'following' ? 'following' : F.effectiveDefault(settings);
      if (chooseDefault && selectedKind === requested) chooseDefault = false;
      const isAllowed = allowed(selectedKind) && !chooseDefault;
      F.attr(document.documentElement, 'data-focus-x-allowed', isAllowed ? '' : null);
      if (!isAllowed) {
        const destination = tabs.find(({ kind }) => kind === requested)?.tab;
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
    const entry = tab && classifyTabs().find(item => item.tab === tab);
    if (entry && !allowed(entry.kind)) {
      event.preventDefault();
      event.stopImmediatePropagation();
    } else if (!selectingDefault && event.type === 'click' && entry) {
      // A deliberate allowed selection also recovers a renamed/missing default tab.
      chooseDefault = false;
    }
  };
  document.addEventListener('pointerdown', guardTab, true);
  document.addEventListener('click', guardTab, true);
})();
