# Validation status

Status for **0.1.0 public preview**, 2026-11-30.

| Gate | Status | Evidence / boundary |
| --- | --- | --- |
| MV3, permissions, resources, syntax | Automated | `npm run check`; exact desktop-origin allowlist |
| Unit/DOM regressions | Passed, 32 tests | `npm run package`; synthetic fixtures, no credentials/network |
| Local discovery, migration, import/export and redacted diagnostics | Automated | Community/privacy/options tests |
| Reproducible archive and included resources | Automated | Two builds compared; ZIP resource and privacy-path assertions |
| Cross-platform CI | Passed, all 6 jobs | [Verified run](https://github.com/franacc12312/focus-anti-scroll/actions/runs/46501693784): Node 22/24 on Linux, Windows and macOS |
| Cross-platform archive equality | Passed | All 6 downloaded CI ZIPs match the local ZIP byte for byte; SHA-256 below |
| Public preview download | Passed | [Release v0.1.0](https://github.com/franacc12312/focus-anti-scroll/releases/tag/v0.1.0), published by [workflow](https://github.com/franacc12312/focus-anti-scroll/actions/runs/46501952752); downloaded ZIP matches local ZIP and published checksum |
| Unpacked installation in target user's Chrome | Pending | Installation screen could not be automated under the browser tool's URL policy |
| Instagram logged-in acceptance | Pending | Authentication was confirmed; pre-install article structure inspected, no blocking success claimed |
| X logged-in acceptance | Pending | Classic button-tab structure inspected before installation; new layout covered by fixtures/reference review |
| YouTube logged-in acceptance | Pending | Relevant Shorts/shelf markup inspected before installation, no blocking success claimed |
| Options rendering and save/diagnostics in Chrome | Passed with synthetic data | Local browser preview; selected a detected default, saved, generated a redacted report; [screenshot](docs/assets/options-preview.png). This does not test extension injection |
| Options complete keyboard/narrow-window/import acceptance | Pending | See the manual matrix |
| Chrome Web Store | Not submitted | Public source/release is separate from store approval |

Reference review included Control Panel for Twitter commit `102076a04b75630aedfa694653e25e394cb5e688`. Its DOM patterns informed independent compatibility work, without copying or executing upstream code.

The public preview can be installed and evaluated by contributors. It must not be described as fully verified on live sites until the manual matrix in docs/TESTING.md is completed. Do not commit personal account identifiers, browsing content, local paths or credentials as evidence.

Verified source: `9facc7a04ffd3eee7ddb35c914fcdf9117bf94af` (tag `v0.1.0`). ZIP SHA-256: `9a15bcc38d5f138188a456d14aa60bb53b73e8301d3506da01bd4a15fa0d737d`.


## X interface compatibility update (2026-12-21)

The following checks were completed against the logged-in sites on desktop Chrome with the corrected unpacked extension. The checks cover the X sizing-label and indexed-feed fix. The later language-independent fallback and migration changes were tested with synthetic fixtures; they have not yet been retested in the installed extension.

| Gate | Result | Evidence / boundary |
| --- | --- | --- |
| X Home | Passed | Built-in recommendation tab and disabled Following hidden; configured default selected automatically on reload and return from profile/search |
| X allowed timelines | Passed | Two named tabs selected and their posts displayed; feed hidden while returning to Home until an allowed tab was selected |
| X utilities | Passed | Profile, search results, post composer, chat list and trends visible; no posts or messages sent |
| Instagram Home | Passed | Four home articles and Reels navigation link hidden; messages link available |
| YouTube Home and subscriptions | Passed | Home recommendations and Shorts hidden; subscription videos displayed |
| Options and stored preferences | Synthetic only | Duplicate-label migration and canonical labels checked locally; extension management/options and actual storage were inaccessible to browser automation |
| Latest source validation | Passed locally | 38 automated tests, manifest/permissions/local-only checks, deterministic package and checksum |
| Latest GitHub CI | Pending | Previous public preview CI evidence above is historical; the new commit needs its own CI run |

Chrome version was not retrieved. This is partial live acceptance, with additional manual scenarios still pending in [docs/TESTING.md](docs/TESTING.md). No private account identifiers or browsing content are included.
