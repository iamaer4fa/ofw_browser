# OFW Browser — Home Dashboard

**Short description:** An OFW-focused dashboard with destination-country services, money tools, local budgeting, and on-demand safety checks.

## Features

- Manila and destination-country time, official labor resources, and Philippine OFW support links.
- Indicative exchange rates, PHP conversion estimates, and a three-offer remittance comparison for final PHP received, rate, fee, delivery estimate, and payout method.
- Categorized remittance links for international, Middle East, and OFW-focused services, with a prominent warning about verified recipients and investment scams.
- Optional local budget profiles with passphrase-encrypted budget entries.
- User-requested page checks for common scam red flags and possible language mismatches.
- Dark theme, adjustable text size, and shortcuts to dashboard sections.
- Sticky feature navigation with a compact back-to-top button after scrolling or selecting a section.

## Demo

Visit the [OFW Home demo website](https://iamaer4fa.github.io/ofw_browser/).

## Privacy and safety

There is no online account, analytics, or developer-operated user-data server. Preferences, destination selection, and cached rates stay in the browser profile. Budget entries are encrypted locally; the passphrase is not stored or sent. Older budget data may remain unencrypted until migrated. Exchange-rate requests go to `open.er-api.com`, and searches entered on the dashboard are sent to Google. Third-party sites have their own privacy practices; optional referral links may earn the author a commission or reward at no extra cost.

Page checks and remittance quote comparisons run locally in the open dashboard. Quote results use only details entered by the user; they are not live prices or recommendations. Provider links open third-party sites, and the dashboard cannot confirm a recipient's identity or make an investment safe. Page checks are heuristic warnings, not antivirus or a guarantee that a page is safe.

## Source and testing

The extension uses its readable HTML, CSS, and JavaScript files directly. There is no build, bundling, minification, transpilation, or templating step. The runtime files are:

- `manifest.json`
- `newtab.html`, `newtab.js`, `styles.css`, `scam-check.js`, `budget-crypto.js`
- `popup.html`, `popup.js`, `popup.css`
- The three PNG files under `icons/` referenced by the manifest

To test the budget encryption helper, run `node --test tests/budget-crypto.test.js`. This test does not generate extension files.

## Browser notes

- **Chrome and Edge desktop:** Load the extension directory as an unpacked extension, or package the runtime files listed above.
- **Firefox desktop:** Use **Load Temporary Add-on** in `about:debugging` for local testing. Public Firefox releases require an AMO-signed add-on.
- **Firefox for Android 142+:** Install the signed add-on and open the dashboard from its extension popup. Firefox Android does not support this extension's automatic new-tab override.
- **Chrome for Android and iOS browsers:** This extension package is not supported there. A separate mobile web app or platform-specific wrapper would be needed.
