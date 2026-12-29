# Privacy Policy — OFW Browser — Home Dashboard

Last updated: 2026-12-29

OFW Browser — Home Dashboard provides Manila and destination clocks, indicative exchange rates, a remittance estimate and user-entered quote comparison, local budget tracking, on-demand scam and language-mismatch checks, display preferences, Philippine news briefs, social-platform links, and links to local labor and Philippine OFW services.

## Information and local storage

The extension does not send user data to the author, operate an analytics service, or use a server for user data. The selected work destination, display theme, text-size preference, and exchange-rate cache are stored in the browser's local extension storage.

The budget tracker is optional and uses a local username and passphrase profile; it does not use email, cloud authentication, or SQLite. The username and a random encryption salt are stored locally as profile metadata, so use a nickname rather than a real name or email. Budget targets, expense categories, amounts, optional notes, and timestamps are encrypted before being stored. The passphrase is used locally to derive the encryption key; the extension does not save or transmit it, and it cannot be reset. A temporary unlock key is held in the browser's memory-backed session storage and cleared when the browser session ends or the user locks the budget. Budget details are decrypted in extension memory only while the profile is unlocked. Profiles belong to this browser profile and do not sync to other devices.

When an existing plaintext budget is present, creating the first local profile encrypts and migrates it, then removes the old storage entry. If the old entry cannot be removed, the extension reports that and does not open the budget until cleanup succeeds. A forgotten passphrase means the encrypted budget cannot be recovered. Encryption protects stored budget contents against someone who only obtains a copy of the extension's local data, but cannot protect the budget while unlocked or from malware, a compromised operating system, or software that can inspect the running browser or capture the passphrase. Local data can still be copied; copied budget contents remain encrypted. This is passphrase-based encryption, not a hardware- or identity-bound key: anyone with a copy of the encrypted data and the passphrase can unlock it elsewhere.

Budget entries remain until removed, cleared in the dashboard, the local profile is deleted, browser extension data is cleared, or the extension is uninstalled.

The browser's time zone is used on-device for a best-effort work-country guess; time zones can be shared by multiple countries or regions, so the user can change the destination manually. The extension does not access GPS or use an IP-based location lookup.

Pasted message text is checked locally and is not stored. When the user opens the toolbar menu and explicitly selects “Scan this page,” the extension reads visible page text, the page's declared language, and up to 40 links from that page to run local red-flag and approximate language-mismatch checks. Page text, language metadata, and links are not saved or transmitted. The language check uses local heuristics; a mismatch is only a caution, not evidence of fraud. A pasted URL alone does not reveal the page's language. Restricted browser pages cannot be scanned.

Contract text and selected screenshot images are also checked only in the open extension page. Screenshot OCR uses bundled Tesseract.js files and an English trained-data file, runs in a local web worker, and has persistent OCR caching disabled. Text and images are not uploaded or written to extension storage. Before matching contract rules, the extension masks common labeled identity/contact fields and phone-number patterns in memory; it masks email local-parts while keeping the provider domain for local recruitment-scam detection. This heuristic may not recognize every personal detail, so avoid including sensitive information where possible. OCR is English-only and can misread images. The contract checker does not verify a recruiter or determine legal compliance. DMW salary requirements vary by destination and job, so any comparison minimum must be entered by the user from a current official source.

The remittance amount and manually entered provider quote details (exchange rate, fee, recipient PHP amount, delivery estimate, and payout method) are used only in the open dashboard to calculate an indicative conversion and compare the entries. They are not saved or included in network requests. Comparison results are based only on what the user enters; they are not live provider prices or recommendations.

## Philippine news feeds

When you open the news page or choose **Refresh news**, the extension requests public RSS feeds from Inquirer (`newsinfo.inquirer.net`), Rappler (`www.rappler.com`), and Philstar (`www.philstar.com`). The requests do not include your search history, location, selected work destination, or other user-entered information. The publishers may receive ordinary connection metadata, such as your IP address, under their own privacy practices. The extension displays publisher headlines and short feed descriptions, grouped by simple topic matching; it does not generate summaries, save feed content, or verify stories. Opening a story takes you to the publisher, which then handles that request under its own terms.

The social-links page is static. A platform receives a normal browser request only if you choose to open its link. The extension does not send your social-media messages, account details, or activity to those services.

When you submit a non-URL in the dashboard search field, your search query is sent to Google through a normal browser navigation so Google can return results. The extension does not save the query; Google's own privacy terms apply. Opening a URL, news story, or one of the dashboard's external service links also sends a normal browser request to that destination.

## Exchange-rate service

To display current indicative rates, the extension requests public exchange-rate data from `https://open.er-api.com/v6/latest/PHP`. The request does not contain a remittance amount or other user-entered information. The service may receive standard connection metadata, such as an IP address, and process it under its own privacy practices. The extension uses a locally cached response when available.

## Links to other services

The dashboard links to third-party remittance providers, host-country labor agencies, and Philippine government and OFW service websites. Some routes through Coins.ph may involve cryptocurrency conversion; review the provider's terms and route details before proceeding. The dashboard also includes a Wise referral link and a Remitly referral link intended for business transfers only. When you choose an external link, the destination provider receives the usual connection information and its own privacy terms apply. Referral or campaign parameters may identify the referral source. The author may earn a commission or referral reward where offered; any eligible reward helps fund extension development and does not change the extension's estimates. The extension does not receive transfer amounts or payment details.

## Data sharing, retention, and deletion

We do not sell or share locally stored extension data. “Clear this month” and each current-month expense's “Remove” button remove those entries. “Delete local profile” deletes that profile and its encrypted budget. Older entries remain in local extension storage until removed, the profile is deleted, extension data is cleared in browser settings, or the extension is uninstalled.

## Changes to this policy

This policy will be updated if the extension's data practices change. The date above identifies the most recent revision.

## Contact

For privacy questions, contact the developer through the [project's GitHub issue tracker](https://github.com/iamaer4fa/ofw_browser/issues). Please do not include personal or sensitive information in a public issue.
