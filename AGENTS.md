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

## ClassMate architecture

- Use TanStack Start route files for each screen, with teacher-only pages under the client-gated `_authenticated` layout; this prevents SSR from treating browser-held sessions as missing.
- Keep authenticated reads and validated writes in `src/lib/classmate/data.functions.ts` and query options shared across teacher pages; server authorization and row-level security remain authoritative.
- Store separate relational teacher-owned entities with composite ownership foreign keys and database validation triggers; browser controls alone cannot enforce limits or cross-teacher isolation.
- Keep demo records separate from persisted teacher records and explicitly labeled; real dashboards must calculate all figures from the authenticated workspace.
- Keep styling and visual tokens in `src/styles.css`, with shared buttons and Lucide controls; this keeps the dashboard consistent across screens.
