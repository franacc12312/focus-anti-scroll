(() => {
  const F = globalThis.Focus;
  const config = F.instagram;
  F.watch(url => {
    const target = F.redirectFor('instagram', url);
    if (target) { location.replace(target); return; }
    F.attr(document.documentElement, 'data-focus-ig-home', F.path(url) === '/' ? '' : null);
    const single = /^\/reel\/[^/]+$/.test(F.path(url));
    F.attr(document.documentElement, 'data-focus-ig-single', single ? '' : null);
    // Only prune positively identified other reel articles. Never hide an unknown viewer.
    document.querySelectorAll(config.singleReel).forEach(article => {
      const links = [...article.querySelectorAll(config.links)];
      const reels = links.map(a => new URL(a.href, url).pathname.replace(/\/$/, '')).filter(path => /^\/reel\/[^/]+$/.test(path));
      F.attr(article, 'data-focus-extra-reel', single && reels.length > 0 && !reels.includes(F.path(url)) ? '' : null);
    });
  });
  document.addEventListener('wheel', event => {
    if (F.path(new URL(location.href)) !== '/' || !event.target.closest?.(config.main)) return;
    if (event.target.closest(config.overlay) || document.activeElement?.matches(config.editable)) return;
    // Preserve horizontal story-tray scrolling and zoom gestures.
    if (!event.ctrlKey && Math.abs(event.deltaY) > Math.abs(event.deltaX)) event.preventDefault();
  }, { capture: true, passive: false });
})();
