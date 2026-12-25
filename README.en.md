# LingoFlow · 灵语

[中文](README.md) | English

LingoFlow is an open-source Chromium extension for bilingual reading — supporting whole-page bilingual translation, selection and hover lookup, YouTube bilingual subtitles, and domain glossaries with scenario prompt presets.

Local-first by design: no account system, no subscription wall, and no telemetry backend. Settings, API keys, and translation caches stay in your browser.

Site & guide: https://guivyn.github.io/lingoflow/ · [Interactive demo](https://guivyn.github.io/lingoflow/demo/) · [Privacy policy](docs/store/permissions-and-privacy.md)

![LingoFlow settings in light and dark themes](./assets/readme/screenshots/settings-light-dark-en.png)

## Install

### Official stores (recommended)

- **Chrome Web Store**: [Install LingoFlow](https://chromewebstore.google.com/detail/nbpgdegeoknojoepckgojkomigbjacge) (Extension ID: `nbpgdegeoknojoepckgojkomigbjacge`)
- **Microsoft Edge Add-ons**: [Install LingoFlow](https://microsoftedge.microsoft.com/addons/detail/ffilimokbadgomhmjipmgkkliamejndh) (Store ID: `0RDCKH0BVC4K` · CRX ID: `ffilimokbadgomhmjipmgkkliamejndh`)

### Manual install (GitHub Releases)

Download and unzip `chrome.zip` from the [latest release](https://github.com/Guivyn/lingoflow/releases/latest), enable **Developer mode** at `chrome://extensions` or `edge://extensions`, and choose **Load unpacked**.

## Core features (v2.2.0)

- **Bilingual webpage translation**: Viewport-first progressive streaming with the built-in default endpoint ready out of the box.
- **Terminology glossary & scenario presets**: Built-in Tech Docs, Academic Paper, and Finance presets plus custom glossaries with per-site rule binding, automatically injected into AI prompts.
- **Selection & hover lookup**: Instant in-page translation with dictionary lookup and input suggestions.
- **YouTube bilingual subtitles**: Dedicated caption scheduling and sentence splitting with optional AI segmentation. [How subtitles work](docs/youtube-translation.md)
- **Flexible engines**: Supports Google, Microsoft, DeepL, DeepLX, and DeepSeek, OpenAI, or Custom AI Providers (streaming, batching, context memory, prompts, and hooks). [Custom API](docs/custom-api.md)

Default global shortcuts: `Alt+K` (popup), `Alt+S` (toggle page translation), `Alt+C` (toggle styles), customizable at `chrome://extensions/shortcuts`.

## Build from source

<!-- release-standard:start -->
**v2.2.0** · Node.js **22** · pnpm **11.18.0**
<!-- release-standard:end -->

```bash
git clone https://github.com/Guivyn/lingoflow.git
cd lingoflow
pnpm install
pnpm start             # local development (Options page)
pnpm build             # build Chrome extension into build/chrome/
pnpm build+zip         # build & package chrome.zip / edge.zip + checksums
pnpm build:firefox+zip # build & package Firefox MV3 (build/firefox.zip)
```

Run `pnpm test:ci`, `pnpm test:sites`, and `pnpm lint` for unit tests, high-frequency site regressions, and linting. See [docs/release-standard.md](docs/release-standard.md) for toolchain and release details.

## Privacy, acknowledgements & license

- See [permissions and privacy disclosure](docs/store/permissions-and-privacy.md) and the online privacy policy ([Chrome](https://guivyn.github.io/lingoflow/privacy/?platform=chrome) · [Edge](https://guivyn.github.io/lingoflow/privacy/?platform=edge)).
- Report bugs or suggest features on [GitHub Issues](https://github.com/Guivyn/lingoflow/issues).
- Independently evolved from [fishjar/kiss-translator](https://github.com/fishjar/kiss-translator) under [GPL-3.0](LICENSE); extension ZIPs include the corresponding source archive ([source provision notes](docs/gpl-source-provision.md)).
