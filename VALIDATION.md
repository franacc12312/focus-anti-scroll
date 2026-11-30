# Validation status

Status for **0.1.0 public preview**, 2026-11-30.

| Gate | Status | Evidence / boundary |
| --- | --- | --- |
| MV3, permissions, resources, syntax | Automated | `npm run check`; exact desktop-origin allowlist |
| Unit/DOM regressions | Passed, 32 tests | `npm run package`; synthetic fixtures, no credentials/network |
| Local discovery, migration, import/export and redacted diagnostics | Automated | Community/privacy/options tests |
| Reproducible archive and included resources | Automated | Two builds compared; ZIP resource and privacy-path assertions |
| Cross-platform CI | See public Actions runs | Node 22/24 on Linux, Windows and macOS |
| Unpacked installation in target user's Chrome | Pending | Installation screen could not be automated under the browser tool's URL policy |
| Instagram logged-in acceptance | Pending | Authentication was confirmed; pre-install article structure inspected, no blocking success claimed |
| X logged-in acceptance | Pending | Classic button-tab structure inspected before installation; new layout covered by fixtures/reference review |
| YouTube logged-in acceptance | Pending | Relevant Shorts/shelf markup inspected before installation, no blocking success claimed |
| Options rendering and save/diagnostics in Chrome | Passed with synthetic data | Local browser preview; selected a detected default, saved, generated a redacted report; [screenshot](docs/assets/options-preview.png). This does not test extension injection |
| Options complete keyboard/narrow-window/import acceptance | Pending | See the manual matrix |
| Chrome Web Store | Not submitted | Public source/release is separate from store approval |

Reference review included Control Panel for Twitter commit `102076a04b75630aedfa694653e25e394cb5e688`. Its DOM patterns informed independent compatibility work, without copying or executing upstream code.

The public preview can be installed and evaluated by contributors. It must not be described as fully verified on live sites until the manual matrix in docs/TESTING.md is completed. Do not commit personal account identifiers, browsing content, local paths or credentials as evidence.
