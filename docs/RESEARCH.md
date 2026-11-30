# Research and open-source readiness

Research date: **2026-11-30**. Adoption numbers are dated observations, not guarantees of quality or directly comparable metrics. Official stores and project/publisher pages are the primary sources. No third-party source code was copied.

## Existing solutions

| Project | Evidence of use | Approach | Lesson for Focus |
| --- | --- | --- | --- |
| [Unhook](https://unhook.app/) | Publisher reports 1,000,000+ active users and 5,000+ reviews | Removes YouTube distraction surfaces | Clearly explain which useful surfaces remain; don't hide playback or explicit playlists |
| [News Feed Eradicator](https://chromewebstore.google.com/detail/news-feed-eradicator/fjcldmjmjhkklehbacihaiopjklihlgg) | Chrome Store: 200,000 users, 4.5/5, about 2.4k ratings | Replaces social feeds while preserving other functions | Feed-level removal is an established need; preserve utility routes |
| [Control Panel for Twitter](https://github.com/insin/control-panel-for-twitter) | GitHub shows about 2.7k stars; this measures interest, not installs | Broad X timeline/UI controls | Expect replaced navigation nodes and distinct classic/new X frontends |
| [LeechBlock NG](https://addons.mozilla.org/en-US/firefox/addon/leechblock-ng/) | Firefox: 113,711 users, 4.8/5, 2,075 reviews | Site/time-based blocking and exceptions | A different category: useful for schedules, but broader permissions and whole-site control aren't necessary here |
| [ShortStop](https://github.com/YameenMunir/ShortStop) | Public MIT repository; no demonstrated adoption comparable to the above | Multi-site short-video and endless-feed blocking | A close functional comparison, not evidence that every advertised browser/site is verified |

The [News Feed Eradicator repository](https://github.com/jordwest/news-feed-eradicator) separates site lists into another project and includes contribution/release documentation. [LeechBlock's repository](https://github.com/proginosko/LeechBlockNG) includes locales and diagnostics. These reinforce maintainability, translations and useful bug reports as product features. Their licenses differ (AGPL-3.0 and MPL-2.0); availability on GitHub is not permission to relicense copied code.

## Positioning decision

Focus is an opinionated desktop extension: **keep stories, messages, search and explicitly selected timelines; remove feed distractions continuously**. It is not a universal parental-control tool, scheduled blocker, API client, anti-tampering mechanism or mobile wrapper. Mature alternatives already serve many of those use cases. Adding more sites before validating the initial three would increase maintenance without proving quality.

## Code audit → implemented work

| Finding in the personal prototype | Implementation for public use | Evidence |
| --- | --- | --- |
| Crypto was a universal startup preference | Fresh installs use Following; explicit defaults are configurable; saved v1 Crypto preference migrates | Settings/site tests |
| Discovered private tab names automatically entered Sync | Discovery now stays local; only explicit saved preferences sync; legacy discovery migrates | Privacy/migration tests |
| Spanish-only UI and local file instructions | Chrome i18n catalogs for English/Spanish; portable installation docs | Locale checks and options tests |
| No portable backup or support report | Validated versioned JSON import/export; staged import; anonymous diagnostics | Transfer/privacy tests |
| Concurrent options edits could overwrite saved settings | Detect external writes and require reload; lock fields during save | Concurrency tests |
| Host patterns included unnecessary subdomains | Eight explicit desktop origins; no Music/Studio/mobile matching | Manifest allowlist check |
| ZIP command assumed a Unix host and hardcoded a version | Node-based packaging, manifest version, fixed timestamps, allowlist and SHA-256 | Reproducibility/archive tests |
| No legal/community/distribution foundation | MIT license, contributing/security docs, templates, CI matrix, release workflow, changelog | Repository files and CI |
| Synthetic tests were easy to confuse with site acceptance | Public-preview labeling and an explicit validation matrix | VALIDATION.md |

## Architecture and scope decisions

Selectors remain local, versioned and reviewable. There are no remotely downloaded filter updates, injected network patches or undocumented account APIs. New languages use catalogs; new site adapters require permission changes, fixtures and manual acceptance. Firefox/Safari/mobile remain unclaimed until separately implemented and verified.

Chrome's [content-script documentation](https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts) supports early declarative CSS and isolated scripts. The [i18n API](https://developer.chrome.com/docs/extensions/reference/api/i18n) provides locale catalogs without extra permissions. [Storage documentation](https://developer.chrome.com/docs/extensions/reference/api/storage) distinguishes local and browser-managed sync storage and its quotas.

## Publication decision

Publish source under MIT and release **0.1.0 as a preview**, with CI-generated installable artifacts. Open sourcing and declaring live production acceptance are separate gates. The original full logged-in validation remains incomplete; this is clearly disclosed rather than silently inferred from fixtures. No Web Store submission is part of this release.

Before a stable/store release: finish the real-site matrix, capture sanitized product screenshots, verify the store listing and permission disclosures, and publish a stable policy URL. [GitHub's licensing guidance](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository) explains why a public repository also needs an explicit license.
