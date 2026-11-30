# Contributing

Issues and small focused pull requests are welcome. Be respectful, explain the user impact, and keep discussion about the code and evidence. No harassment or disclosure of private account information.

## Setup

Use Node 22+ and npm. Fork the repo, create a branch, then run:

```sh
npm ci --ignore-scripts
npm run check
npm run package
```

There is no server or runtime build dependency. Load the root folder unpacked in desktop Chrome for manual testing. Reload both extension and site after changes. Never commit account exports, browser profiles, cookies, screenshots of private conversations or local absolute paths.

## Fixing a site

1. Describe the expected and actual behavior, affected route category, site language, browser version and extension version. Use the broken-site issue template.
2. Inspect stable attributes on the current DOM. Edit the site's `*.config.js`; do not paste minified upstream code or rely on hashed class names when semantic attributes exist.
3. Add a minimal synthetic fixture that reproduces the bug and verifies preserved routes too. No real messages/posts/account identifiers in fixtures.
4. Run `npm run check`, `npm run package`, and `git diff --check`. Commit regenerated CSS/icons if they change. Tests must pass without credentials or network access.
5. For a live claim, document the manual checks separately; fixtures alone do not certify the live site.

## Adding a translation

Copy `_locales/en/messages.json` to a Chrome-supported locale directory and translate messages. Preserve keys and `$1` placeholders. Update locale checks to include the new catalog, add UI coverage, and have a fluent speaker review it. Avoid translating URLs, IDs or platform names.

## Scope and review

Keep always-on blocking, minimal permissions, local-only runtime and utility-route preservation. New sites/browsers need a scoped proposal, permission justification, fixtures and acceptance evidence. Do not add analytics, remote code/filter downloads, credentials, accounts, pause switches or unrelated UI tweaks.

Describe why the change is needed, before/after behavior, tests and remaining limits in the PR. Do not copy another extension's code unless its license is compatible and attribution is included. Contributions are licensed under this repository's MIT license. Development dependencies must stay out of the release archive.
