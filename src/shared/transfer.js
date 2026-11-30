(() => {
  const F = globalThis.Focus;
  F.exportSettings = settings => JSON.stringify({ format: 'focus-anti-scroll', schemaVersion: 2, settings: F.normalizeSettings(settings) }, null, 2);
  F.importSettings = text => {
    const invalid = () => { throw new Error(F.t('invalidImport')); };
    if (typeof text !== 'string' || text.length > 32768) return invalid();
    let data;
    try { data = JSON.parse(text); } catch { return invalid(); }
    if (data?.format !== 'focus-anti-scroll' || data.schemaVersion !== 2) return invalid();
    const value = data.settings;
    if (!value || value.version !== 2 || typeof value.followingAllowed !== 'boolean' || !Array.isArray(value.lists) || value.lists.length > F.MAX_LISTS) return invalid();
    const seen = new Set();
    for (const list of value.lists) {
      if (!list || typeof list.id !== 'string' || (!F.isTabId(list.id) && F.listId(list.id) !== list.id) ||
          typeof list.label !== 'string' || !list.label.trim() || list.label.length > 60 || typeof list.enabled !== 'boolean' || seen.has(list.id)) return invalid();
      seen.add(list.id);
    }
    if (!value.followingAllowed && !value.lists.some(list => list.enabled)) return invalid();
    if (!(value.defaultTimeline === 'following' && value.followingAllowed) && !value.lists.some(list => list.id === value.defaultTimeline && list.enabled)) return invalid();
    const settings = F.normalizeSettings(value);
    if (new TextEncoder().encode(JSON.stringify({ [F.SETTINGS_KEY]: settings })).length > 7800) return invalid();
    return settings;
  };
  F.diagnostics = settings => ({
    format: 'focus-diagnostics-v1',
    extensionVersion: chrome.runtime.getManifest().version,
    uiLanguage: chrome.i18n.getUILanguage(),
    settingsVersion: settings.version,
    timelineCount: settings.lists.length,
    allowedTimelineCount: settings.lists.filter(list => list.enabled).length,
    followingAllowed: settings.followingAllowed,
    defaultKind: settings.defaultTimeline === 'following' ? 'following' : F.isTabId(settings.defaultTimeline) ? 'discovered-tab' : 'list-id'
  });
})();
