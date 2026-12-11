# Changelog

## Unreleased

- Breaking (0.5.0): follows the kernel's glossary code names (byte5ai/idaria#2978). `compat.core` is `>=2.0.0 <3.0`, so this version installs only on idaria core 2.x; a 1.x kernel refuses it. Builds against `@idaria/plugin-api` 2.0.0 (exact devDependency). No source change.
- Build: `@idaria/plugin-api` comes from npm as the exact devDependency `1.120.0` (ADR 0405 in byte5ai/idaria); no kernel checkout is needed any more.
- Texts use the words of the binding idaria glossary (`docs/terminology.md` in byte5ai/idaria): the manifest description says "integration" instead of "connector", the README says "kernel" and "idaria Hub", `scripts/publish.mjs` prints "source before/after". Prose only, no code name changed. The web interface for administrators is called "idaria Admin" in these texts (was "admin UI", "web UI", "web-ui").
- The manifest's `compat.core` is now `>=1.120.0 <2.0`, equal to that devDependency; the packaging script fails if the two differ.
- Rollout: the next published version installs only on idaria v0.271.1 or later. idaria.byte5.net runs v0.267, so publish to the idaria Hub only after its next update.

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
