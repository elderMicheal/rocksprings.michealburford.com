import { validatePublicationPackage } from "../content/schema";
import { sitePublication } from "../content/site-publication";
import type { PublicationPackage } from "../content/types";

// Both the browser and the Worker carry the same local release. No remote
// service, browser persistence, or previously withdrawn text is a fallback.
let snapshot: PublicationPackage = sitePublication;

export async function initializePublicationSnapshot() {
  // Same-origin endpoint belongs to this deployment; bounded optional read.
  // The bundled release is always sufficient to open the site.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1500);
  try {
    const response = await fetch("/api/publication", {
      cache: "no-store",
      signal: controller.signal,
      headers: { accept: "application/json" },
    });
    if (response.ok) {
      const value: unknown = await response.json();
      validatePublicationPackage(value);
      snapshot = value;
    }
  } catch {
    // Continue with the bundled site-owned release.
  } finally {
    clearTimeout(timer);
  }
  return snapshot;
}

export function requirePublicationSnapshot(): PublicationPackage {
  return snapshot;
}
