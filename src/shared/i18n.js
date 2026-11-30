(() => {
  const F = globalThis.Focus = globalThis.Focus || {};
  F.t = (key, substitutions) => chrome.i18n.getMessage(key, substitutions) || key;
  F.translate = (root = document) => {
    document.documentElement.lang = chrome.i18n.getUILanguage();
    for (const node of root.querySelectorAll('[data-i18n]')) node.textContent = F.t(node.dataset.i18n);
    for (const node of root.querySelectorAll('[data-i18n-placeholder]')) node.setAttribute('placeholder', F.t(node.dataset.i18nPlaceholder));
    for (const node of root.querySelectorAll('[data-i18n-label]')) node.setAttribute('aria-label', F.t(node.dataset.i18nLabel));
  };
})();
