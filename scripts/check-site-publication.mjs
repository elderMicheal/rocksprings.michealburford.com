import { readFileSync } from "node:fs";
const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const release = read("../src/content/site-publication.json");
const policy = read("../content-policy/approved-sources.json");
const fail = message => { throw new Error(message); };
if (release.schemaVersion !== 2 || release.manifest.workCount !== release.works.length) fail("Invalid local release manifest");
const approvals = new Map(policy.approvals.map(a => [a.id, a]));
for (const id of release.manifest.approvalIds) if (!approvals.has(id)) fail("Unknown release approval: " + id);
for (const [name, entries] of Object.entries(release.collections)) {
  if (release.manifest.collections[name] !== entries.length) fail("Invalid release collection count: " + name);
  for (const entry of entries) {
    const approval = approvals.get(entry.provenance?.approvalId);
    if (entry.publicationState !== "published" || !approval || !release.manifest.approvalIds.includes(approval.id) || approval.collection !== name || !approval.sourcePaths.some(path => entry.provenance.sourceRef === "Rock Springs Chronicles/" + path)) fail("Entry not explicitly approved for this release: " + entry.id);
  }
}
console.log("Website-owned release verified; no external source required.");
