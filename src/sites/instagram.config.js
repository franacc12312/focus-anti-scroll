(() => {
  const F = globalThis.Focus;
  F.instagram = {
    main: 'main, [role="main"]',
    editable: 'input, textarea, [contenteditable="true"], [role="textbox"]',
    overlay: '[role="dialog"], [aria-modal="true"]',
    singleReel: 'main article, [role="main"] article',
    links: 'a[href]',
    css: [
      ['a[href="/reels/"], a[href="/reels"], a[href^="/reels/?"], a[href^="https://www.instagram.com/reels/"]', 'display: none !important;'],
      ['html[data-focus-ig-home] :is(main, [role="main"]) article, html[data-focus-ig-home] :is(main, [role="main"]) [data-testid="feed-post"]', 'display: none !important;'],
      ['html[data-focus-ig-home] :is(main, [role="main"]) :is([role="dialog"], [aria-modal="true"]) article, html[data-focus-ig-home] :is(main, [role="main"]) article[role="dialog"]', 'display: revert !important;'],
      ['html[data-focus-ig-home] :is(main, [role="main"]):not(:has([role="dialog"]))', 'overflow-y: clip !important; max-height: 100dvh !important;'],
      ['html[data-focus-ig-single] [data-focus-extra-reel]', 'display: none !important;']
    ]
  };
})();
