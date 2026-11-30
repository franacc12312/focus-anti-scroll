(() => {
  globalThis.Focus.youtube = {
    autoplay: '.ytp-autonav-toggle-button[aria-checked="true"], button[data-tooltip-target-id="ytp-autonav-toggle-button"][aria-checked="true"]',
    cancelNext: '.ytp-autonav-endscreen-cancel-button',
    channelTabs: 'yt-tab-shape, tp-yt-paper-tab, [role="tab"]',
    css: [
      ['ytd-reel-shelf-renderer, ytd-reel-item-renderer, ytd-shorts, yt-shorts-lockup-view-model, ytm-shorts-lockup-view-model, grid-shelf-view-model:has(a[href^="/shorts/"]), ytd-rich-shelf-renderer[is-shorts]', 'display: none !important;'],
      ['ytd-guide-entry-renderer:has(a[href^="/shorts"]), ytd-mini-guide-entry-renderer:has(a[href^="/shorts"]), ytd-guide-entry-renderer:has(a[title="Shorts"]), ytd-mini-guide-entry-renderer:has(a[title="Shorts"])', 'display: none !important;'],
      ['ytd-rich-item-renderer:has(a[href^="/shorts/"]), ytd-video-renderer:has(a[href^="/shorts/"]), ytd-grid-video-renderer:has(a[href^="/shorts/"]), ytd-compact-video-renderer:has(a[href^="/shorts/"]), yt-lockup-view-model:has(a[href^="/shorts/"])', 'display: none !important;'],
      ['yt-tab-shape:has(a[href$="/shorts"]), tp-yt-paper-tab:has(a[href$="/shorts"]), [role="tab"][aria-label="Shorts"], [data-focus-yt-shorts-tab]', 'display: none !important;'],
      ['html[data-focus-yt-home] ytd-browse[page-subtype="home"] #contents, html[data-focus-yt-home] ytd-browse[page-subtype="home"] #chips-wrapper, html[data-focus-yt-home] ytd-browse[page-subtype="home"] ytd-feed-filter-chip-bar-renderer', 'display: none !important;'],
      ['html[data-focus-yt-watch] #related, html[data-focus-yt-watch] ytd-watch-next-secondary-results-renderer, html[data-focus-yt-watch] .ytp-endscreen-content, html[data-focus-yt-watch] .ytp-ce-element, html[data-focus-yt-watch] .ytp-autonav-endscreen-upnext-container', 'display: none !important;'],
      ['html[data-focus-yt-watch] .ytp-autonav-toggle-button', 'pointer-events: none !important; opacity: 0.35 !important;']
    ]
  };
})();
