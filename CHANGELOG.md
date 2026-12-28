# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.3.0] - 2026-12-28

### Added

- A [tutorial site](https://doctorlai.github.io/Simplified-and-Traditional-Chinese/)
  in English, Simplified Chinese, and Traditional Chinese, which CI deploys to
  GitHub Pages. It uses Google Analytics and Google AdSense, and the privacy policy
  now covers both. The extension itself still uses neither.

### Changed

- Development needs Node.js 20.19+ (20.x), 22.13+ (22.x), or 24+, instead of 18+.

### Fixed

- Pages are left alone after you choose Turn Off, or before you choose anything. The
  extension still rewrote their text, which moved the cursor in text editors and
  removed styles that pages add with scripts.
- Converting a page no longer changes form data (radio buttons, checkboxes, and
  search, email, and password boxes), text in rich-text editors, scripts, or styles.
- A form with a field named `title` no longer stops the rest of the page from being
  converted.
- Simplified mode keeps 著 in words such as 显著 and 专著 on pages that are already
  simplified, and no longer changes it two seconds after a page opens.
- Cantonese mode no longer changes 呢 to 啵 two seconds after a page opens, and
  Mandarin mode no longer lengthens 咳嗽.
- Pinyin has one tone mark per syllable, on the right vowel: 好 is Hǎo, not Hǎǒ, and
  国 is Guó, not Gǘó. Characters with a neutral tone, such as 们 and 吗, no longer
  contain "undefined".
- Pinyin uses the usual reading of characters that have several, such as 有 and 漢.
- Converting a page to Pinyin no longer removes the spaces around links and bold text.
- The spelling of "Dialect Conversion" in the popup.
- The extension's icon on Chrome's extensions page is the real one instead of a red
  square. The old files were also invalid, and the Chrome Web Store no longer accepts them.

### Security

- The popup uses jQuery 3.8.0 instead of 3.4.1, and jQuery UI 1.14.2, with only the tabs
  widget, instead of 1.12.1. The old versions have published XSS vulnerabilities, but
  nothing in the extension could trigger them.
- The extension no longer includes Bootstrap's JavaScript, which the popup did not use.

## [1.2.0] - 2026-07-08

### Added

- Repository documentation and automation: `SECURITY.md`, `CODE_OF_CONDUCT.md`,
  `CHANGELOG.md`, a pull request template, and a Dependabot configuration for npm
  and GitHub Actions updates.
- Localized Chrome Web Store metadata for **25** languages — added Bengali,
  Marathi, Telugu, Tamil, and Filipino.
- A self-updating, dynamic **JavaScript percentage** badge plus additional
  repository badges (forks, watchers, open PRs, commit activity, repo size, top
  language, Ask DeepWiki).
- New npm scripts: `fix` (lint + format auto-fix), `test:watch`, and `clean`.
- Expanded the Jest suite with Pinyin edge cases, dialect (Mandarin → Cantonese)
  conversion, DOM attribute handling, and the content-script bootstrap, reaching
  100% statement/function/line coverage of `convert.js`.

### Changed

- `npm run check` now also runs the build, and coverage thresholds were raised.
- Continuous integration runs on release branches and refreshes the language
  badge automatically.

## [1.1.0] - 2026-06-30

### Added

- Privacy Policy (`PRIVACY.md`).

### Fixed

- Keep 著 in simplified phrases such as 著名, 著作, and 顯著 while still converting
  a standalone 著 to 着.

## [1.0.0]

### Added

- Initial public release of the Manifest V3 Chrome extension:
  - Simplified ⇄ Traditional Chinese conversion.
  - Tone-marked Hanyu Pinyin annotation.
  - Experimental Cantonese ⇄ Mandarin dialect conversion.
  - Domain whitelist and blacklist (substring or regular expression).
  - Settings synced via `chrome.storage.sync`.

[unreleased]: https://github.com/DoctorLai/Simplified-and-Traditional-Chinese/compare/v1.3...HEAD
[1.3.0]: https://github.com/DoctorLai/Simplified-and-Traditional-Chinese/compare/v1.2...v1.3
[1.2.0]: https://github.com/DoctorLai/Simplified-and-Traditional-Chinese/compare/v1.1...v1.2
[1.1.0]: https://github.com/DoctorLai/Simplified-and-Traditional-Chinese/releases/tag/v1.1
[1.0.0]: https://github.com/DoctorLai/Simplified-and-Traditional-Chinese/releases/tag/v1.0
