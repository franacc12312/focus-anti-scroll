# Focus — Anti-scroll

Keep the useful parts of Instagram, X and YouTube. Remove the feeds that pull you away.

[Español](docs/README.es.md) · [Download preview](https://github.com/franacc12312/focus-anti-scroll/releases) · [Report a broken site](https://github.com/franacc12312/focus-anti-scroll/issues/new/choose) · [Research](docs/RESEARCH.md)

**Public preview, not a stable release.** Automated fixtures pass; full logged-in acceptance on the live sites remains pending. Site experiments can change selectors. See [validation status](VALIDATION.md) before installing.

## What it does

| Site | Removes | Keeps |
| --- | --- | --- |
| Instagram | Home posts and the Reels feed | Stories, messages, Explore, profiles, search and individual posts/reels |
| X / Twitter | For You and timelines you disallow | Following, chosen lists/tabs, messages, search, trends and posting |
| YouTube | Home recommendations, Shorts, watch-page suggestions | Search, subscriptions, playlists, history, channels, comments and playback |

Always on. No pause button, account, analytics, server, remote code, or extension-initiated network calls. The extension only requests `storage` and access to the supported desktop site origins. It does not request tabs, history, cookies or access to every website. Blocking is a personal browsing aid; users can still disable/uninstall the extension in their browser.

## Install without building

1. Download the latest versioned `focus-*.zip` from [Releases](https://github.com/franacc12312/focus-anti-scroll/releases) and extract it to a permanent folder.
2. Open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked**, and select the extracted folder containing `manifest.json`.
3. Reload already-open site tabs. Open the Focus toolbar popup → **Configure X timelines**.
4. Visit X Home. Its top tabs appear automatically in options. **Following is the initial destination**; choose any detected tab or add a list URL/ID, then save.

No Node installation is needed to use a release. Chrome does not automatically update unpacked extensions. Use only releases from this repository; there is no official Web Store listing yet.

### Update an existing installation

1. Download the latest ZIP and its SHA-256 checksum from [Releases](https://github.com/franacc12312/focus-anti-scroll/releases).
2. Extract the ZIP over the existing extension folder, keeping the same directory that contains `manifest.json`.
3. In `chrome://extensions`, use the reload button on the existing Focus installation, then reload open site tabs. Do not uninstall or load a second copy if you want to keep your existing preferences.

### Compatibility

- Desktop Chrome 120+ is the target (Manifest V3 and CSS `:has`).
- Edge/Brave may load the same Chromium package, but are not live-certified here.
- Firefox, Safari, mobile and embedded/subdomain apps such as YouTube Music/Studio are not supported by this release.
- Options and popup support English and Spanish using the browser UI language. Native X timeline identifiers are preferred; legacy labels are matched for several languages, with automated coverage in English/Spanish. Unknown site layouts are not claimed as supported.

## X preferences and privacy

Tab names are read from the visible home navigation, not an account API. Discovered names stay in `chrome.storage.local`; only preferences explicitly saved by you go to `chrome.storage.sync`. Those saved settings include list names/IDs and may be synchronized by Chrome through your Google account. Focus has no server that receives them. See [PRIVACY.md](PRIVACY.md).

- Allowed detected tabs work even when X exposes no numeric list ID. Name changes create a new detected tab.
- At least one timeline must remain allowed. For You is always blocked.
- Saved list-ID defaults redirect to `/i/lists/ID`. Button-only tabs are selected on `/home`.
- Export/import is local JSON. Import previews changes; **Save** applies them. Backups contain list names/IDs and should be kept private.
- Anonymous diagnostics contain version, language and counts only, and are never sent automatically.
- Existing explicit defaults are preserved. Legacy automatic defaults resolve to the first enabled list already saved by the user, or Following when no saved list is available. New installations have no topic-specific preference.
- On updated X layouts, the native identifiers distinguish For You and Following regardless of the interface language. On older layouts, unidentified button-only tabs stay blocked until both built-in tabs can be recognized. Lists with valid numeric IDs remain supported.

## Known limits

- CSS is injected at `document_start`. Initial route markers, DOM observation and navigation events reduce flashes; URL-only SPA changes have a 250 ms polling fallback.
- Instagram's single-reel swipe suppression is best effort and only hides positively identified other reels. Story viewing can register a view on Instagram, just as normal use does.
- YouTube autoplay is turned off only when the accessible control is present. Explicit playlist progression is preserved. CSS hiding does not guarantee the host site stops fetching content.
- A missing default X tab can be recovered by clicking another allowed native tab or changing the default in options. Other routes remain available.
- Discovered tabs are device/browser-profile scoped, not X-account scoped. When switching X accounts, review permissions/defaults and use **Forget detected tabs** if needed. Saved settings are retained.

## Build and test

Node **22+**, npm. No runtime dependencies are shipped.

```sh
npm ci --ignore-scripts
npm run check
npm run package
```

`check` builds CSS/icons, validates permissions/resources/locales/versions and executes tests. `package` produces `dist/focus/`, a versioned ZIP and a SHA-256 checksum. The ZIP uses sorted paths and fixed timestamps; repeat builds of the same source/dependencies are identical. CI runs Node 22/24 on Linux, Windows and macOS and uploads the package.

Selectors live in `src/sites/*.config.js`; generated CSS is committed for direct unpacked installation. Rebuild after changes. See [CONTRIBUTING.md](CONTRIBUTING.md), [architecture](docs/ARCHITECTURE.md), [testing](docs/TESTING.md), [release process](docs/RELEASING.md), and [security](SECURITY.md).

Run `npm run preview` to inspect options at `http://127.0.0.1:8765` with synthetic tabs and temporary in-memory settings. It does not install the extension or access real sites. [Options screenshot](docs/assets/options-preview.png).

## Why another extension?

Established tools already solve many distraction problems. Focus deliberately combines preservation of stories/messages/search with always-on feed removal and explicitly chosen X timelines. It does not aim to replace scheduled site blockers, add every social network, or offer a large library of cosmetic toggles. The [comparison and implementation decisions](docs/RESEARCH.md) explain the tradeoffs.

## License

[MIT](LICENSE). Independently implemented; no upstream extension code is bundled. Development-only dependencies and references are listed in [THIRD_PARTY.md](THIRD_PARTY.md). Not affiliated with Instagram/Meta, X/Twitter, YouTube/Google or the compared projects.
