# Upstream origin and current compatibility

LingoFlow is derived from the open-source [fishjar/kiss-translator](https://github.com/fishjar/kiss-translator) project and distributed under GPL-3.0-only. Upstream copyright and license notices remain in the source tree. Each release package includes the license and a corresponding source archive.

## Current product surface

LingoFlow provides bilingual webpage translation, selection and dictionary lookup, and YouTube caption translation. It also includes its own settings layout, first-run guide, provider configuration, request lifecycle, translation rendering, and current visual token system.

Some implementation and provider patterns are inherited from the upstream project. The scanner, rule handling, rendering, request scheduling, YouTube caption processing, and interface have been adapted for LingoFlow's current product. The project does not claim that every inherited capability originated here.

## Browser compatibility

- The extension uses Manifest V3 and builds one Chromium package from a shared source tree.
- Chrome and Edge can use the same package when the browser supports the manifest and extension APIs it declares. The Edge package prepared for release is identical to the Chrome package.
- The manifest grants `<all_urls>` host access for page translation and configured provider endpoints. The permission rationale is in [store permissions and privacy disclosures](store/permissions-and-privacy.md).
- The current source does not provide PDF/EPUB/image translation, local model hosting, audio transcription, or a provider plugin runtime.

Package structure and included source are checked by [`pnpm verify:package`](release-standard.md). Store certification and browser-specific review remain controlled by the Chrome and Edge store teams.
