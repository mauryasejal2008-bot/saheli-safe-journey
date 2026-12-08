<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Saheli – Safe Journey rules
- All app data (contacts, journey, reports, chat) goes through `useLocalStore` in src/lib/store.ts — single swap point for Firebase/Cloud later.
- AI calls only in src/lib/ai.server.ts via @lovable.dev/ai-gateway (Gemini family, user requested); never call models from the client.
- Contact alerts are never claimed as delivered; device reminders are described by actual permission and scheduling capability, and all simulations are labelled DEMO MODE.
- Journey deadlines use persisted absolute timestamps; the dedicated notification worker has no app-shell cache because closed-browser delivery is not guaranteed.
- Never invent verified locations or phone numbers; nearby places come from OpenStreetMap labelled unverified, samples labelled DEMO MODE.
- Validate safety forms and persisted records through the shared client-safe schemas; corrupt data falls back safely and failed writes never mutate saved state.
- Keep a single journey reminder coordinator mounted in the app shell; serialise reminder replacements so navigation and rapid check-ins cannot leave outdated schedules.
- Supported language codes live only in src/lib/languages.ts; i18n, validation and AI import them (one place to add a language, guarded by a test).
