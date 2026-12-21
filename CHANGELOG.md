# Changelog

## Unreleased

- Fix duplicate timeline labels in the updated X interface and hide its new indexed feed until an allowed timeline is selected.
- Recover preferences saved with duplicated timeline IDs without automatically rewriting Chrome Sync.
- Keep unidentified legacy recommendation tabs blocked when native identifiers or supported labels are unavailable.
- Use saved preferences to migrate legacy automatic defaults without topic-specific rules.
- Document the manual GitHub download and update process.

## 0.1.0 — 2026-11-30 (public preview)

- Always-on Instagram home/Reels-feed, X For You and YouTube recommendation/Shorts blocking.
- X tab discovery and explicit allowed/default timelines; classic and new frontend support.
- Neutral Following default; migration for saved personal-prototype preferences.
- Local-only discovery cache; explicitly saved preferences use Chrome Sync.
- English/Spanish UI, validated configuration backups, anonymous diagnostics and concurrent-edit protection.
- Exact desktop host permissions, no runtime network requests or dependencies.
- MIT license, contributor/security documentation, regression fixtures, cross-platform CI and deterministic release packages.

Full live-site acceptance is pending. This is not a stable/store release. The unreleased personal prototype used a 1.0.0 manifest; this first public version intentionally starts at 0.1.0. Unpacked users should reload the extension folder; there is no published store version to downgrade.
