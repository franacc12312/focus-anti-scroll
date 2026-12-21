(() => {
  const F = globalThis.Focus;
  F.SETTINGS_KEY = 'focusSettings';
  F.DISCOVERY_KEY = 'focusDiscoveredTimelines';
  F.MAX_LISTS = 30;
  F.tabId = label => 'tab:' + label.trim().normalize('NFC').toLowerCase().slice(0, 60);
  F.isTabId = id => typeof id === 'string' && id.startsWith('tab:') && id.length > 4 && id.length <= 64;
  F.defaults = () => ({ version: 2, followingAllowed: true, defaultTimeline: 'following', lists: [] });
  F.normalizeSettings = (input, discovered = []) => {
    if (!input || typeof input !== 'object') input = F.defaults();
    const seen = new Set();
    const lists = [];
    const saved = Array.isArray(input.lists) ? input.lists : [];
    const current = Array.isArray(discovered) ? discovered : [];
    // Repair sizing-copy IDs only when the live tab discovery identified the
    // old ID unambiguously. An actual tab with that ID takes precedence.
    const currentIds = new Set(current.map(item => item?.id));
    const savedIds = new Set(saved.map(item => item?.id));
    const aliases = new Map();
    for (const item of current) {
      if (!item || typeof item.label !== 'string' || !F.isTabId(item.id) ||
          !F.isTabId(item.legacyId) || currentIds.has(item.legacyId) ||
          item.legacyId !== F.tabId(item.label + item.label)) continue;
      if (aliases.has(item.legacyId) && aliases.get(item.legacyId)?.id !== item.id) {
        aliases.set(item.legacyId, null);
      } else aliases.set(item.legacyId, item);
    }
    for (const item of [...saved, ...current]) {
      if (!item || typeof item !== 'object') continue;
      const alias = aliases.get(item.id);
      // When both IDs were saved, keep the explicitly saved canonical choice.
      if (alias && savedIds.has(alias.id)) continue;
      const id = alias?.id || (F.isTabId(item.id) ? item.id : F.listId(item.id));
      if (!id || seen.has(id) || lists.length >= F.MAX_LISTS) continue;
      seen.add(id);
      lists.push({ id, label: String((alias?.label || item.label) || F.t('listFallback')).trim().slice(0, 60) || F.t('listFallback'), enabled: item.enabled !== false });
    }
    let followingAllowed = input.followingAllowed !== false;
    if (!followingAllowed && !lists.some(list => list.enabled)) followingAllowed = true;
    const available = new Set(lists.filter(list => list.enabled).map(list => list.id));
    if (followingAllowed) available.add('following');
    // Legacy automatic settings had no explicit default. Favor an enabled
    // list already saved by the user; never choose by topic or discovery order.
    const legacyDefault = saved.map(item => aliases.get(item?.id)?.id || (F.isTabId(item?.id) ? item.id : F.listId(item?.id)))
      .find(id => available.has(id));
    const requested = input.version === 1 && input.defaultTimeline === 'auto'
      ? legacyDefault || 'following'
      : aliases.get(input.defaultTimeline)?.id || input.defaultTimeline;
    const defaultTimeline = available.has(requested) ? requested : followingAllowed ? 'following' : lists.find(list => list.enabled).id;
    return { version: 2, followingAllowed, defaultTimeline, lists };
  };
  F.readSettings = async () => {
    const stored = await chrome.storage.sync.get([F.SETTINGS_KEY, F.DISCOVERY_KEY]);
    let local = await chrome.storage.local.get(F.DISCOVERY_KEY);
    // Migrate prototype discovery out of Sync; only explicitly saved preferences sync.
    if (Array.isArray(stored[F.DISCOVERY_KEY])) {
      if (!local[F.DISCOVERY_KEY]) {
        await chrome.storage.local.set({ [F.DISCOVERY_KEY]: stored[F.DISCOVERY_KEY] });
        local = { [F.DISCOVERY_KEY]: stored[F.DISCOVERY_KEY] };
      }
      await chrome.storage.sync.remove(F.DISCOVERY_KEY);
    }
    return F.normalizeSettings(stored[F.SETTINGS_KEY] || F.defaults(), local[F.DISCOVERY_KEY]);
  };
  F.saveSettings = async (input) => {
    const settings = F.normalizeSettings(input);
    // Keep comfortably below storage.sync's per-item quota (8 KiB).
    const bytes = new TextEncoder().encode(JSON.stringify({ [F.SETTINGS_KEY]: settings })).length;
    if (bytes > 7800) throw new Error(F.t('settingsTooLarge'));
    await chrome.storage.sync.set({ [F.SETTINGS_KEY]: settings });
    return settings;
  };
  F.effectiveDefault = settings => settings.defaultTimeline;
  F.landingPath = (settings) => {
    const id = F.effectiveDefault(settings);
    return id === 'following' ? '/home?focus=following' : F.isTabId(id) ? '/home' : '/i/lists/' + id;
  };
  F.xRedirect = (url, settings) => {
    if (F.isXHome(url)) {
      if (settings.followingAllowed && url.searchParams.get('focus') === 'following') return null;
      const requested = url.searchParams.get('focusTab');
      if (F.isTabId(requested) && settings.lists.some(list => list.id === requested && list.enabled)) return null;
      const id = F.effectiveDefault(settings);
      if (id === 'following' || F.isTabId(id)) return null;
      return F.landingPath(settings);
    }
    // Members/subscribers/edit pages are useful management, not timelines.
    const id = F.path(url).match(/^\/i\/lists\/(\d+)$/)?.[1];
    if (id && !settings.lists.some(list => list.id === id && list.enabled)) return F.landingPath(settings);
    return null;
  };
})();
