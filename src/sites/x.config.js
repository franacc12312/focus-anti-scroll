(() => {
  const indexedFeed = 'main section[aria-labelledby]:has(li[data-index]):not(aside *)';
  globalThis.Focus.x = {
    tabs: '[data-testid="primaryColumn"] [role="tablist"] [role="tab"], main header[data-page-header] [role="tablist"] [role="tab"]',
    tab: '[role="tab"]',
    primary: '[data-testid="primaryColumn"], main:has(header[data-page-header])',
    link: 'a[href]',
    forYou: /^(for you|para ti|para você|pour vous|für dich|per te|おすすめ)$/i,
    following: /^(following|siguiendo|seguindo|abonnements|folge ich|seguiti|フォロー中)$/i,
    css: [
      ['[data-focus-x-hidden]', 'display: none !important;'],
      ['html[data-focus-x-home] [role="tablist"] > div:has(> [role="tab"][data-focus-x-hidden]):not(:has([role="tab"]:not([data-focus-x-hidden])))', 'display: none !important;'],
      ['html[data-focus-x-home] [role="tab"][data-pinned-timeline="for-you"]', 'display: none !important;'],
      ['html[data-focus-x-home]:not([data-focus-x-allowed]) [data-testid="primaryColumn"] :is(section[role="region"], [data-testid="tweet"])', 'visibility: hidden !important;'],
      ['html[data-focus-x-list-blocked] [data-testid="primaryColumn"] section[role="region"]', 'visibility: hidden !important;'],
      ['html[data-focus-x-home]:not([data-focus-x-allowed]) main [id^="urt:"], html[data-focus-x-list-blocked] main [id^="urt:"]', 'visibility: hidden !important;'],
      [`html[data-focus-x-home]:not([data-focus-x-allowed]) ${indexedFeed}, html[data-focus-x-list-blocked] ${indexedFeed}`, 'visibility: hidden !important;'],
      ['#focus-timelines', 'display: flex; flex-wrap: wrap; gap: 8px; padding: 12px 16px; border-bottom: 1px solid #8884; font: 14px system-ui;'],
      ['#focus-timelines a', 'color: inherit; text-decoration: none; border: 1px solid #8886; border-radius: 999px; padding: 7px 12px;'],
      ['#focus-timelines a:focus-visible', 'outline: 2px solid #1d9bf0; outline-offset: 3px;']
    ]
  };
})();
