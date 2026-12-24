# LingoFlow · 灵语

[中文](README.md) · [English](README.en.md)

<p align="center">
  <img src="./assets/readme/hero-en.svg" width="100%" alt="LingoFlow: keep the original text and read the translation alongside it.">
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/nbpgdegeoknojoepckgojkomigbjacge"><img src="https://img.shields.io/badge/Chrome%20Web%20Store-v2.1.0-4285F4?style=flat-square&logo=googlechrome&logoColor=white" alt="Chrome Web Store"></a>
  <a href="https://microsoftedge.microsoft.com/addons/detail/ffilimokbadgomhmjipmgkkliamejndh"><img src="https://img.shields.io/badge/Edge%20Add--ons-v2.1.0-0078D7?style=flat-square&logo=microsoftedge&logoColor=white" alt="Microsoft Edge Add-ons"></a>
  <a href="https://github.com/Guivyn/lingoflow/releases/latest"><img src="https://img.shields.io/badge/GitHub%20Releases-v2.1.0-181717?style=flat-square&logo=github&logoColor=white" alt="GitHub Releases"></a>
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

Instead of locking bilingual reading behind closed-source subscriptions or opaque proxies, LingoFlow focuses on openness, reading flow, and engineering transparency:

| Dimension | How LingoFlow approaches it |
| --- | --- |
| **Open & local-first** | 100% open source (GPL-3.0) with no account system, subscription wall, proxy backend, or telemetry; settings, API keys, and cache stay in your browser |
| **Ready out of the box, deeply customizable** | Works immediately with the default built-in endpoint; scales up to custom AI Providers, streaming, batch aggregation, context memory, prompts, and hooks |
| **Built for real reading flow** | Viewport-first webpage translation with progressive streaming; YouTube bilingual subtitles with dedicated caption scheduling and optional AI segmentation |
| **Transparent & auditable** | Byte-identical Manifest V3 packages for Chrome and Edge with SHA-256 checksums, corresponding source archives, and clearly documented limits |

## Core features (v2.1.0)

- **Bilingual webpage translation.** Visible content takes priority; streaming providers display translations progressively while keeping the original text available.
- **Selection and hover lookup.** Translate selections or hovered paragraphs without leaving the page, with dictionary lookup and input suggestions.
- **YouTube bilingual subtitles.** Supports sentence splitting, subtitle scheduling, and custom styles; AI-assisted segmentation is optional. [How subtitles work](docs/youtube-translation.md)
- **Set your defaults.** Website rules, dynamic-page observation, and optional automatic translation adapt the behavior to each site. [Automatic translation](docs/auto-translation.md) · [User guide](https://guivyn.github.io/lingoflow/guide/)

## Interface preview

### Workflow preview

![LingoFlow interface preview cycling through page styles, selection lookup, captions, onboarding, and provider settings; translation text is prepared sample content](assets/store/product-preview.gif)

<sub>This GIF cycles through real interface screenshots. Its translations are prepared samples, not a live Provider recording.</sub>

### Settings center

Choose your languages and provider, then switch between bilingual and translation-only display. Advanced controls expand when you need them.

<p align="center">
  <img src="./assets/readme/screenshots/settings-light.png" width="100%" alt="LingoFlow settings: language, provider, display mode, and floating-button controls. Interface shown in Chinese.">
</p>

<details>
  <summary>View dark theme screenshot</summary>

  <p align="center">
    <img src="./assets/readme/screenshots/settings-dark.png" width="100%" alt="LingoFlow settings in dark mode. Interface shown in Chinese.">
  </p>
</details>

## Install and start reading

### Official browser stores (recommended)

| Platform | Status | Direct link | Identifiers |
| --- | --- | --- | --- |
| **Chrome Web Store** | Published (public) | [Install LingoFlow](https://chromewebstore.google.com/detail/nbpgdegeoknojoepckgojkomigbjacge) | Extension ID: `nbpgdegeoknojoepckgojkomigbjacge` |
| **Microsoft Edge Add-ons** | Published (v2.1.0 Live) | [Install LingoFlow](https://microsoftedge.microsoft.com/addons/detail/ffilimokbadgomhmjipmgkkliamejndh) | Store ID: `0RDCKH0BVC4K` · CRX ID: `ffilimokbadgomhmjipmgkkliamejndh` |

<details>
  <summary>Manual installation (GitHub Releases) &amp; first-run / upgrade notes</summary>

  1. Download <code>chrome.zip</code> from the [latest release](https://github.com/Guivyn/lingoflow/releases/latest) and unzip it.
  2. Open <code>chrome://extensions</code> in Chrome or <code>edge://extensions</code> in Edge, enable **Developer mode**, and choose **Load unpacked**.
  3. Select the extracted directory. Open a foreign-language page and click the extension icon, or press <code>Alt+S</code>.

  On first install, LingoFlow opens **Quick start** to set the source and target languages. AI service setup is optional. Requests are sent only when you click **Load models**, **Test connection**, or translate the example. You can use the extension after completing or skipping the guide, and reopen it from the Options sidebar. Existing installations are not forced into onboarding after an update.

  The default configuration uses Microsoft's built-in endpoint. Other providers may require an API key or endpoint. To update an existing installation, replace the files in its original directory and reload that extension entry.

</details>

## Engines and configuration

| Engine type | Representative services | Streaming / context / hook support |
| --- | --- | --- |
| **Machine translation** | Google, Microsoft, DeepL, DeepLX | Standard request translation, ready out of the box |
| **AI translation** | DeepSeek, OpenAI, Custom | Streaming, batch aggregation, context, prompts, and hooks where supported by the selected interface |

See [custom API setup](docs/custom-api.md) for custom endpoints and hooks, and the [design system](docs/DESIGN.md) for interface conventions.

## Shortcuts

| Chromium global shortcut | Action |
| --- | --- |
| `Alt+K` | Open the extension popup |
| `Alt+S` | Toggle whole-page translation |
| `Alt+C` | Toggle translation styles |

<sub>Active global bindings are shown in `chrome://extensions/shortcuts`; page-level and selection shortcuts can be customized in settings.</sub>

## Reliability and compatibility

<details>
  <summary>Expand cache policy, performance baseline &amp; version boundaries</summary>

  Requests support background cancellation, bounded concurrency, and error-aware retries. Cache identities account for effective configuration and full context; expiry and entry limits are enforced. Settings, website rules, and floating-button preferences share save-failure feedback.

  See the [cache policy](docs/cache-policy.md), [simulated-service performance baseline](docs/performance/README.md), and [upstream compatibility](docs/upstream-compatibility.md). Performance measurements use a simulated service and do not establish real-provider speed gains. In **v2.1.0**, local AI, audio transcription, PDF/EPUB/image translation, and plugin runtimes are not included; future v2.2+ ideas are planned cautiously and are not shipped features.

  Latest version: [Release notes](https://github.com/Guivyn/lingoflow/releases/latest). Existing local settings and rules retain their storage namespace across the major-version upgrade.

</details>

## Permissions and privacy

- **Required permissions:** LingoFlow requests `<all_urls>` to run reading features on pages where you choose to use them. `storage`, `scripting`, `contextMenus`, `tts`, and the DNR permissions support settings, page actions, speech, and user-configured site rules.
- **Custom AI Provider and local storage:** Supports custom AI Providers, endpoints, and API keys. All settings, site rules, API keys, and translation caches are stored locally in the browser (`storage` / `CacheStorage`), with no LingoFlow account system or telemetry backend.
- **Data flow:** Translation text, selected text, captions, and optional context are sent only when triggered to the provider configured for that feature. Each provider controls its own retention and processing. Do not post API keys in screenshots, Issues, or logs.
- See the in-repo [permissions and privacy disclosure](docs/store/permissions-and-privacy.md) and the online privacy policy ([Chrome](https://guivyn.github.io/lingoflow/privacy/?platform=chrome) · [Edge](https://guivyn.github.io/lingoflow/privacy/?platform=edge)).

## Development

<!-- release-standard:start -->
**v2.1.0** · Node.js **22** · pnpm **11.18.0**
<!-- release-standard:end -->

The toolchain is defined by [`.nvmrc`](.nvmrc) and [`.pnpm-version`](.pnpm-version). See the [release standard](docs/release-standard.md).

<details>
  <summary>Expand local development, build &amp; release instructions</summary>

  ```bash
  git clone https://github.com/Guivyn/lingoflow.git
  cd lingoflow
  pnpm install
  pnpm start        # local development, starting at the Options page
  pnpm test         # unit tests
  pnpm test:ci      # one non-interactive test run
  pnpm lint         # ESLint
  pnpm build        # build the Chrome extension into build/chrome/
  pnpm site:build   # build the GitHub Pages site into build/site/
  pnpm site:preview # preview the static site locally
  ```

  Load `build/chrome/` in Chrome after building. Run `pnpm build+zip` to produce `build/chrome.zip`, the byte-identical `build/edge.zip`, both SHA-256 checksums, and a build report. [CI](https://github.com/Guivyn/lingoflow/actions/workflows/ci.yml) runs the checks and retains build artifacts.

  Edge uses the same Manifest V3 package. The online demo uses prepared translations and does not call a model or browser extension APIs. Store copy, permission notes, screenshots, and account-owner steps are in [`docs/store/`](docs/store/).

</details>

## Contributing

- [Report a bug](https://github.com/Guivyn/lingoflow/issues/new?template=bug_report.md) · [Request a feature](https://github.com/Guivyn/lingoflow/issues/new?template=feature_request.md) · [Issues](https://github.com/Guivyn/lingoflow/issues)

## Acknowledgements

LingoFlow is based on [fishjar/kiss-translator](https://github.com/fishjar/kiss-translator) and distributed under GPL-3.0-only. The page scanner, rule matching, translation renderer, YouTube subtitle pipeline, and UI design system include independent improvements. The extension ZIP includes the corresponding source archive; see the [source provision notes](docs/gpl-source-provision.md).

## License

[GPL-3.0](LICENSE)
