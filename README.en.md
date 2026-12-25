# LingoFlow · 灵语

[中文](README.md) · [English](README.en.md)

<p align="center">
  <img src="./assets/readme/hero-en.svg" width="100%" alt="LingoFlow: keep the original text and read the translation alongside it.">
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/nbpgdegeoknojoepckgojkomigbjacge"><img src="https://img.shields.io/badge/Chrome%20Web%20Store-v2.1.0-4285F4?style=flat-square&logo=googlechrome&logoColor=white" alt="Chrome Web Store"></a>
  <a href="https://microsoftedge.microsoft.com/addons/detail/ffilimokbadgomhmjipmgkkliamejndh"><img src="https://img.shields.io/badge/Edge%20Add--ons-v2.1.0-0078D7?style=flat-square&logo=microsoftedge&logoColor=white" alt="Microsoft Edge Add-ons"></a>
  <a href="https://github.com/Guivyn/lingoflow/releases/latest"><img src="https://img.shields.io/badge/GitHub%20Releases-v2.2.0-181717?style=flat-square&logo=github&logoColor=white" alt="GitHub Releases"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-GPL--3.0-blue?style=flat-square" alt="GPL-3.0"></a>
</p>

**An open-source Chromium extension for bilingual reading.** Read webpages with the original text and translation together, translate selected text or hovered paragraphs, and follow YouTube with bilingual subtitles.

<p align="center">
  <a href="https://chromewebstore.google.com/detail/nbpgdegeoknojoepckgojkomigbjacge">Chrome Web Store</a> ·
  <a href="https://microsoftedge.microsoft.com/addons/detail/ffilimokbadgomhmjipmgkkliamejndh">Edge Add-ons</a> ·
  <a href="https://guivyn.github.io/lingoflow/demo/">Interactive demo</a> ·
  <a href="https://guivyn.github.io/lingoflow/">Site</a> ·
  <a href="https://github.com/Guivyn/lingoflow">GitHub</a>
</p>

## Why LingoFlow

| Dimension | How LingoFlow approaches it |
| --- | --- |
| **Open & local-first** | 100% open source (GPL-3.0) with no account system, subscription wall, proxy backend, or telemetry; settings, API keys, and cache stay in your browser |
| **Ready out of the box, deeply customizable** | Works immediately with the default built-in endpoint; scales up to custom AI Providers, streaming, batch aggregation, context memory, prompts, and hooks |
| **Built for real reading flow** | Viewport-first webpage translation with progressive streaming; YouTube bilingual subtitles with dedicated caption scheduling and optional AI segmentation |
| **Transparent & auditable** | Byte-identical Manifest V3 packages for Chrome and Edge with SHA-256 checksums and corresponding source archives |

## Core features (v2.2.0)

- **Bilingual webpage translation:** Visible content takes priority with progressive streaming while keeping the original text alongside.
- **Terminology glossary & scenario presets:** Built-in Tech Docs, Academic Paper, and Finance presets + custom glossaries with per-site rule binding, automatically injected into AI prompts.
- **Selection & hover lookup:** Instant in-page translation with dictionary lookup and input suggestions.
- **YouTube bilingual subtitles:** Sentence splitting, caption scheduling, and custom styles; AI segmentation is optional. [How subtitles work](docs/youtube-translation.md)
- **Site rules & auto-translation:** Dynamic-page observation and per-site defaults. [Automatic translation](docs/auto-translation.md) · [User guide](https://guivyn.github.io/lingoflow/guide/)

## Interface preview

### Workflow preview

<p align="center">
  <img src="./assets/store/product-preview.gif" width="100%" alt="LingoFlow interface preview cycling through page styles, selection lookup, captions, onboarding, and provider settings; translation text is prepared sample content">
</p>

<sub>This GIF cycles through real interface screenshots. Its translations are prepared samples, not a live Provider recording.</sub>

### Light & dark theme

<p align="center">
  <img src="./assets/readme/screenshots/settings-light-dark-en.png" width="100%" alt="LingoFlow settings in light and dark themes side by side.">
</p>

## Install

| Platform | Status | Direct link | Identifiers |
| --- | --- | --- | --- |
| **Chrome Web Store** | Published (public) | [Install LingoFlow](https://chromewebstore.google.com/detail/nbpgdegeoknojoepckgojkomigbjacge) | Extension ID: `nbpgdegeoknojoepckgojkomigbjacge` |
| **Microsoft Edge Add-ons** | Published (v2.1.0 Live) | [Install LingoFlow](https://microsoftedge.microsoft.com/addons/detail/ffilimokbadgomhmjipmgkkliamejndh) | Store ID: `0RDCKH0BVC4K` · CRX ID: `ffilimokbadgomhmjipmgkkliamejndh` |

<details>
  <summary>Manual installation (GitHub Releases) &amp; first-run / upgrade notes</summary>

1. Download `chrome.zip` from the [latest release](https://github.com/Guivyn/lingoflow/releases/latest) and unzip it.
2. Open `chrome://extensions` in Chrome (or `edge://extensions` in Edge), enable **Developer mode**, and click **Load unpacked**.
3. Select the extracted directory, open a foreign-language page, and click the extension icon or press `Alt+S`.

First install opens **Quick start** (optional/skippable); the default Microsoft built-in endpoint works out of the box. When updating manually, replace files in the original directory and reload — local settings and rules are preserved.

</details>

## Engines & shortcuts

| Engine type | Representative services | Capabilities |
| --- | --- | --- |
| **Machine translation** | Google, Microsoft, DeepL, DeepLX | Standard request translation, ready out of the box |
| **AI translation** | DeepSeek, OpenAI, Custom | Streaming, batch aggregation, context memory, prompts, and hooks ([Custom API](docs/custom-api.md)) |

| Global shortcut | Action |
| --- | --- |
| `Alt+K` | Open the extension popup |
| `Alt+S` | Toggle whole-page translation |
| `Alt+C` | Toggle translation styles |

<sub>Active global bindings are shown in `chrome://extensions/shortcuts`; page-level and selection shortcuts can be customized in settings.</sub>

## Permissions & privacy

- **Local-first:** Supports custom AI Providers, endpoints, and API keys. All settings, rules, API keys, and caches stay in local browser storage (`storage` / `CacheStorage`), with no account system or telemetry backend.
- **On-demand transmission:** Text/captions are sent only when triggered to your configured provider. Never post API keys in screenshots, Issues, or logs.
- See the in-repo [permissions and privacy disclosure](docs/store/permissions-and-privacy.md) and online privacy policy ([Chrome](https://guivyn.github.io/lingoflow/privacy/?platform=chrome) · [Edge](https://guivyn.github.io/lingoflow/privacy/?platform=edge)).

## Development & details

<!-- release-standard:start -->
**v2.2.0** · Node.js **22** · pnpm **11.18.0**
<!-- release-standard:end -->

<details>
  <summary>Expand local development, build &amp; scope details</summary>

```bash
git clone https://github.com/Guivyn/lingoflow.git
cd lingoflow
pnpm install
pnpm start        # local development (Options page)
pnpm test:ci      # single non-interactive test run
pnpm lint         # ESLint
pnpm build        # build extension into build/chrome/
pnpm build+zip    # build chrome.zip / edge.zip, SHA-256 & report
pnpm build:firefox+zip # build & package Firefox MV3 (build/firefox.zip)
pnpm site:build   # build GitHub Pages site
```

- Toolchain is defined by [`.nvmrc`](.nvmrc) / [`.pnpm-version`](.pnpm-version); see [release standard](docs/release-standard.md) and [CI](https://github.com/Guivyn/lingoflow/actions/workflows/ci.yml).
- Reliability & boundaries: supports background cancellation, bounded concurrency, error-aware retries, and context-aware caching. See [cache policy](docs/cache-policy.md), [simulated-service performance baseline](docs/performance/README.md), [upstream compatibility](docs/upstream-compatibility.md), and [design system](docs/DESIGN.md).
- In **v2.1.0**, local AI, audio transcription, PDF/EPUB/image translation, and plugin runtimes are not included (future versions evaluated cautiously).

</details>

## Contributing, acknowledgements & license

- **Feedback:** [Report a bug](https://github.com/Guivyn/lingoflow/issues/new?template=bug_report.md) · [Request a feature](https://github.com/Guivyn/lingoflow/issues/new?template=feature_request.md) · [Issues](https://github.com/Guivyn/lingoflow/issues)
- **Acknowledgements:** Based on [fishjar/kiss-translator](https://github.com/fishjar/kiss-translator) with independent improvements to page scanning, rule matching, rendering, YouTube subtitle pipeline, and UI design system; extension ZIPs include the corresponding source archive ([source provision notes](docs/gpl-source-provision.md)).
- **License:** [GPL-3.0](LICENSE)
