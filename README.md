# OFW Browser — Home Dashboard

**Short description:** An OFW-focused dashboard with destination-country services, money tools, local budgeting, and on-demand safety checks.

## Features

- Manila and destination-country time, official labor resources, and Philippine OFW support links.
- A categorized directory of Philippine government, OFW support, benefits, travel, education, and public-service websites.
- Indicative exchange rates, PHP conversion estimates, and a three-offer remittance comparison for final PHP received, rate, fee, delivery estimate, and payout method.
- Categorized remittance links for international, Middle East, and OFW-focused services, with a prominent warning about verified recipients and investment scams.
- Optional local budget profiles with passphrase-encrypted budget entries.
- User-requested page checks for common scam red flags and possible language mismatches.
- Local pre-signing contract and recruitment checks, including English screenshot OCR with bundled Tesseract files; contract text and images are not uploaded or saved.
- A news page with attributed, shortened RSS headlines and publisher-provided descriptions grouped by topic; stories are not AI-generated or verified.
- A separate directory of official social and messaging service links, with an online-safety reminder.
- Dark theme, adjustable text size, and shortcuts to dashboard sections.
- Sticky navigation and a compact back-to-top control on the dashboard and resource pages.

## Demo

Visit the [OFW Home demo website](https://iamaer4fa.github.io/ofw_browser/).

## Release notes

### 0.6.0 — December 29, 2026

- Added lightweight local URL checks for brand lookalikes, commonly abused TLDs, and unusually complex addresses, alongside existing message red-flag checks.
- Added a local pre-signing contract checker for passport retention, rest days, placement fees, deductions, employer-covered expenses, recruiter license details, and an optional user-entered salary comparison.
- Added local recruitment-pattern and high-risk location reminders plus offline English OCR for contract and recruiter screenshots.
- Kept checks on-device: no pasted text or URLs are sent to an online reputation service. This release does not query live threat databases.

### 0.5.2 — December 28, 2026

- Improved the Scam & spam check to detect authority impersonation combined with unexpected funds claims and requests for personal identity information.
- Added detection for unsolicited compensation, grant, relief, and payout claims, including payout messages that direct users to personal free-email accounts.
- Added explicit disclaimers requiring independent verification and due diligence, clarifying that the check is not foolproof, and stating that the developer is not responsible for loss or damages arising from use of the tool or decisions based on its results.
- Made the dashboard and toolbar disclaimers prominent and added required checkbox acceptance before either scam check can run.

### 0.5.1 — December 28, 2026

- Moved Money Transfer Services above Compare remittance quotes.
- Made Compare remittance quotes collapsed by default and expandable with its accessible disclosure control.
- Moved the transfer estimate inside the Compare Quotes disclosure so the estimate and quote form expand together; added per-offer indicative PHP equivalents with above/below differences.
- Added separate navigation shortcuts for Money Transfer Services and Compare Quotes.
- Highlighted the active in-page navigation target with a gold border.
- Made Display Settings close on outside click or Escape.

### 0.5.0 — December 26, 2026

- Added a Philippines news page with topic-grouped, publisher-attributed RSS headlines and short publisher-provided descriptions from Inquirer, Rappler, and Philstar.
- Added a separate directory of social and messaging links, including Facebook, Messenger, Instagram, TikTok, X, Threads, Viber, and WhatsApp.
- Expanded the government-services directory with categorized links for employment, OFW welfare, benefits, consular services, travel, returning OFWs, government information, and education.
- Added return-to-top controls to the news and social pages, consistent with the dashboard.
- Fixed the release ZIP packaging so the news and social pages are included at the extension root beside `manifest.json`. Updated Firefox and Edge reload/reinstall guidance.
- Updated the demo website to display the current extension version.

News excerpts are not generated or verified by the extension. Check publishers' current RSS reuse and attribution terms before distribution. Firefox for Android can open the dashboard from the add-on popup but does not support this extension's automatic new-tab override.

## Privacy and safety

There is no online account, analytics, or developer-operated user-data server. Preferences, destination selection, and cached rates stay in the browser profile. Budget entries are encrypted locally; the passphrase is not stored or sent. Older budget data may remain unencrypted until migrated. Exchange-rate requests go to `open.er-api.com`; opening the news page requests publisher RSS feeds from Inquirer, Rappler, and Philstar. Those services may receive standard connection metadata. Searches entered on the dashboard are sent to Google. Third-party sites have their own privacy practices; optional referral links may earn the author a commission or reward at no extra cost.

Page, pasted-message, contract, and screenshot OCR checks run locally. They do not upload or persist submitted text or images; OCR uses bundled English Tesseract assets with its persistent cache disabled. Personal details matching common labels and phone numbers are masked in memory; email local-parts are masked while the provider domain remains for scam-pattern matching. Contract and recruitment results are heuristic prompts, not legal advice or proof of fraud. There is no universal offline DMW salary minimum; users must verify the applicable amount for the exact country and role. Quote results use only details entered by the user; they are not live prices or recommendations. News is requested from the selected publishers' public RSS feeds when the news page opens; publisher reuse terms can change and should be checked before public distribution. Provider links open third-party sites, and the dashboard cannot confirm a recipient's identity or make an investment safe. Page checks are heuristic warnings, not antivirus or a guarantee that a page is safe.

## Source and testing

The extension uses its readable HTML, CSS, and JavaScript files directly. There is no build, bundling, minification, transpilation, or templating step. The runtime files are:

- `manifest.json`
- `newtab.html`, `newtab.js`, `news.html`, `news.js`, `social.html`, `resource-pages.js`, `styles.css`, `scam-check.js`, `contract-check.js`, `local-ocr.js`, `budget-crypto.js`
- `popup.html`, `popup.js`, `popup.css`
- `vendor/tesseract/` (bundled OCR runtime, English model, and licenses)
- The three PNG files under `icons/` referenced by the manifest

Run all focused tests with `node --test tests/*.test.js`. Validate JavaScript syntax with `node --check newtab.js`, `node --check news.js`, `node --check resource-pages.js`, `node --check scam-check.js`, `node --check contract-check.js`, and `node --check local-ocr.js`.

## Updating an installed extension

The dashboard links to `news.html` and `social.html` as pages inside the extension. Keep both files at the extension root beside `manifest.json` in every ZIP/XPI; they do not need `web_accessible_resources` because navigation starts from another extension page. If Firefox shows “File not found” for `moz-extension://…/news.html` or `social.html`, the installed package is missing those files or is an older build—the link has resolved, but that package cannot serve the page.

- **Edge unpacked install:** open `edge://extensions` and select **Reload** for the extension loaded from this `browser_extension` folder. For a store package, upload and install an updated ZIP containing both pages at its root.
- **Firefox temporary install:** open `about:debugging#/runtime/this-firefox` and reload the temporary add-on from this folder's `manifest.json`.
- **Firefox signed install:** create a new versioned package with both pages at its root, submit it to AMO, then install the newly signed XPI. Editing the local source folder does not update an already installed XPI.

### OCR reports a WebAssembly content security policy error

The extension's `manifest.json` must include `'wasm-unsafe-eval'` in the `script-src` directive for local OCR. If OCR reports a WebAssembly CSP error, reload the unpacked extension from this folder (`chrome://extensions`, `edge://extensions`, or `about:debugging`) and reopen the extension page. For an installed signed/store build, install a package containing the current manifest. Run OCR from the extension page, not from a web-server preview: an HTTP page has its own CSP and does not inherit the extension manifest's policy. Do not loosen the policy with `'unsafe-eval'`.

## Browser notes

- **Chrome and Edge desktop:** Load the extension directory as an unpacked extension, or package the runtime files listed above. The news page fetches only the three named publishers' RSS feeds.
- **Firefox desktop:** Use **Load Temporary Add-on** in `about:debugging` for local testing. Public Firefox releases require an AMO-signed add-on.
- **Firefox for Android 142+:** Install the signed add-on and open the dashboard from its extension popup. Firefox Android does not support this extension's automatic new-tab override.
- **Chrome for Android and iOS browsers:** This extension package is not supported there. A separate mobile web app or platform-specific wrapper would be needed.
