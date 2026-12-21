(() => {
  const F = globalThis.Focus;
  F.watch = (apply) => {
    let previous = '';
    let queued = false;
    let stopped = false;
    const run = () => {
      queued = false;
      if (stopped) return;
      const url = new URL(location.href);
      const changed = url.href !== previous;
      previous = url.href;
      apply(url, changed);
    };
    const schedule = () => {
      if (!queued && !stopped) {
        queued = true;
        queueMicrotask(run);
      }
    };
    const observer = new MutationObserver(records => {
      // Ignore our own markers to avoid self-triggered observer loops.
      if (records.some(record => record.type !== 'attributes' || !record.attributeName?.startsWith('data-focus-'))) schedule();
    });
    const observe = () => observer.observe(document, {
      subtree: true, childList: true, characterData: true, attributes: true,
      attributeFilter: ['href', 'role', 'aria-selected', 'aria-checked', 'aria-label', 'aria-hidden', 'data-testid', 'data-pinned-timeline', 'data-page-header', 'page-subtype', 'hidden']
    });
    observe();
    // History patching in an isolated content-script world misses page pushState.
    // DOM mutations + Navigation API + a URL-only poll cover both worlds.
    let timer = setInterval(() => { if (location.href !== previous) schedule(); }, 250);
    const events = ['popstate', 'hashchange', 'yt-navigate-start', 'yt-navigate-finish', 'yt-page-data-updated'];
    events.forEach(event => window.addEventListener(event, schedule));
    window.navigation?.addEventListener('navigatesuccess', schedule);
    document.addEventListener('visibilitychange', schedule);
    window.addEventListener('pagehide', () => {
      stopped = true;
      observer.disconnect();
      clearInterval(timer);
    });
    window.addEventListener('pageshow', event => {
      if (event.persisted && stopped) {
        stopped = false;
        observe();
        timer = setInterval(() => { if (location.href !== previous) schedule(); }, 250);
        schedule();
      }
    });
    run();
    return schedule;
  };
})();
