# Open-source implementation objective

Research existing adopted tools; audit the personal prototype; implement a reusable, private-by-default, maintainable distribution; publish the source and a clearly labeled preview with verifiable automated checks. Preserve the original always-on behavior and useful site routes. Full logged-in acceptance remains a separate unfinished original gate, not a claim of this preview.

- [x] Compare established alternatives using primary sources and distinguish adoption from stars.
- [x] Audit defaults, local/Sync privacy, host scope, localization, settings portability and packaging.
- [x] Implement neutral defaults, legacy migration, local discovery, English/Spanish, validated backups, redacted diagnostics and concurrent-edit protection.
- [x] Add MIT license, community/security docs, architecture/testing/release guidance and bug/PR templates.
- [x] Implement deterministic versioned packaging, checksums, archive assertions and cross-platform workflows.
- [x] Run final local verification and review publication contents (32 tests; deterministic archive; synthetic Chrome options preview).
- [x] Publish public source, verify remote CI and release preview artifacts.
- [x] Record published URLs and final verification outcomes.

## Outcome

- [Public MIT repository](https://github.com/franacc12312/focus-anti-scroll).
- [Download 0.1.0 preview](https://github.com/franacc12312/focus-anti-scroll/releases/tag/v0.1.0): ZIP and SHA-256, downloaded and verified against the local package.
- [CI](https://github.com/franacc12312/focus-anti-scroll/actions/runs/46501693784): 32 tests on all six Linux/macOS/Windows × Node 22/24 combinations. All six ZIPs are identical.
- [Release workflow](https://github.com/franacc12312/focus-anti-scroll/actions/runs/46501952752): passed on the reviewed tag.
- Private vulnerability reporting enabled; community templates and monthly dependency checks configured.

Live-site installation and acceptance are tracked separately in [VALIDATION.md](../VALIDATION.md).
