# Store submission guide

The extension package, listing copy, privacy policy, permission explanations, and screenshots are prepared locally. Store accounts, fees, identity checks, and review submission require the account owner.

## Chrome Web Store

Official references: [publish extensions](https://developer.chrome.com/docs/webstore), [program policies](https://developer.chrome.com/docs/webstore/program-policies/policies), [listing images](https://developer.chrome.com/docs/webstore/images), and [developer registration](https://developer.chrome.com/docs/webstore/register).

1. Open the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole/) and register the developer account. Google currently requires a one-time registration fee; the account flow shows the current amount and payment requirements.
2. Select **New item**, upload `build/chrome.zip`, and wait for the package scan.
3. Enter the English product name, short description, full description, single purpose, support URL, and privacy policy URL from [listing copy](listing-copy.md).
4. Upload the 128×128 icon at `build/chrome/images/logo128.png` and up to five product screenshots from `assets/store/screenshots/`. The prepared screenshots are 1280×800. Chrome accepts 1280×800 or 640×400 screenshots. Optional promotional tiles can be added later if needed.
5. Complete the data-use, remote-code, permission-justification, and Limited Use declarations using [permissions and privacy disclosures](permissions-and-privacy.md).
6. Save the item as a draft. Review the listing and package, then submit it for review only when the owner approves publication.
7. For a later update, build and verify the new version, upload the new ZIP to the existing item, update version notes and any changed privacy answers, then submit the update for review.

## Microsoft Edge Add-ons

Official references: [publish an extension](https://learn.microsoft.com/en-us/microsoft-edge/extensions/publish/publish-extension), [developer account](https://learn.microsoft.com/en-us/microsoft-edge/extensions-chromium/publish/create-dev-account), and [developer policies](https://learn.microsoft.com/en-us/legal/microsoft-edge/extensions/developer-policies).

1. Sign in to the [Partner Center](https://partner.microsoft.com/dashboard/microsoftedge/overview) with a Microsoft account and create the Edge Add-ons developer profile. Microsoft's current guidance says developer registration has no fee.
2. Create a new extension submission and upload `build/edge.zip`. It is byte-for-byte the same MV3 package as the Chrome ZIP; keep the Edge listing name and description browser-neutral.
3. Enter the English listing name, description, category, support URL, and privacy policy. Use the localized Chinese copy if adding a Simplified Chinese listing.
4. Upload the 128×128 logo at `build/edge/images/logo128.png` and up to six screenshots from `assets/store/screenshots/`. The prepared screenshots are 1280×800; Edge accepts 1280×800 or 640×480 screenshots.
5. Complete the data-use and permission declarations, attach the privacy policy URL, and provide review notes for supported host access and the user-configured request rules.
6. Save the draft, inspect every listing field, and submit for certification only when the owner approves publication.
7. For a later update, upload the newly verified package, update version notes and changed privacy declarations, then submit the update for certification.

## Before submission

- Enable GitHub Pages with **GitHub Actions** as the publishing source, then run the manual workflow at `.github/workflows/pages.yml`. The intended site root is `https://guivyn.github.io/lingoflow/`; verify that the product, guide, and Chrome/Edge privacy URLs open before entering them into either store.
- The store screenshot set uses real LingoFlow components and prepared sample text. The onboarding and provider screens are captured from the installed extension. The page translation, selection, and caption images are Showcase samples; they are not evidence of live Provider or YouTube end-to-end execution.
- `assets/store/product-preview.gif` is a short slideshow of those five screenshots for README and product previews. It is not a live screen recording; use the separate 1280×800 PNGs for store screenshot fields.
- Check the package version and Chrome/Edge SHA-256 values in `build/release-report.json`, `build/chrome.zip.sha256`, and `build/edge.zip.sha256`. The release verifier confirms that both browser packages contain the same MV3 files and that both ZIP files match byte for byte. It also includes the GPL-3.0-only license and corresponding source archive.
- Confirm the current store fees and account requirements in the official registration flow. Chrome requires a one-time fee; Edge developer registration is currently free. Neither account has been registered by this repository workflow.
- Do not publish the GitHub Release, Pages site, or store submission until the owner approves those external actions.
