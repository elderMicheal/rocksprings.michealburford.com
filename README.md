# Rock Springs Chronicles

Production: https://rocksprings.michealburford.com/

## Current state

The owner intentionally retired the legacy website in the Zero Day reset. The current interim site is a static Coming Soon page in `public/`. The cinematic replacement is under development separately. Do not restore the retired application as part of teaser work.

## Operating policy

Read [AGENTS.md](AGENTS.md) before changes. Cloudflare Worker `rocksprings-michealburford-com` and `wrangler.jsonc` remain the production hosting and routing authority. GitHub Pages is not a deployment target. The normal release contract remains `npm ci`, repository validation, `npm run build`, `npm run deploy`, and public health verification. The Zero Day reset removed the npm application and release tooling; these prerequisites must be restored before a compliant release.

The rebuilt site will sell books, provide alpha-reader access, and immerse visitors in Rock Springs. Manuscripts remain authoritative in `elderMicheal/micheal-writes`; the website consumes writing through Draftworks rather than becoming a manuscript authority.

Historical application and documentation are recoverable at commit `8433f787f39656af02ebe4556894fc632797e7b1`.
