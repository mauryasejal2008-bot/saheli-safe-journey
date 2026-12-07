# Saheli reliability review — 7 December 2026

## Changes made without rebuilding
- Preserved every existing route, branding, design, local data architecture and Cloud integration.
- Fixed SOS contact deselection: an empty selection now stays empty after refresh and activation; removed or ineligible recipients cannot be reselected implicitly.
- Used a keyboard-accessible, focus-managed countdown dialog with Escape cancellation and retained direct 112 links.
- Added editable SOS message details and explicit location inclusion; copy/share does not include coordinates when location permission is denied.
- Added shared validation for contact phone numbers, journey forms, private reports and stored safety records. Corrupt records fall back safely without overwriting stored originals.
- Removed side effects from React state updaters; synchronised mounted data consumers and made failed storage writes return failure without mutating state or claiming successful saving.
- Centralised journey reminders across navigation, serialised replacements, waited for notification-worker activation, and applied notification preferences to active journeys.
- Retained persistent absolute deadlines, recurring check-in recovery, extension, arrival and history; completed journeys cannot be modified through check-in/extension helpers.
- Journey sharing now includes destination, expected arrival and check-in deadline. Expired locations are omitted from new messages; already copied coordinates cannot be revoked and are not live tracking.
- Improved AI errors, preserved language selection, avoided submitting while composing regional-language text, removed unexpected autofocus, and stopped the chat form covering responses.
- Added Nearby Help loading and failure feedback, cleared obsolete results during searches, validated returned coordinates and kept map results unverified.
- Preserved private local reports, added whitespace validation to offline saving and prevented report text from changing during an AI request.
- Improved phone-sized header layout and kept notifications above bottom navigation.

## Automated checks
**45 tests passed in 7 files.** Covered all nine route matches, deadline persistence and recovery, sharing expiry, completed-journey invariants, recipient selection, contact/report/journey validation, corrupt stored data, multiple store consumers, Strict Mode, failed persistence, geolocation permission handling, language support, reminder capability and cancellation.

The platform's latest automatic build/typecheck reported **build OK**. No manual build was run because this project uses the platform build harness. `git diff --check` passed.

## Browser checks
Used isolated browser contexts with test-only local records, not the owner's saved records; no real emergency calls or SMS messages were sent.
- Added, edited, reloaded and deleted contacts; rejected an invalid phone; failed a storage write and confirmed the original contact remained saved.
- Confirmed/cancelled SOS, cancelled with Escape, activated after countdown, and verified zero deliberately selected recipients remained zero. Verified direct `tel:112` links without dialling.
- Copied actual prepared SOS details to the browser clipboard, verified the custom message and permitted captured coordinates, then verified location opt-out omitted coordinates.
- Started a journey, refreshed, changed pages and resumed without resetting the saved deadline; checked in, recovered an overdue journey, extended five minutes, completed and reloaded history.
- Exercised location granted/denied states using browser-controlled test geolocation; denied permission hid maps and coordinates.
- Tested controlled empty and failed map responses, retained retry actions and did not replace failures with samples.
- Created/retrieved a private report without AI; preserved unverified labels.
- Persisted Companion language, exercised a controlled network failure and retry state, verified emergency access, and separately received real nonempty AI replies.
- The browser accepted a real `showNotification` request while the home page was open; check-in closed the prior notification. This is browser acceptance, **not verified user receipt or guaranteed background delivery**.
- Checked all nine pages at 360px, 768px and 1280px widths: no horizontal overflow, one main region per page, unique app-specific metadata. No page runtime errors in the complete workflow run.

## Remaining limitations / external setup
- **SMS and contact delivery:** still user-controlled share/SMS handoffs. Provider-backed delivery and acknowledgements are not implemented or claimed. Require provider credentials, account credit, approved Indian sender/templates as applicable, authenticated sending endpoints and delivery-status callbacks.
- **Data:** contacts, journeys, chat and reports remain browser-local; no claim of encryption, account-scoped cloud storage or sync. Cloud configuration was preserved, not replaced or silently connected to these local records.
- **Background monitoring:** absolute deadlines survive refresh and app switching. Fully closed/suspended browser notification delivery requires a backend Web Push scheduler/subscription flow or native Android monitoring; physical-device verification remains outstanding.
- **Live Nearby Help:** the current public Overpass endpoint refused live requests during verification (HTTP 406); alternatives were also rate-limited. Error/retry and controlled valid/empty responses work. Live listing retrieval was **not verified**. Production needs a dependable permitted map-data service; no invented locations or replacement samples were added.
- **Verified places:** an authoritative maintained support-centre/help-point directory is still required. OpenStreetMap entries remain unverified.
- **Language:** existing 12-language core controls and preference persistence preserved; secondary copy is not fully translated and critical regional translations still need expert review.
- **Offline:** existing local data/instructions are available in an open app; there is no app-shell offline cache and unopened-page offline loading is not guaranteed.
- **Physical devices:** actual dialler/SMS handoffs, regional voices and Android lock-screen/background notification behaviour need device testing. No real emergency service was contacted.

Existing demo mode remains isolated and labelled; none of the verification claims above relies on demo success messages.