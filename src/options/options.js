(() => {
  const F = globalThis.Focus;
  F.translate();
  const $ = id => document.getElementById(id);
  let settings;
  let saving = false;
  let stale = false;
  let dirty = false;
  const message = (text, error = false) => {
    $('status').textContent = text;
    $('status').toggleAttribute('data-error', error);
  };
  const available = () => settings.followingAllowed || settings.lists.some(list => list.enabled);
  const renderDefaults = () => {
    const choices = settings.lists.filter(list => list.enabled).map(list => [list.id, list.label]);
    if (settings.followingAllowed) choices.unshift(['following', F.t('following')]);
    if (!choices.some(([id]) => id === settings.defaultTimeline)) settings.defaultTimeline = choices[0]?.[0];
    $('default').replaceChildren(...choices.map(([id, label]) => {
      const option = document.createElement('option');
      option.value = id;
      option.textContent = label;
      return option;
    }));
    $('default').value = settings.defaultTimeline;
    $('setup-note').hidden = settings.lists.length > 0;
  };
  const render = () => {
    $('following').checked = settings.followingAllowed;
    $('lists').replaceChildren(...settings.lists.map(list => {
      const row = document.createElement('div');
      row.className = 'list-row';
      const label = document.createElement('label');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = list.enabled;
      checkbox.addEventListener('change', () => {
        list.enabled = checkbox.checked;
        if (!available()) {
          list.enabled = true;
          checkbox.checked = true;
          message(F.t('lastTimeline'), true);
          return;
        }
        renderDefaults();
        message(F.t('unsaved'));
      });
      label.append(checkbox, document.createTextNode(list.label));
      const id = document.createElement('small');
      id.textContent = F.isTabId(list.id) ? F.t('detected') : 'x.com/i/lists/' + list.id;
      label.append(id);
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'secondary';
      remove.textContent = F.t('remove');
      remove.hidden = F.isTabId(list.id);
      remove.setAttribute('aria-label', F.t('removeList', list.label));
      remove.addEventListener('click', () => {
        if (!settings.followingAllowed && !settings.lists.some(other => other.id !== list.id && other.enabled)) {
          message(F.t('removeLast'), true);
          return;
        }
        settings.lists = settings.lists.filter(other => other.id !== list.id);
        dirty = true;
        render();
        message(F.t('unsaved'));
      });
      row.append(label, remove);
      return row;
    }));
    renderDefaults();
  };
  $('following').addEventListener('change', () => {
    settings.followingAllowed = $('following').checked;
    if (!available()) {
      settings.followingAllowed = true;
      $('following').checked = true;
      message(F.t('allowAnother'), true);
      return;
    }
    renderDefaults();
    message(F.t('unsaved'));
  });
  $('default').addEventListener('change', () => {
    settings.defaultTimeline = $('default').value;
    message(F.t('unsaved'));
  });
  $('add-list').addEventListener('click', () => {
    const id = F.listId($('new-list').value);
    const label = $('new-label').value.trim();
    if (!id) { message(F.t('invalidUrl'), true); $('new-list').focus(); return; }
    if (!label) { message(F.t('nameRequired'), true); $('new-label').focus(); return; }
    if (settings.lists.some(list => list.id === id)) { message(F.t('duplicateList'), true); return; }
    if (settings.lists.length >= F.MAX_LISTS) { message(F.t('listLimit'), true); return; }
    settings.lists.push({ id, label, enabled: true });
    dirty = true;
    $('new-list').value = '';
    $('new-label').value = '';
    render();
    message(F.t('listAdded'));
    $('new-label').focus();
  });
  $('settings-form').addEventListener('submit', async event => {
    event.preventDefault();
    if (saving || stale) return;
    if ($('new-list').value.trim() || $('new-label').value.trim()) {
      message(F.t('pendingList'), true);
      return;
    }
    saving = true;
    $('settings-fields').disabled = true;
    try {
      settings = await F.saveSettings(settings);
      dirty = false;
      render();
      message(F.t('saved'));
    } catch (error) {
      message(F.t('saveFailed', error.message), true);
    } finally { saving = false; $('settings-fields').disabled = false; }
  });
  F.readSettings().then(value => {
    settings = value;
    render();
    $('settings-fields').disabled = false;
    for (const id of ['export', 'import', 'diagnostics', 'forget']) $(id).disabled = false;
  }).catch(() => {
    $('load-error').hidden = false;
    $('load-error').textContent = F.t('loadFailed');
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync' && changes[F.SETTINGS_KEY] && !saving && settings) {
      // Chrome may deliver our own change event after the save promise resolves.
      if (JSON.stringify(F.normalizeSettings(changes[F.SETTINGS_KEY].newValue)) === JSON.stringify(settings)) return;
      stale = true;
      $('save').disabled = true;
      message(F.t('concurrentChange'), true);
    }
    if (area === 'local' && changes[F.DISCOVERY_KEY] && settings) {
      settings = F.normalizeSettings(settings, changes[F.DISCOVERY_KEY].newValue);
      render();
      message(F.t('discovered'));
    }
  });
  $('settings-form').addEventListener('change', () => { dirty = true; });
  $('settings-form').addEventListener('input', () => { dirty = true; });
  const supportMessage = text => { $('support-status').textContent = text; };
  const supportError = error => supportMessage(F.t('operationFailed', error.message));
  $('export').addEventListener('click', async () => {
    try {
      const stored = await chrome.storage.sync.get(F.SETTINGS_KEY);
      const text = F.exportSettings(stored[F.SETTINGS_KEY] || F.defaults());
      const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'focus-settings.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      supportMessage(F.t('exported'));
    } catch (error) { supportError(error); }
  });
  $('import').addEventListener('click', () => $('import-file').click());
  $('import-file').addEventListener('change', async () => {
    const file = $('import-file').files[0];
    if (!file) return;
    try {
      if (saving || stale) throw new Error(F.t('concurrentChange'));
      if (file.size > 32768) throw new Error(F.t('invalidImport'));
      const imported = F.importSettings(await file.text());
      if (saving || stale) throw new Error(F.t('concurrentChange'));
      settings = imported;
      dirty = true;
      render();
      supportMessage(F.t('imported'));
      $('save').focus();
    } catch (error) { supportError(error); }
    finally { $('import-file').value = ''; }
  });
  $('diagnostics').addEventListener('click', () => {
    $('diagnostics-output').hidden = false;
    $('diagnostics-output').value = JSON.stringify(F.diagnostics(settings), null, 2);
    $('diagnostics-output').focus();
    $('diagnostics-output').select();
  });
  $('forget').addEventListener('click', async () => {
    if (dirty || saving || stale) { supportMessage(F.t('unsaved')); return; }
    try {
      await chrome.storage.local.remove(F.DISCOVERY_KEY);
      settings = await F.readSettings();
      render();
      supportMessage(F.t('forgotten'));
    } catch (error) { supportError(error); }
  });
})();
