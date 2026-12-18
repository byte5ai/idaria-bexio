# Changelog

## 0.5.0

- Breaking: follows the kernel's glossary code names (byte5ai/idaria#2978). `compat.core` is `>=2.4.0 <3.0`, so this version installs only on idaria kernel 2.4 or later in the 2.x line; a 1.x kernel refuses it. No source change.
- Build: `@idaria/plugin-api` comes from npm as the exact devDependency `2.4.0` (ADR 0405 in byte5ai/idaria); no kernel checkout is needed any more. The lower bound of `compat.core` equals that devDependency; the packaging script fails if the two differ.
- Texts use the words of the binding idaria glossary (`docs/terminology.md` in byte5ai/idaria): the manifest description says "integration" instead of "connector", the README says "kernel" and "idaria Hub", `scripts/publish.mjs` prints "source before/after". The web interface for administrators is called "idaria Admin" in these texts (was "admin UI", "web UI", "web-ui").
- Rollout: publish to the idaria Hub only after the target instances (idaria.byte5.net included) run kernel 2.x.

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
