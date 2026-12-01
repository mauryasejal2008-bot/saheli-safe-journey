# Dashboard polish

## What changes
- Add a persistent branded top header with the NIRBHAYA 360 shield mark and a profile button that keeps the existing editable-name flow.
- Recompose the home dashboard into a premium safety overview: greeting and readiness summary, prominent Smart SOS, live Journey Guardian status, AI Safety Companion, Nearby Help, Community Safety, and Trusted Circle access.
- Keep every card linked to its existing module and preserve all stored contacts, journeys, chats, reports, SOS behavior, and labels for simulated features.
- Refine the bottom navigation with clearer active states, safe-area spacing, accessible labels, and a distinctive central SOS action.
- Add restrained entrance, press, and status animations using the existing dark navy and violet design tokens, with reduced-motion support.

## Technical approach
- Update `src/routes/index.tsx`, `src/components/app/AppShell.tsx`, and `src/styles.css`; do not rebuild or replace module logic.
- Reuse `useLocalStore` for live profile, journey, and contact summaries.
- Keep route metadata and all existing routes intact.

## Verification
- Run the existing routing tests and inspect the preview build log.
- Exercise the dashboard in a mobile browser: edit the profile, open every dashboard card and bottom-nav destination, and check an active-journey summary.
- Review mobile and wider layouts for overflow, overlap, readable contrast, and working navigation.
