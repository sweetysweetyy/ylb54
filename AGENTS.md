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

- Contact cross-app links are owned by Biz Contacts in `biz_links`; its local allowlisted registry reads target records using the authenticated user's RLS client and never writes other apps' tables, so links do not couple their schemas or execution logic.
- The dashboard mounts the shared NotificationBell inside Cockpit's action column; other Laboratory views retain their topbar to keep notification behavior shared without reserving dashboard header space.
- Mount incoming Sendy mail alerts once at the root with account-scoped Realtime, deduplicated polling fallback and gesture-unlocked native Web Audio, so alerts survive cross-app navigation without dependencies or old-mail replay.
- Mackenzy templates use a versioned code catalogue and a deterministic native runner; store configuration in existing trigger config, not generated prompts, so installation needs no schema changes and AI cannot choose tools.
- Template schedules are computed in the installation timezone; durable compare-and-swap state leases and per-action pending markers prevent concurrent or uncertain writes from replaying.
- Smart Teams template tools (`sttemplates__*`) join autonomyCatalog and are dispatched in the runner via runTemplateTool, because installTemplate validates actions against that catalogue.
