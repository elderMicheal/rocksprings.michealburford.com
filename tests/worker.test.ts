import { exports as workerExports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";
import { contentResponseFor, worksResponseFor, workResponseFor, workEntryResponseFor, collectionResponseFor, relationshipsResponseFor } from "../worker/api/content";
import { sitePublication } from "../src/content/site-publication";
import historicalFixture from "../src/content/generated/publication-package.json";
import { validatePublicationPackage } from "../src/content/schema";
import type { PublicationPackage } from "../src/content/types";
function request(path: string) { return workerExports.default.fetch(new Request("https://rocksprings.test" + path)); }
describe("standalone Rock Springs Worker API", () => {
  it("reports site health even when no editions are released", async () => {
    const response = await request("/api/health");
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ok:true, contentService:"empty",contentPackage:sitePublication.manifest.packageId});
  });
  it("serves the local release, not historical chapters", async () => {
    const response = await request("/api/publication");
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(sitePublication);
    expect(sitePublication.works).toEqual([]);
    expect(sitePublication.collections.chronicles).toEqual([]);
  });
  it("exposes consistent local manifest and indexes", async () => {
    expect(await (await request("/api/manifest")).json()).toMatchObject({ok:true,state:"empty",workCount:0});
    expect(await (await request("/api/works")).json()).toMatchObject({ok:true,state:"empty",count:0});
    expect(await (await request("/api/collections/chronicles")).json()).toMatchObject({ok:true,state:"empty",count:0});
    expect((await request("/api/works/jackies-window/chapter-01")).status).toBe(404);
    expect((await request("/api/unknown")).status).toBe(404);
  });
  it("preserves the reader API contract against historical test data", async () => {
    const fixture: unknown = historicalFixture;
    validatePublicationPackage(fixture);
    expect(await worksResponseFor(fixture).json()).toMatchObject({state:"ready",count:1});
    expect(await workResponseFor(fixture,"jackies-window").json()).toMatchObject({state:"ready",work:{slug:"jackies-window"}});
    const entry = await workEntryResponseFor(fixture,"jackies-window","chapter-01").json() as {entry:Record<string,unknown>};
    expect(entry.entry).toMatchObject({slug:"chapter-01"});
    expect(entry.entry).not.toHaveProperty("provenance");
    expect(await collectionResponseFor(fixture,"chronicles").json()).toMatchObject({count:8});
    expect(await relationshipsResponseFor(fixture,"chronicles","chapter-01").json()).toMatchObject({state:"empty"});
    const tombstone: PublicationPackage = structuredClone(fixture);
    tombstone.withdrawn.push({collection:"chronicles",slug:"withdrawn"});
    expect(contentResponseFor(tombstone,"chronicles","withdrawn").status).toBe(410);
  });
});
