# Third-party components and references

Runtime package: no third-party JavaScript libraries, fonts, icons or remote assets. Focus's icon is generated locally from its own geometric design.

Development dependencies (exact versions in package-lock.json):

- [happy-dom](https://github.com/capricorn86/happy-dom), MIT: synthetic DOM testing; not shipped in the extension ZIP.
- [fflate](https://github.com/101arrowz/fflate), MIT: deterministic release ZIP generation; not shipped in the extension ZIP.
- Transitive dependency licenses remain available in their installed npm packages. `npm ci --ignore-scripts` reproduces the development dependency tree.

Reference projects were researched, not copied or vendored: Control Panel for Twitter, News Feed Eradicator, LeechBlock NG, Unhook and ShortStop. See docs/RESEARCH.md for sources and limitations. Their names and platform trademarks belong to their respective owners; no affiliation is implied.
