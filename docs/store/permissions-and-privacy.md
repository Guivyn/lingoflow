# Permissions and privacy disclosures

## Single purpose

LingoFlow helps users read foreign-language webpages and captioned videos by presenting translations alongside the original text.

## Manifest permissions

| Permission | Current use | Store explanation |
| --- | --- | --- |
| `storage` | Saves language choices, site rules, display preferences, provider settings, prompts, API keys, and onboarding status in the extension's local storage. | Save the settings needed to provide and personalize translation features. |
| `tts` | Uses the browser's text-to-speech API for supported read-aloud actions. | Speak text when the user requests a supported read-aloud action. |
| `contextMenus` | Adds translation and selection actions to the browser context menu according to the user's menu settings. | Offer translation actions from the browser's right-click menu. |
| `scripting` | Injects extension resources into the active page and the main page world for translation and supported YouTube caption capture. | Run the translation interface and caption capture in the page where the user uses LingoFlow. |
| `declarativeNetRequest` | Applies user-configured rules that remove restrictive response headers or adjust an extension request header for selected domains. | Apply user-configured compatibility rules to translation requests and selected sites. |
| `declarativeNetRequestWithHostAccess` | Allows those dynamic request rules to use the host access granted for the matching domain. | Scope configured request rules to the site's granted host access. |
| Host access `<all_urls>` | Matches pages where the user may translate text, use selection lookup, apply a site rule, or run a configured provider endpoint. The content script declares `<all_urls>` and `file://*/*`. | LingoFlow needs access to webpages where the user chooses to use translation. The extension reads relevant page content for its reading features; it sends text to a configured provider only when a translation or lookup action runs. |

All listed permissions and host access are present in the current manifest and have active feature use. No additional permission is needed for the product site or static demo.

## Data handling

- **Page content:** Relevant text is read in the browser for translation. Page title, description, video title, or nearby context may be included when used by a configured prompt.
- **Page address:** The current address is read locally to match site rules and the blacklist. Standard provider requests do not automatically include the full page URL.
- **Selection and captions:** Selected text and supported YouTube caption text are sent to the configured translation or dictionary provider when the user enables that feature.
- **Provider settings and API keys:** Stored in local extension storage and sent to their configured endpoint with the corresponding request. LingoFlow does not claim additional encryption for locally stored keys.
- **Built-in Google2 route:** Includes a publicly distributed upstream client key in the packaged extension and sends it to Google's translation endpoint with requests. This is not a user's personal API credential; the upstream project's public integration documentation describes the route and key.
- **Translation cache:** Browser `CacheStorage` keeps translation responses and metadata. The default expiry is seven days with a 2,000-entry cap. The user can clear it or change the limits in Options.
- **Network recipients:** The selected built-in provider, dictionary/suggestion service, or user-configured endpoint receives the request needed for its feature. Each provider controls its own retention and processing.
- **Project telemetry:** The extension does not include a LingoFlow account system, analytics, advertising, or telemetry and does not send page content to a LingoFlow-hosted translation backend.

Custom prompts and user-authored request hooks can change request contents and destinations. Users should review those settings and the receiving provider's terms before use.

## Store privacy form summary

Use these statements when completing the current Chrome Web Store or Edge Add-ons privacy forms:

- **Purpose:** User-facing webpage translation, selection lookup, and supported video-caption translation.
- **Sale or advertising:** No sale of user data and no advertising use.
- **LingoFlow-operated collection:** No account, analytics, telemetry, or LingoFlow translation backend.
- **Third-party transmission:** Translation text, selected text, captions, optional context, and the configured API credential are sent to the endpoint selected for the active feature.
- **Remote code:** The extension executes its packaged code; it does not load executable code from a remote server.
- **Privacy policy:** `https://guivyn.github.io/lingoflow/privacy/?platform=chrome` or `https://guivyn.github.io/lingoflow/privacy/?platform=edge`.

The policy pages and Pages workflow are local deliverables. The URLs become publicly accessible after the repository owner enables and runs GitHub Pages.
