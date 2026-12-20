# Release acceptance

## Phase 1 — visual and public data acceptance (no production deployment)

- Desktop and mobile: cinematic introduction, stationary apparition hold, book throw, revelation/dissolution, floating smoke, page opening, disabled map, coven entry.
- Wait 30 seconds on the open book without interaction: burn and reset. Switch tabs during attract mode: park and restart only after focus returns. In the ledger/library, focus changes and inactivity must not reset reading position; ambient effects continue.
- Check mobile tap controls and no page scrolling. Test reduced motion and pause/resume.
- Open the ledger and compare its aggregate totals and writing-day bars with the public Draftworks API. Do not treat totals as Jackie’s Window-specific. Verify missing or offline data is clearly indicated with no false stats.
- Browse the ten cover previews and use Previous/Index/Next. The alpha reader link navigates to the protected path and no manuscript is available.
- Confirm `/api/health` returns 200 with ok true. Unknown API paths return JSON 404.
- Review GitHub Actions on the candidate commit. A green build is not production validation.

## Phase 2 — Access configuration and acceptance

Cloudflare Zero Trust: create a self-hosted Access application covering the existing hostname's `/inner-circle` and descendants only. Do not protect the public root or publication/health API. Enable the one-time PIN identity provider and create an Allow policy limited to the owner's explicit invited-reader email list; no Everyone or Bypass policy. Set Worker runtime variables `ACCESS_TEAM_DOMAIN` (full HTTPS team URL, without trailing slash) and `ACCESS_AUD` (application audience tag). These are configuration values, not user credentials; never commit PINs or private reader data.

Verify unauthenticated requests to the protected route cannot reach gated content; approved addresses receive PINs and can enter; uninvited addresses cannot; logout and expired/invalid tokens deny access. Test the Worker directly without trusting email headers. Confirm public pages and API stay public. No manuscript release or reader feedback storage in this version.

The Worker validates Access JWT signature via the team JWKS, issuer, audience, expiration and email identity, and responds fail-closed if configuration or validation fails. Access itself must enforce the invited-email list. Configuration and real PIN acceptance are separate from code validation.

## Phase 3 — production

Only after explicit approval, use a clean checkout of the accepted commit, run npm ci, npm run check, npm run build, npm run deploy. Confirm the existing Worker/custom-domain trigger, public root 200 and public /api/health 200 with ok true. Repeat the protected path tests. Keep previous production Worker version available for rollback. Never force-push or change DNS.
