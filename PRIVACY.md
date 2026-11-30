# Focus — Privacy policy

Last updated: November 30, 2026. Applies to the 0.1.0 public preview.

Focus has no analytics, advertisements, backend, remote code or extension-initiated network requests. The developer does not receive your browsing data.

## What is processed

Content scripts inspect the local page DOM on supported Instagram, X/Twitter and YouTube desktop origins to hide feeds, identify timeline navigation and redirect blocked routes. They do not store posts, messages, story content, viewing history, passwords, cookies or account credentials. Hiding a feed does not prevent the host website from making its own network requests.

## Storage

- `chrome.storage.local`: names/identifiers of tabs discovered in X Home. This stays in the browser profile. **Forget detected tabs** clears this discovery cache.
- `chrome.storage.sync`: only explicitly saved preferences, including allowed timeline/list names and IDs and the chosen default. Chrome may synchronize these through your Google account according to browser settings. Private list names can be included when you save; this is browser-managed synchronization, not a Focus service.
- Prototype migration: legacy discovery previously stored in Sync is moved to local storage and removed from Sync. Existing saved preferences remain.

Storage is scoped to the browser profile, not individual X accounts. Review preferences when switching accounts. Removing the extension removes its local extension storage; Chrome account/sync data is managed through Chrome settings.

## Export and diagnostics

Exports are local JSON files created only when you click Export; they contain saved list names/IDs. Imports remain staged until you save. Anonymous diagnostics contain the extension version, UI language, settings version, counts and default type. They exclude URLs, list names, IDs, account information and browsing history. Nothing is submitted automatically. You decide whether to share a report.

## Permissions and support

Only `storage` and access to the eight explicitly listed desktop origins in `manifest.json` are requested. No tabs, history, cookies, all-sites, remote server, or downloads permission is needed.

Public support: https://github.com/franacc12312/focus-anti-scroll/issues

Do not include backups, private URLs or account screenshots in public issues. See SECURITY.md for sensitive reports. This policy is shipped with each package and available in the public repository. Before a Web Store listing, the maintainer must provide the policy URL and complete the store's declarations accurately.
