# HISTORICAL RECORD — superseded December 12, 2026

The architecture below is no longer an implementation target. The standalone architecture in AGENTS.md and ARCHITECTURE.md supersedes all old coupling requirements. Preserve archive references for recovery only.

# Draftworks / Rock Springs Migration

## Baseline freeze — 2026-09-22

Before migration, the current working state was frozen in all repositories directly involved in the writing/monitor/Rock Springs flow.

| Repository | Normal branch | Frozen commit | Archive branch |
| --- | --- | --- | --- |
| `elderMicheal/rocksprings.michealburford.com` | `main` | `d754824313bffdf5de00897a12e2221c89f07321` | `archive/pre-draftworks-2026-09-22` |
| `elderMicheal/micheal-writes` | `primary` | `98cf506e67cd2f17c1a2a748505b0ba295cc770f` | `archive/pre-draftworks-2026-09-22` |
| `elderMicheal/writing-metrics` | `Primary` | `ae858683f4df752a7bbbe3e1ffb3c148347a6ba0` | `archive/pre-draftworks-2026-09-22` |
| `elderMicheal/MichealBurford.com` | `main` | `512f5512c286b6b8fb2b1c17210b921db9215e61` | `archive/pre-draftworks-2026-09-22` |

These branches are recovery snapshots. Normal migration work must not rewrite them.

## Active migration branch

Rock Springs extraction begins on:

`migration/draftworks-rsc-extraction`

## Migration order

### Phase 1 — Box Rock Springs — complete

- replaced contradictory governing documentation;
- centralized writing access behind an adapter;
- boxed legacy Writing-repository inspection/export under `transitional/writing-adapter/`;
- identified Analysis, Reconstruction, and Website responsibilities;
- stopped new direct Writing/package coupling.

### Phase 2 — Separate the Rock Springs Toolchain

- isolate Analysis responsibilities;
- isolate Reconstruction responsibilities;
- preserve current output while boundaries are introduced;
- give Analysis a temporary read-only source adapter until Draftworks API exists.

### Phase 3 — Restructure Draftworks

Outside this repository:

- separate Telemetry;
- separate Library;
- define Editorial Tools mutation boundary;
- build read-only versioned API.

### Phase 4 — Migrate consumers — in progress

- Writing Monitor web/desktop consumers use Draftworks API v1;
- Rock Springs Worker runtime adapter consumes Draftworks API v1;
- Rock Springs browser consumes the same-origin adapted publication endpoint;
- Rock Springs Analysis reads permitted writing through `toolchain/analysis/draftworks-source.mjs` and Draftworks API v1;
- legacy generated-package machinery remains only until runtime verification is complete.

### Phase 5 — Cleanup

Only after replacements are verified:

- remove temporary adapters;
- remove obsolete generated-publication authority;
- remove duplicate approval/publication rules;
- remove direct repository coupling;
- remove title-specific core assumptions.

## Rollback

At any point before migration completion, the frozen branches identify the exact pre-migration state.

Rollback must restore code/configuration from those known commits without overwriting newer manuscript work.

Never use downstream generated data to reconstruct or overwrite the Writing repository.
