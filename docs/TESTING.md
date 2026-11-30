# Testing

`npm run check` builds and validates manifests, locales, syntax, referenced assets, exact permissions and unit/DOM/archive tests. Fixtures exercise redirects and preserved routes, both X layouts and hydration, settings migration, local discovery, backups, privacy-safe diagnostics, options concurrency and deterministic packaging. All fixtures are synthetic and use no network/accounts.

CI runs Node 22/24 on Ubuntu, macOS and Windows. It checks generated files are current and builds the installable ZIP. happy-dom is not Chrome: it cannot prove actual extension injection, browser rendering or compatibility with today's authenticated site DOM.

## Manual acceptance required for stable release

Load the packaged folder in Chrome and record date, Chrome version, locale, extension version, result and limitations in VALIDATION.md. Do not record credentials or personal content.

| Site | Check |
| --- | --- |
| Instagram | Home stories visible/usable; feed articles absent; vertical feed scrolling prevented; Reels feed redirects; DMs, Explore, profile, single post and shared single reel remain usable |
| X | Fresh default Following; discovered tabs appear; chosen default survives reload; For You and disabled tabs blocked; switching accounts documented; DMs, notifications, profile, search, composer and trends intact |
| YouTube | Empty recommendations home; Shorts absent from nav/shelves/search/channel/subscriptions; Shorts URL redirects; watch video, comments and playlists work; related/end suggestions absent; autoplay control checked |
| All | SPA navigation, back/forward, late DOM replacement, early injection, no extension-attributable console errors |
| Options | English/Spanish; keyboard navigation; narrow window; save/export/import; invalid import; diagnostics contains no private identifiers |

Some tests (opening a story, reading a DM, playing a video) can affect the site's normal view/read history. Use a consenting test account and synthetic/test content where practical. No automated messages, follows, likes or posts are necessary.
