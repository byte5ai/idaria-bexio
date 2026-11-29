# Changelog

## 0.4.0

<!-- rebrand-keep:start -->
### Product rename omadia -> idaria

- The plugin id is now `@idaria/integration-bexio` (was `@omadia/integration-bexio`). Hard cut, no alias for the old id. The peer dependency and the bundler external are `@idaria/plugin-api`.
- `scripts/publish.mjs` defaults to `https://hub.idaria.ai`; authors, homepage and repository point at idaria.
- `package-lock.json` is now committed (the repo had none).
<!-- rebrand-keep:end -->
- Unchanged: tools, services (`bexio.client`, `bexio.cache`), permissions, behaviour. The plugin persists nothing (no SQL, memory, or vault key named after the plugin).

## 0.3.0

- Manifest: every tool (`bexio_contacts`, `bexio_invoices`, `bexio_quotes`, `bexio_orders`, `bexio_items`, `bexio_projects`, `bexio_get`) now has a `capabilities:` entry with `side_effects: read` (spec 2042 plugin boundary; the kernel reads tool effects from the manifest).
- `compat.core` is now `>=1.78.0 <2.0`.
- Audit: no model access, no persona/AGENT.md; all network goes through `ctx.http` (`api.bexio.com` allow-listed). No code change.
