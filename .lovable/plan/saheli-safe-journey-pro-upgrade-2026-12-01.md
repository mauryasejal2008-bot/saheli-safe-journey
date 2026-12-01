# Saheli – Safe Journey pro upgrade

## Product and interface
- Rename the existing product to Saheli – Safe Journey while retaining its midnight navy/violet identity.
- Expand the current shell for phone, tablet, and desktop; add settings, permission indicators, safety tips, and clearer active-journey actions.

## Journey reliability
- Migrate the existing journey record compatibly to absolute deadline timestamps, journey duration, recurring check-ins, escalation delay, selected contacts, and last-known location.
- Add pure journey helpers and tests for countdowns, overdue detection, check-in reset, extension, completion, and resume behavior.
- Add real browser notification permission controls and a dedicated notification worker: OS-scheduled reminders where supported, otherwise best-effort reminders while the browser is running, plus overdue detection on resume.
- Clearly distinguish scheduled device reminders from limited fallback behavior; no claim of guaranteed closed-browser or native Android execution.

## Existing modules
- Dashboard: real location state, live countdown, check-in action, notification/location status, dynamic journey card, and practical safety tip.
- SOS: cancellation countdown, refreshable real location, 112 calling, contact shortcuts, copy/share actions, and an endable local emergency session.
- Trusted Circle: validation, primary contact, edit/delete confirmation, call and supported share actions.
- Nearby Help and Community: preserve OpenStreetMap data, expand real categories/actions, and mark all reports unverified.
- Companion: preserve the single on-device Gemini chat and add language selection plus actionable quick prompts.
- Settings/demo: persistent preferences, privacy and clear-data controls, and isolated demo storage with reset so demo data never mixes with real data.

## Verification and reporting
- Run focused journey/reminder tests and existing routing tests.
- Exercise journey start/reload/check-in/extend/overdue/arrival, SOS, contacts, settings, demo reset, and every navigation destination in a browser.
- Inspect phone, tablet, and desktop layouts and the preview build log.
- Finish with a precise capability report: working, partial, demo-only, and backend/native-dependent.

## Technical boundaries
- Continue using `useLocalStore`; no database migration or unnecessary replacement of application code.
- No app-shell offline cache. The dedicated worker handles notifications only.
- Keep AI on the existing server gateway and never invent locations, numbers, deliveries, or verified community claims.
