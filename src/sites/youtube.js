(() => {
  const F = globalThis.Focus;
  const C = F.youtube;
  let lastToggle = 0;
  F.watch(url => {
    const target = F.redirectFor('youtube', url);
    if (target) { location.replace(target); return; }
    F.attr(document.documentElement, 'data-focus-yt-home', F.path(url) === '/' ? '' : null);
    const watch = F.path(url) === '/watch';
    F.attr(document.documentElement, 'data-focus-yt-watch', watch ? '' : null);
    for (const tab of document.querySelectorAll(C.channelTabs)) {
      F.attr(tab, 'data-focus-yt-shorts-tab', tab.textContent.trim().toLowerCase() === 'shorts' ? '' : null);
    }
    // Respect explicit playlists: only disable the unrelated recommendation autoplay.
    if (watch && !url.searchParams.has('list')) {
      const toggle = document.querySelector(C.autoplay);
      if (toggle && Date.now() - lastToggle > 1000) {
        lastToggle = Date.now();
        toggle.click();
      }
      const cancel = document.querySelector(C.cancelNext);
      if (cancel && cancel.getClientRects().length) cancel.click();
    }
  });
})();
