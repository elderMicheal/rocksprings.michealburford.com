import { loadPublicationPackage } from "./publication";

export async function manifestResponse() {
  const publicationPackage = await loadPublicationPackage();
  return Response.json(
    {
      ok: true,
      state: publicationPackage.works.length ? "ready" : "empty",
      schemaVersion: publicationPackage.schemaVersion,
      packageId: publicationPackage.manifest.packageId,
      sourceRevision: publicationPackage.manifest.sourceRevision,
      contentDigest: publicationPackage.manifest.contentDigest,
      world: publicationPackage.manifest.world,
      workCount: publicationPackage.manifest.workCount,
      collections: publicationPackage.manifest.collections,
      relationshipCount: publicationPackage.relationships.length,
      withdrawnCount: publicationPackage.withdrawn.length,
    },
    {
      headers: {
        "cache-control": "public, max-age=300, stale-while-revalidate=3600",
        "x-rsc-package": publicationPackage.manifest.packageId,
      },
    },
  );
}
