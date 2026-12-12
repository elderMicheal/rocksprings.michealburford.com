import { sitePublication } from "../../src/content/site-publication";
export async function loadPublicationPackage() {
  return sitePublication;
}
export async function publicationResponse() {
  return Response.json(sitePublication, {
    headers: {
      "cache-control": "public, max-age=300",
      "x-rsc-package": sitePublication.manifest.packageId,
    },
  });
}
