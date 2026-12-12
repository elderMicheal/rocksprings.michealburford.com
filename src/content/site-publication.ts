import sitePublicationJson from "./site-publication.json";
import { validatePublicationPackage } from "./schema";
import type { PublicationPackage } from "./types";

// Website-owned public release. No live manuscript access or external service.
const release: unknown = sitePublicationJson;
validatePublicationPackage(release);
export const sitePublication: PublicationPackage = release;
