(() => {
  const F = globalThis.Focus = globalThis.Focus || {};
  F.path = (url) => url.pathname.replace(/\/+$/, '') || '/';
  F.isXHome = (url) => ['/', '/home'].includes(F.path(url));
  F.listId = (input) => {
    if (typeof input !== 'string') return null;
    const value = input.trim();
    if (/^\d{1,25}$/.test(value)) return value;
    try {
      const url = new URL(value);
      if (url.protocol !== 'https:' || !/^(www\.)?(x|twitter)\.com$/.test(url.hostname) || url.username || url.password || url.port) return null;
      return url.pathname.match(/^\/i\/lists\/(\d{1,25})\/?$/)?.[1] || null;
    } catch { return null; }
  };
  F.redirectFor = (site, url) => {
    const path = F.path(url);
    if (site === 'instagram' && /^\/reels(?:\/|$)/.test(path)) return '/';
    if (site === 'youtube') {
      const match = path.match(/^\/shorts\/([\w-]+)$/);
      if (match) {
        const query = new URLSearchParams({ v: match[1] });
        for (const key of ['t', 'start', 'list', 'index']) {
          if (url.searchParams.has(key)) query.set(key, url.searchParams.get(key));
        }
        return '/watch?' + query;
      }
      if (path === '/shorts') return '/';
    }
    return null;
  };
  F.attr = (node, name, value) => {
    if (!node) return;
    if (value === null || value === false) {
      if (node.hasAttribute(name)) node.removeAttribute(name);
    } else if (node.getAttribute(name) !== String(value)) node.setAttribute(name, String(value));
  };
})();
