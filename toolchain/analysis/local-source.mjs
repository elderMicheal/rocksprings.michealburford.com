import { readFile } from "node:fs/promises";
// Explicit local input only. No network access, implicit checkout, or publisher.
export async function loadRockSpringsWriting(file) {
  if (!file) throw new Error("An explicit local approved publication package is required.");
  const release = JSON.parse(await readFile(file, "utf8"));
  if (release.schemaVersion !== 2 || !Array.isArray(release.works) || !Array.isArray(release.collections?.chronicles)) throw new Error("Invalid local publication package.");
  if (release.collections.chronicles.some(entry => entry.publicationState !== "published")) throw new Error("Non-public entry in analysis input.");
  return release;
}
