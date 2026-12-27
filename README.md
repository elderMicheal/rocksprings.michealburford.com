# Rock Springs Chronicles

Production: https://rocksprings.michealburford.com/

## Release candidate

The Zero Day baseline (static Coming Soon page in `public/index.html`) and approved cinematic Version 12 reference remain intact. The release candidate builds a React shell around the original cinematic engine; the deterministic generator verifies the original SHA-256 and extracts its existing art into separate local assets without re-encoding. The original HTML is reference material only, not a deployed file. No legacy application was restored.

- Public cinematic introduction, coven entrance, author’s ledger and ten-cover library.
- Same-origin `/api/publication` consumes only public Draftworks aggregate metrics, recorded writing activity and catalog titles via `worker/api/draftworks.ts`. No manuscript prose or snapshot statistics are included. Missing resources are displayed as unavailable.
- Invitation-only `/inner-circle` serves the text reader after Cloudflare Access admission. DraftWorks supplies private JSON; reading position, completed text and change reviews stay in the reader's browser. See [reader connection and deployment](docs/ALPHA-READER.md).

## Local validation

Node 22.22.2 or newer compatible Node 22; use the committed lockfile:

```sh
npm ci
npm run check
npm run build
npm run dev
```

Open http://127.0.0.1:8787/. The development command builds and serves the assets and the Worker together. The local admission route deliberately fails closed without Access configuration. No local authentication bypass exists.

## Access and acceptance

See [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md). The deployment must not proceed before the owner accepts the visual candidate and the Cloudflare Access policy has been verified. The secure route has no content to disclose until reader editions are separately approved.

## Operating policy

Read [AGENTS.md](AGENTS.md) before changes. The existing Cloudflare Worker `rocksprings-michealburford-com` and `wrangler.jsonc` remain authoritative; no DNS, hostname or Worker identity changes are part of this release. GitHub Pages is not a deployment target. Normal production deployment is `npm run deploy`, after the required clean-checkout validation sequence and explicit owner approval. Verify both public root and `/api/health` after deployment.

Manuscripts remain authoritative in `elderMicheal/micheal-writes`; the site consumes writing through Draftworks. Historical application and documentation are recoverable at commit `8433f787f39656af02ebe4556894fc632797e7b1`.
