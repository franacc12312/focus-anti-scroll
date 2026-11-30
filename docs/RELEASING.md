# Releasing

1. Update manifest.json and package.json together; refresh package-lock.json; update CHANGELOG.md. Keep `version_name` clearly marked preview until the real-site matrix passes.
2. Run `npm ci --ignore-scripts`, `npm run check`, `npm run package`, `git diff --check`; inspect the ZIP and ensure generated files are committed.
3. Confirm PR CI on Linux, macOS and Windows. Runtime must remain local-only, with no new permissions or remote code without explicit review.
4. Tag the exact reviewed commit as `v<manifest-version>`. Pushing this tag runs the release workflow, which verifies tag/version, rebuilds/tests and publishes a **prerelease** with ZIP and SHA-256. CI uses minimal permissions; release write access exists only in the release job.
5. Test the downloaded artifact unpacked. Never claim a stable release or store approval from unit tests alone.

The package is an explicit allowlist. It includes source, generated CSS/icons, locales, manifest, privacy policy and license; no tests, dependency directories or local notes. ZIP paths are sorted and timestamps fixed. The manifest version determines artifact names.

## Future Chrome Web Store gate

- Finish and document the logged-in acceptance matrix and sanitized product screenshots.
- Review listing name, single purpose, permissions and current store requirements.
- Supply the public policy URL, support URL and accurate data declarations (including browser-managed Sync).
- Upload the reviewed ZIP from the maintainer account. Store submission/signing are not performed by CI.
- Do not add a manual updater or auto-load remote selectors; ship reviewed extension releases.
