# Chrome Web Store Listing — OFW Browser — Home Dashboard

> Last Updated: 2026-12-28

## Store Listing

**Extension Name**

OFW Browser — Home Dashboard

**Short Description**

A new-tab dashboard for OFWs with local services, money tools, Philippine news, social links, and on-demand scam checks.

**Detailed Description**

Keep a little piece of home close, wherever work takes you. OFW Browser — Home Dashboard brings Manila time, work-country labor resources, Philippine OFW services, money tools, adjustable text size, light/dark themes, and practical safety checks together on every new tab. Eight icon-led quick links beneath the search header stay available as you scroll and take you straight to exchange rates, transfer comparisons, safety checks, budgeting, OFW support, official services, Philippines news, and social links. A compact **Top** button appears after scrolling or selecting a feature link. Use Ctrl+K or Command+K to focus the web search bar.

Open the news page for current headlines and short publisher-provided descriptions from Inquirer, Rappler, and Philstar, grouped by topic. The extension does not generate or verify news summaries; follow the source link to read the full story. A separate social-links page collects official links for Facebook, Messenger, Instagram, TikTok, X, Threads, Viber, and WhatsApp, with a reminder to protect account details and verify unexpected requests.

Check the current time in Manila and your work destination. When both use Manila time, the dashboard shows one clock instead of repeating it. The dashboard makes a best-effort country guess from your device time zone; choose or change your destination whenever needed. For supported destinations, open the local labor agency alongside Philippine Embassy, DMW, and OWWA support. Search the compact exchange-rate table by currency code or name, see popular currencies highlighted, and estimate a conversion to pesos.

Compare up to three remittance quotes for the same sending amount. Record the provider's quoted exchange rate, fee as displayed, final PHP amount the recipient gets, estimated delivery time, and payout method; the comparison ranks only the user-entered final PHP amounts and does not fetch live provider offers. Browse links grouped into popular international services, Middle East remittance, and OFW-focused or Philippines services. Coins.ph may involve crypto conversion on some routes; verify fees, route, risk, and eligibility. EEC International is listed without an external link because an official URL could not be independently confirmed. A prominent reminder warns users to send only to independently verified people they know and to avoid strangers or guaranteed high-return investment offers. Track a monthly spending target and expenses in an optional local budget profile protected by a passphrase. Earlier budget data is migrated and encrypted when the first profile is created. No email or cloud account is required; the passphrase is not saved, and a forgotten passphrase cannot be recovered. For a quick safety check, paste a suspicious message in the dashboard, or click the extension toolbar icon and choose “Scan this page” to check visible text, the page's declared language, and up to 40 links on the current page. An unfamiliar language compared with English, Filipino languages, and the selected work-country language is a caution—not proof of fraud. This language check is approximate; the URL alone cannot disclose a page's language. The overall check looks for common red flags; it is not antivirus, does not use live threat intelligence, and cannot prove a message or page is safe.

Your destination, display preferences, and exchange-rate cache stay in local browser storage. Budget targets and expenses are encrypted locally and are available only after unlocking the local profile in that browser profile; they do not sync to other devices. The optional username and encryption salt are stored locally, but the passphrase is not saved or transmitted. Losing the passphrase means the budget cannot be recovered. A page check runs only after you request it; page text, language metadata, links, remittance amounts, and provider quotes are not sent or saved by the extension. Country detection uses the device time zone and may be wrong; it does not access GPS or contact a location service. Exchange-rate updates contact open.er-api.com, which may process standard connection metadata under its own policies. Opening provider, government, or labor-service links takes you to third-party sites with their own privacy terms.

Transfer-service links are optional. Some are referral links; the author may earn a commission or reward where offered, helping fund the free extension. The Wise link is a referral link; the Remitly referral link is for businesses, not individual family transfers. The user-entered quote comparison is not a live price feed or recommendation. Verify the provider's current rates, fees, payout availability, recipient details, and eligibility before sending money. Transfer only to people whose identity you have independently confirmed; be wary of strangers and promises of guaranteed or unusually high investment returns.

**Category**

Productivity

**Single Purpose**

Provides overseas Filipino workers with a personal new-tab dashboard for destination-country and Philippine support, money planning, local scam awareness, Philippine news, and social links.

**Primary Language**

English

## Graphics & Assets

| Asset | Dimensions | Status | Filename |
|-------|-----------|--------|----------|
| Store Icon | 128×128 PNG | ✅ Ready | `icons/icon-128.png` |
| Screenshot 1 | 1280×800 or 640×400 | 🟡 Needs update | Refresh the dashboard screenshot to show the compact search header, quick links, time zones, and searchable exchange-rate table |
| Screenshot 2 | 1280×800 or 640×400 | ⬜ Not created | Show exchange rates and the remittance estimator with a sample amount |
| Screenshot 3 | 1280×800 or 640×400 | ⬜ Not created | Show the Philippine services and support links |
| Small Promo Tile | 440×280 | ⬜ Not created | |
| Marquee Promo Tile | 1400×560 | ⬜ Not created | |

The store and extension icons are present at 16×16, 48×48, and 128×128 PNG sizes. Refresh store screenshots after final visual review to show the current dashboard, country-specific services, budget tracker, and toolbar scanner.

## Permissions Justification

| Permission | Type | Justification |
|------------|------|---------------|
| `storage` | permissions | Stores the user's chosen work destination, theme and text-size preferences, and cached exchange rates in the browser profile. If the user opts into budgeting, it also stores the local profile metadata and encrypted budget records; temporary unlock material is kept in browser-session storage. The extension does not sync this information to a cloud account. |
| `activeTab` | permissions | Grants temporary access to the current page only after the user opens the extension and requests **Scan this page**. The extension does not continuously monitor tabs or request standing access to websites. |
| `scripting` | permissions | Runs a one-time read on the active page after the user's scan request to collect up to 50,000 characters of visible text, the page's declared language, and up to 40 links. The extension analyzes this data locally and does not save or transmit it. |
| `https://open.er-api.com/*` | host_permissions | Requests public PHP-based exchange-rate data from open.er-api.com for the dashboard's indicative rates and conversion estimate. The request does not include the user's transfer amount, budget, or page contents; the service may receive ordinary connection metadata such as the IP address. |
| `https://newsinfo.inquirer.net/*` | host_permissions | Fetches Inquirer's public RSS feed only when the user opens or refreshes the Philippines news page; used to display attributed headlines and publisher descriptions. The feed request contains no user-entered data. |
| `https://www.rappler.com/*` | host_permissions | Fetches Rappler's public RSS feed only when the user opens or refreshes the Philippines news page; used to display attributed headlines and publisher descriptions. The feed request contains no user-entered data. |
| `https://www.philstar.com/*` | host_permissions | Fetches Philstar's public RSS feed only when the user opens or refreshes the Philippines news page; used to display attributed headlines and publisher descriptions. The feed request contains no user-entered data. |

## Privacy & Data Use

### Data Collection

The extension does not transmit user data to the developer, run analytics, or maintain a user-data server. Destination selection, display preferences, and cached exchange rates are stored in local extension storage. The optional local budget profile stores a user-chosen nickname and salt as metadata; users are asked not to enter real names or email addresses. Budget targets and expenses are encrypted before persistent storage. Earlier plaintext budget entries are migrated when the first profile is created and the legacy storage entry is removed before the budget is unlocked. A passphrase is processed locally to unlock the profile; the extension never saves or transmits it, and it cannot be recovered if forgotten. A derived unlock key is kept only in browser-session memory and removed on lock or browser shutdown. Budget details are decrypted in memory while unlocked. Profiles are scoped to one browser profile and do not sync. A user-requested page scan reads visible page text, declared language metadata, and up to 40 links locally; pasted messages are also checked locally. Scan inputs and remittance/provider quote amounts are not stored or transmitted.

The extension fetches public rates from open.er-api.com. The request contains no user-entered amount, account details, budget entries, provider quote details, or browsing data. When users open or refresh the news page, the extension requests public RSS feeds from Inquirer, Rappler, and Philstar. Those feed requests do not include user-entered data, but the publishers may receive ordinary connection metadata such as the requesting IP address. News feed contents are not saved; headlines and short publisher-provided descriptions are shown with source attribution and links, without generated summaries or verification. A search query submitted from the dashboard is sent to Google through a normal browser navigation. Users who open remittance, government, labor, news, or social-service links are subject to those sites' privacy practices; affiliate URLs may contain referral identifiers.

| Data Type | Collected by extension? | Transmitted by extension? | Purpose | Shared with third parties? |
|-----------|-------------------------|----------------------------|---------|---------------------------|
| Personally identifiable info | Yes, optional user-chosen local username only | No | Identify the local budget profile on this browser profile | No |
| Health info | No | No | Not used | No |
| Financial info | Yes, budget targets and expense details; encrypted at rest | No | Local budgeting; not used for lending or credit decisions | No |
| Authentication info | Passphrase is processed locally only; it is not retained | No | Derive the local encryption key and unlock the budget profile | No |
| Personal communications | No | No | Not used | No |
| Location | No | No | Destination is guessed from the device time zone or selected manually, then stored locally; GPS is not accessed | No |
| Web history | No | No | Not accessed | No |
| User activity | No | No | Not accessed | No |
| Website content | Read locally only after the user requests a page scan, including declared language metadata | No | Local red-flag and approximate language-mismatch checks; not saved | No |

### Data Use Certification

- [x] Data is NOT sold to third parties
- [x] Data is NOT used for purposes unrelated to the extension's core functionality
- [x] Data is NOT used for creditworthiness or lending purposes

## Privacy Policy

**Privacy Policy URL**

https://github.com/iamaer4fa/ofw_browser/blob/main/PRIVACY.md

## Distribution

**Visibility**: Public  
**Regions**: All regions

## Developer Info

**Publisher Name**: [Add publisher name]

**Contact Email**: [Add a monitored support email]

**Support URL / Email**: https://github.com/iamaer4fa/ofw_browser/issues

**Homepage URL**: [Add project homepage, if available]

## Version History

| Version | Date | Changes | Status |
| 0.6.0 | 2026-12-29 | Added local contract/recruitment red-flag checks, static high-risk location reminders, an optional same-currency salary comparison, and offline English screenshot OCR; user content is not uploaded or saved. Retained local URL heuristics; no live threat-feed lookup. | Draft |
| 0.5.2 | 2026-12-28 | Improved the Scam & spam check for authority impersonation, unexpected-funds or grant-payout claims, personal-data requests, and payout messages using personal free-email accounts; added prominent due-diligence, verification, non-foolproof, and developer-liability disclaimers plus required checkbox acceptance before dashboard or popup scans can run. | Draft |
| 0.5.1 | 2026-12-28 | Made Display Settings close on outside click or Escape; highlighted the active in-page navigation target; added separate navigation shortcuts for Money Transfer Services and Compare Quotes; moved the transfer estimate inside the Compare Quotes disclosure; moved services above the comparison; added per-offer indicative peso equivalents and above/below differences; made quote comparison collapsed by default with an accessible disclosure control. | Draft |
| 0.5.0 | 2026-12-26 | Added categorized Philippine government and public-service links; fixed release ZIP packaging to include the news and social pages at the extension root; documented reload/reinstall steps and updated the demo site's version and release-notes link. | Draft |
| 0.4.9 | 2026-12-25 | Prepared a corrected release package with the news and social pages at the extension root; clarified Firefox and Edge reload/reinstall steps. | Draft |
| 0.4.8 | 2026-12-25 | Added a topic-grouped Philippines news page with publisher-attributed RSS excerpts, a social-platform directory, narrowly scoped publisher host permissions, and return-to-top controls on resource pages. | Draft |
| 0.4.7 | 2026-12-25 | Added a compact back-to-top button after scrolling or using the sticky feature navigation. | Draft |
| 0.4.6 | 2026-12-25 | Added categorized remittance provider links, recipient and investment scam warning, and a three-offer quote comparison for rate, fee, recipient PHP, delivery, and payout method. | Draft |
| 0.4.5 | 2026-12-25 | Refined the dashboard with a compact sticky header and quick links, searchable exchange-rate table, consolidated Manila clock, and roomier currency selector; removed the direct-support link. | Draft |
| 0.4.4 | 2026-12-25 | Enabled Firefox for Android add-on compatibility and documented the mobile new-tab limitation and dashboard launch path. | Draft |
| 0.4.3 | 2026-12-25 | Restored feature icons and refined spacing in the quick-access navigation. | Draft |
| 0.4.2 | 2026-12-25 | Refined quick-access navigation for a cleaner, more usable dashboard on desktop and mobile. | Draft |
| 0.4.1 | 2026-12-25 | Added six responsive quick links that scroll to key dashboard sections. | Draft |
| 0.4.0 | 2026-12-25 | Added optional local budget profiles with encrypted budget storage, browser-session unlock, plaintext migration, and no-recovery disclosures. | Draft |
| 0.3.1 | 2026-12-25 | Added approximate page-language mismatch cautions, selectable system/light/dark themes, adjustable text sizing, and larger touch targets. | Draft |
| 0.3.0 | 2026-12-25 | Added local budget tracking, remittance quote comparison, referral and support links, and user-initiated local scam red-flag checks. Expanded destination currencies and browser compatibility guidance. | Draft |
| 0.2.0 | 2026-12-25 | Refreshed the OFW new-tab dashboard; added destination-country selection, local support links, and a remittance estimate. | Draft |

## Browser Compatibility

- **Google Chrome**: Manifest V3 new-tab override, storage, action metadata, and scoped host permissions are Chromium-compatible.
- **Microsoft Edge**: Uses Chromium extension APIs and the supported new-tab override. Load the folder through `edge://extensions` with Developer mode enabled; submit a ZIP through Microsoft Edge Add-ons Partner Center for store distribution.
- **Mozilla Firefox 140+ desktop / Firefox for Android 142+**: Uses the supported WebExtension APIs. Standard Firefox releases require Mozilla-signed add-ons; the development ZIP is not directly installable. Submit the package to [addons.mozilla.org](https://addons.mozilla.org/developers/) and install the signed XPI returned by AMO. The manifest declares Android support from 142, where Firefox supports the required data-collection declaration. Firefox for Android does **not** support [`chrome_url_overrides.newtab`](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/chrome_url_overrides), so the dashboard will not replace new tabs there; open the add-on action from Firefox's menu and use **Open OFW Home dashboard**. For desktop temporary testing, use `about:debugging#/runtime/this-firefox` and select `manifest.json`. The Gecko ID must be a stable, unique ID controlled by the publisher; avoid a personal email address because the ID is public package metadata. See MDN's [`browser_specific_settings`](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/browser_specific_settings) for the Android compatibility entry.

Country detection is inferred from the device time zone and can be wrong; users can always change the country manually. Country-specific labor links are provided for supported destinations; Philippine embassy, DMW, and OWWA links remain available for other locations. The user-initiated page scan is a local heuristic, not a guarantee or live threat-intelligence check; browser-internal and store pages may block access. The exchange-rate request needs an internet connection. If it fails, the dashboard uses a saved response when available; without one, the rate and estimate remain unavailable.

The dashboard layout adapts to narrow screens, but mobile browser extension support is platform-specific. Chrome on Android does not run Chrome Web Store extensions. Firefox for Android 142+ can install the signed add-on and open its dashboard from the add-on action menu, but Firefox Android does not implement this extension's automatic new-tab override; test the signed build on a device. iOS Chrome and Firefox cannot install this package. Safari on iOS supports Safari Web Extensions packaged inside an iOS app with Xcode and distributed through Apple's channels; this project does not yet include that wrapper or an iOS build. A standalone PWA is another route for browsers without extension support, but it would need HTTPS hosting and a web-compatible storage integration. Current tested compatibility claims remain desktop Chrome, Edge, and Firefox.

## Chrome Web Store Publishing Steps

1. Create a Chrome Web Store developer account in the [Chrome Developer Dashboard](https://chrome.google.com/webstore/devconsole) and complete the current account setup.
2. Confirm the manifest version, feature description, permissions, privacy disclosures, and support contact. Set a public, stable privacy-policy URL; the policy and dashboard disclosures must match.
3. Use the included 128×128 PNG store icon. Capture at least one current 1280×800 or 640×400 screenshot showing the actual extension UI, not a mockup; refresh additional screenshots if desired.
4. From the `browser_extension` directory, create a ZIP containing the runtime files only: `manifest.json`, `newtab.html`, `newtab.js`, `news.html`, `news.js`, `social.html`, `resource-pages.js`, `budget-crypto.js`, `styles.css`, `scam-check.js`, `contract-check.js`, `local-ocr.js`, `popup.html`, `popup.js`, `popup.css`, the complete `vendor/tesseract/` directory, and the `icons/` PNGs referenced by the manifest. Keep `news.html` and `social.html` at the ZIP root beside `manifest.json`; exclude `CHROMEWEBSTORE.md`, `PRIVACY.md`, preview images, development files, and unrelated files.
5. Upload the ZIP in the dashboard, complete Store Listing, Privacy, and Distribution sections, then submit it for review. Review and publishing times vary; check the dashboard for status or requested changes.
6. Before each update, increase `version` in `manifest.json`, refresh listing/screenshots if needed, and upload a new ZIP.

Chrome Web Store details: [publish an extension](https://developer.chrome.com/docs/webstore/publish) and [prepare an extension](https://developer.chrome.com/docs/webstore/prepare).

## Microsoft Edge Add-ons Publishing Steps

1. Load the extension in `edge://extensions` with Developer mode enabled and test the new-tab dashboard, toolbar page scan, storage, and exchange-rate fallback.
2. Create a Microsoft Edge Add-ons developer account in [Partner Center](https://partner.microsoft.com/dashboard/microsoftedge/public/login) and complete publisher verification.
3. Create a ZIP from the same runtime files listed above, then submit it through Partner Center. Keep `manifest.json` at the ZIP root and include the unpacked `vendor/tesseract/lang/eng.traineddata` model; do not add nested archives such as `.gz` files. Exclude `README.md` and `PRIVACY.md` from the upload ZIP. Complete the listing, privacy/data-use declarations, screenshots, support contact, and review questionnaire.
4. Address review feedback and publish when approved. For later updates, increment `manifest.json`'s version and submit an updated package.

Official instructions: [Publish a Microsoft Edge extension](https://learn.microsoft.com/en-us/microsoft-edge/extensions/publish/publish-extension).

## Mozilla Firefox Add-ons Publishing Steps

1. Set a stable, unique Gecko ID controlled by the publisher before first signing. Avoid a personal email address; changing the ID after release creates a different add-on.
2. For desktop local testing, open `about:debugging#/runtime/this-firefox` → **Load Temporary Add-on** and select `manifest.json` (not the ZIP). This temporary installation is removed when Firefox closes.
3. For a normal Firefox release, do not install the unsigned ZIP from `about:addons`; Firefox rejects it by design. Create an AMO developer account, submit the package through the AMO Developer Hub, complete the listing and data-collection disclosures, and request signing. Choose a public listing or self-distribution (unlisted); both require Mozilla signing.
4. Install or distribute the signed `.xpi` produced by AMO. Renaming the unsigned ZIP to `.xpi` does not sign it. Confirm the archive includes `news.html` and `social.html` beside `manifest.json`; uploading an updated XPI is required to update an existing installation. For Android, keep the `gecko_android` minimum version in the manifest and test the signed add-on in Firefox for Android; open the dashboard from the add-on action because Android does not support this extension's new-tab override.
5. Test the signed XPI in a clean Firefox profile before publishing. Confirm the desktop new-tab page, the Android action/dashboard path, and user-initiated page scan work; restricted pages should fail gracefully.

Official instructions: [Signing and distribution overview](https://extensionworkshop.com/documentation/publish/signing-and-distribution-overview/), [submit an add-on to AMO](https://extensionworkshop.com/documentation/publish/submitting-an-add-on/), and [Safari Web Extensions](https://developer.apple.com/documentation/safariservices/safari-web-extensions).

## Known Issues / Limitations

- Exchange rates are indicative and are not a promise of the rate available from any remittance provider.
- The local budget profile is not cloud authentication or a verified identity. Encryption is passphrase-based, not tied to a browser or hardware key; a copied encrypted record can be decrypted elsewhere if the passphrase is known. Encryption cannot protect data while the profile is unlocked or from malware or an operating-system-level compromise; copied encrypted data may also be subject to offline passphrase guessing.
- Review the news publishers' current RSS reuse and attribution terms before public distribution. The extension displays short feed descriptions with source links, but availability of an RSS feed alone does not grant a redistribution license.
- Publisher identity, monitored support contact, public privacy-policy URL, and current store screenshots must be completed before submission. The local privacy file is not itself a public policy URL.
- The current Gecko ID is an email address. Replace it with a stable, non-personal unique ID before first signing if you do not want that address exposed; changing it after release creates a different add-on.
