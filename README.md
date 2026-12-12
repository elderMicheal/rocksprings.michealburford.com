# Rock Springs Chronicles

Standalone production website: https://rocksprings.michealburford.com/.

## Independence

This site owns its React application, Cloudflare Worker, public reading releases, map/scene assets, and build/deploy lifecycle. Draftworks/Writing Monitor are separate systems; only an optional non-blocking presentation widget or ordinary external link is allowed. No live publication API, automatic manuscript imports, cross-repository checkout, or shared publishing state.

The current website-owned release is `src/content/site-publication.json`. It starts empty, matching the current public catalog. The historical generated package remains for tests and reviewed map provenance only; do not republish it without explicit approval. The same-origin API and bundled fallback both use the site release.

## Development

Node 22.12+; `npm ci`, `npm run types`, `npm run check`, `npm run boundary:check`, `npm run content:check`, `npm run public:check`, `npm run test`, `npm run build`. Scene validation: `npm run scene:check`.

## Production

Cloudflare Worker `rocksprings-michealburford-com`; unchanged custom domain and `wrangler.jsonc`. `npm run deploy` after verification. GitHub Actions validates only; no GitHub Pages target.

See AGENTS.md, docs/ARCHITECTURE.md and docs/RSC_TOOLCHAIN.md for current policy. docs/MIGRATION.md is historical only. December travelogue presentation work is preserved.
