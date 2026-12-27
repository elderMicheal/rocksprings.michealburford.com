# Alpha reader text

The existing Inner Circle admission protects the reader and `/inner-circle/library.json`.
The Worker reads a generated JSON file from private `writing-metrics@reader-library`.
It never reads manuscript repository paths. Reader progress and completed text stay in
localStorage in the reader's own browser. Clearing browser data clears that history.
Storage failures show a warning. The public build contains no manuscript text.

Deployment uses the existing Worker and hostname. Set `READER_GITHUB_TOKEN` with
`npx wrangler secret put READER_GITHUB_TOKEN`: use a read-only, fine-grained GitHub
credential restricted to the private writing-metrics repository. Never put it in Vite
variables, source, or reader JSON. Existing ACCESS_TEAM_DOMAIN and ACCESS_AUD are retained.

Merge the DraftWorks exporter before enabling the writing repo's sync-alpha-reader
workflow. Its existing GitHub App needs contents write on writing-metrics to maintain
the private reader-library branch. The alpha-reader.json work list explicitly controls
included works; document kinds further exclude editorial material. Normal pushes,
including desktop backup pushes, refresh the JSON. Manual dispatch repairs a missed sync.
Permanent document/work IDs preserve current Library IDs; no prose is edited.

Verify check/build and the reader browser test, then deploy with the existing npm run
deploy command. On production verify invitation denial, admitted text loading, volume
and chapter selection, local resume, completion, and changes after a manuscript sync.
Old open tabs retain their loaded text until refresh. Progress never leaves the client.
Restore the previous Worker version for rollback; manuscript history and local progress
are unaffected. No PDFs, database, or reader progress service are involved.
