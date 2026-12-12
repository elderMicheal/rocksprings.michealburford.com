import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("..", import.meta.url));
const violations = [];
function scan(dir) {
  for (const entry of readdirSync(join(root, dir))) {
    const path = join(dir, entry);
    if (statSync(join(root, path)).isDirectory()) { scan(path); continue; }
    if (!/\.(?:ts|tsx|mts|mjs|js|css)$/.test(path)) continue;
    const name = path.replaceAll("\\", "/");
    if (name === "scripts/check-architecture-boundaries.mjs") continue;
    const source = readFileSync(join(root, path), "utf8");
    const forbidden = [/draftworks-source/i, /api\/draftworks/i, /michealburford\.com\/api\/v1/i, /DRAFTWORKS_API_BASE_URL/, /RSC_WRITING_ROOT/, /Obsidian Vaults/, /micheal-writes/i, /transitional\/writing-adapter/];
    if (forbidden.some(rule => rule.test(source))) violations.push(name + ": external writing-system coupling");
    if (source.includes("content/generated/publication-package.json") && name !== "scripts/check-phase-2-integrity.mjs") violations.push(name + ": historical package is not a live release");
    if (name.startsWith("src/") && name !== "src/adapters/rock-springs-toolchain.ts" && (source.includes("scene-data/") || source.includes("/assets/scenes/jackies-window/scene-manifest.json"))) violations.push(name + ": use the local map adapter");
  }
}
for (const dir of ["src", "worker", "scripts", "toolchain"]) scan(dir);
if (violations.length) { console.error(violations.join("\n")); process.exit(1); }
console.log("Standalone website boundaries are intact.");
