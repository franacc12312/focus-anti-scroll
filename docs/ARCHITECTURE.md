# Architecture

- `manifest.json`: declarative MV3 content scripts at document_start, per-site CSS and exact desktop origins. No background process, runtime dependencies or remote code.
- `src/shared/core.js`: URL normalization, redirects, list URL validation and idempotent attributes.
- `src/shared/router.js`: DOM observation, Navigation API/site events and a 250 ms URL poll. Observers/timer suspend on pagehide and resume on bfcache pageshow. No History patch in the wrong isolated world.
- `src/shared/settings.js`: normalized schema v2, at least one allowed timeline, local discovery / explicit Sync preferences and prototype migration. Labels are treated as text, never selectors or HTML.
- `src/shared/transfer.js`: strict versioned imports and privacy-safe diagnostics. Import is not a storage write.
- `src/shared/i18n.js`, `_locales/`: browser locale messages; textContent-based rendering.
- `src/sites/*.config.js`: site selectors and CSS declarations. `npm run build` derives committed CSS; edit configuration, not generated output.
- `src/sites/*.js`: route-specific behavior. Useful routes must not inherit home-feed restrictions. X handles both classic primaryColumn and newer data-page-header navigation.
- `src/options/`: configuration only; no off switch. Selection defaults are not tied to a topic or account.
- `scripts/`: dependency-light build, validation and deterministic packaging. `happy-dom` and `fflate` are development-only.

## Boundaries

The page DOM is untrusted input. Avoid innerHTML for labels, never evaluate page code, and never store page content. The content scripts are not a security boundary against the user or the site itself. Do not claim hiding prevents network downloads or bypassing the extension.

No remote selectors or automatic updater: reviewed releases are the update mechanism. The public package allowlist excludes tests, logs, development dependencies and validation artifacts. Browser-profile storage is not account-isolated; make that limitation visible when changing accounts.
