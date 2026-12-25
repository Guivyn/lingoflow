# LingoFlow · 灵语

[中文](README.md) | English

<p align="center">
  <img src="./assets/readme/hero-en.svg" width="100%" alt="LingoFlow: keep the original text and read the translation alongside it.">
</p>

LingoFlow is an open-source Chromium extension for bilingual reading.

Read webpages with the original text and translation side by side, look up selections or hovered paragraphs, follow YouTube with bilingual subtitles, and bind domain glossaries with scenario prompt presets.

No account system, no subscription wall, and no telemetry backend — all settings, API keys, and translation caches stay in your browser.

<br />

- Site & guide: https://guivyn.github.io/lingoflow/
- Interactive demo: https://guivyn.github.io/lingoflow/demo/
- Privacy disclosure: [docs/store/permissions-and-privacy.md](docs/store/permissions-and-privacy.md)

---

## Install

### Official stores (recommended)

- **Chrome Web Store**: [Install LingoFlow](https://chromewebstore.google.com/detail/nbpgdegeoknojoepckgojkomigbjacge) (Extension ID: `nbpgdegeoknojoepckgojkomigbjacge`)

- **Microsoft Edge Add-ons**: [Install LingoFlow](https://microsoftedge.microsoft.com/addons/detail/ffilimokbadgomhmjipmgkkliamejndh) (Store ID: `0RDCKH0BVC4K` · CRX ID: `ffilimokbadgomhmjipmgkkliamejndh`)

### Manual install (GitHub Releases)

1. Download and unzip `chrome.zip` from the [latest release](https://github.com/Guivyn/lingoflow/releases/latest).
2. Open `chrome://extensions` or `edge://extensions`, enable **Developer mode**, and click **Load unpacked**.
3. Select the extracted folder, open any webpage, and click the extension icon or press `Alt+S`.

The built-in Microsoft endpoint works out of the box; configure DeepSeek, OpenAI, or any custom AI provider in Settings whenever you want higher translation quality.

---

## Interface preview

### Workflow

![LingoFlow interface preview cycling through page styles, selection lookup, captions, and settings; translations are prepared sample content](./assets/store/product-preview.gif)

<sub>This GIF cycles through real interface screenshots. Its translations are prepared samples, not a live Provider recording.</sub>

<br />

### Light & dark theme

![LingoFlow settings in light and dark themes](./assets/readme/screenshots/settings-light-dark-en.png)

---

## Core features (v2.2.0)

- **Bilingual webpage translation**: Viewport-first progressive streaming while keeping the original text available.

- **Terminology glossary & scenario presets**: Built-in Tech Docs, Academic Paper, and Finance presets plus custom glossaries with per-site rule binding, automatically injected into AI prompts.

- **Selection & hover lookup**: Instant in-page translation with dictionary lookup and input suggestions.

- **YouTube bilingual subtitles**: Dedicated caption scheduling, sentence splitting, custom styles, and optional AI segmentation. See [how subtitles work](docs/youtube-translation.md).

- **Flexible engines**: Supports Google, Microsoft, DeepL, and DeepLX, plus DeepSeek, OpenAI, and Custom AI Providers (streaming, batch aggregation, context memory, prompts, and hooks). See [custom API setup](docs/custom-api.md).

<br />

Default global shortcuts: `Alt+K` (popup), `Alt+S` (toggle page translation), `Alt+C` (toggle styles), customizable at `chrome://extensions/shortcuts`.

---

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

---

## Privacy, acknowledgements & license

- **Permissions & privacy**: Text and captions are sent only when triggered to your configured provider. See [permissions and privacy disclosure](docs/store/permissions-and-privacy.md) and online privacy policy ([Chrome](https://guivyn.github.io/lingoflow/privacy/?platform=chrome) · [Edge](https://guivyn.github.io/lingoflow/privacy/?platform=edge)).

- **Feedback**: Report bugs or request features via [GitHub Issues](https://github.com/Guivyn/lingoflow/issues).

- **Acknowledgements & license**: Independently evolved from [fishjar/kiss-translator](https://github.com/fishjar/kiss-translator) under [GPL-3.0](LICENSE); extension ZIPs include the corresponding source archive ([source provision notes](docs/gpl-source-provision.md)).
