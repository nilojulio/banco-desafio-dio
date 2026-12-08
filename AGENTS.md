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

## Project rules
- Bank data lives in `src/lib/bank/data.ts`; all calculations in `src/lib/bank/finance.ts`; chat answers in `src/lib/bank/assistant.ts` (keyword rules, no AI). Why: Etapa 2 swaps data.ts for a server-side Plaid backend without touching the UI.
- Never hardcode a total in UI or answers; compute it from finance.ts. Why: the spec forbids invented numbers.
- The BRL rate lives only in `BRL_RATE` (finance.ts). Why: one place to change it.
- Relative periods use `REFERENCE_DATE` from data.ts, never `new Date()`. Why: data is a fixed snapshot.
- Chat history is browser-only (localStorage, `src/lib/bank/history.ts`). Why: Etapa 1 has no backend.
- Reference totals are asserted in `src/test/bank.test.ts`; keep them passing.
