import { Window } from 'happy-dom';
import { readFile } from 'node:fs/promises';
export async function setup(url, html = '', stored = {}, localStored = {}, locale = 'es') {
  // Only trusted repository scripts and hard-coded fixtures are evaluated here.
  const window = new Window({ url, settings: { enableJavaScriptEvaluation: true, suppressInsecureJavaScriptEnvironmentWarning: true, disableCSSFileLoading: true, disableJavaScriptFileLoading: true } });
  const errors = [];
  window.addEventListener('error', event => errors.push(event.error));
  const listeners = [];
  const area = (data, name) => ({
    get: async keys => structuredClone(Object.fromEntries((Array.isArray(keys) ? keys : [keys]).map(key => [key, data[key]]))),
    set: async values => {
      const changes = Object.fromEntries(Object.entries(values).map(([key, newValue]) => [key, { oldValue: data[key], newValue: structuredClone(newValue) }]));
      Object.assign(data, structuredClone(values));
      listeners.forEach(listener => listener(changes, name));
    },
    remove: async key => {
      const oldValue = data[key];
      delete data[key];
      listeners.forEach(listener => listener({ [key]: { oldValue } }, name));
    }
  });
  const messages = JSON.parse(await readFile(new URL(`../_locales/${locale}/messages.json`, import.meta.url), 'utf8'));
  window.chrome = {
    storage: { sync: area(stored, 'sync'), local: area(localStored, 'local'), onChanged: { addListener: listener => listeners.push(listener) } },
    runtime: { getManifest: () => ({ version: '0.1.0' }), openOptionsPage: async () => {} },
    i18n: {
      getUILanguage: () => locale,
      getMessage: (key, substitutions = []) => {
        const values = Array.isArray(substitutions) ? substitutions : [substitutions];
        return (messages[key]?.message || '').replace(/\$(\d)/g, (_, index) => values[Number(index) - 1] || '');
      }
    }
  };
  window.document.body.innerHTML = html;
  const load = async path => window.eval(await readFile(new URL('../src/' + path, import.meta.url), 'utf8'));
  await load('shared/core.js');
  await load('shared/i18n.js');
  await load('shared/settings.js');
  await load('shared/transfer.js');
  const tick = async (ms = 10) => new Promise(resolve => setTimeout(resolve, ms));
  const site = async name => {
    await load('shared/router.js');
    await load(`sites/${name}.config.js`);
    const style = window.document.createElement('style');
    style.textContent = window.Focus[name].css.map(([s, d]) => `${s}{${d}}`).join('\n');
    window.document.head.append(style);
    await load(`sites/${name}.js`);
    await tick();
  };
  return { window, document: window.document, F: window.Focus, load, site, tick, stored, localStored, errors, close: () => window.happyDOM.close() };
}
