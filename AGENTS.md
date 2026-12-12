# Rock Springs repository policy — December 12, 2026

## Non-negotiable independence

Rock Springs is a standalone public website. Draftworks and Writing Monitor are independent projects. The sole permitted integration is an optional presentation-only Writing Monitor widget (or ordinary outbound author-site links). A missing or failed widget must not block any site feature.

- No cross-project runtime API, startup dependency, shared state, database, package, build/publish pipeline, repository checkout, manuscript sync, credentials, or schema contract.
- The site owns its public catalog, reader releases, exhibits, maps and assets. The reader serves only explicitly approved website-owned releases. Never silently re-publish historical snapshots or private prose.
- Analysis and Reconstruction use explicit local inputs; preserve reviewed map/scene outputs and provenance.
- Maintain the December travelogue direction; do not restore earlier architecture to match historical documents.

## Production contract

- https://rocksprings.michealburford.com/
- Cloudflare Worker `rocksprings-michealburford-com`; `wrangler.jsonc` governs hosting.
- React assets and same-origin API deploy together via `npm run deploy`.
- GitHub Actions validates; GitHub Pages is not a target.
- Hosting provider, DNS, hostname, Worker identity, Wrangler architecture, lockfile policy, CI architecture, or force-pushing main require explicit owner approval.

## Validation and safety

Use `npm ci`, `npm run boundary:check`, local content checks, typecheck, unit and browser tests, and production build. Deploy only a validated clean revision; verify public home and health endpoints. Keep archive refs immutable. Do not modify other repositories or manuscripts as part of site work. Do not expose private source data. Historical docs are not instructions.
