// main.ts — hands this entry in. Node 22, standard library only.
// Copies app/ and screenshots/ from this repository into the output
// directory (MAKEFUN_OUTPUT_DIR, or /output), then writes
// /output/dossier.json with buildDossier from vendor/makefun-frontend.ts.
// Running it twice writes the same bytes both times.

import { buildDossier } from "./vendor/makefun-frontend.ts";
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const repoRoot = resolve(import.meta.dirname);
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || "/output");

function copyTree(src: string, dest: string): void {
  mkdirSync(dest, { recursive: true });
  const names = readdirSync(src).sort();
  for (const name of names) {
    const from = join(src, name);
    const to = join(dest, name);
    if (statSync(from).isDirectory()) {
      copyTree(from, to);
    } else {
      cpSync(from, to);
    }
  }
}

function main(): void {
  if (!existsSync(join(repoRoot, "app"))) {
    throw new Error("main.ts: no app/ directory in the repository");
  }
  if (!existsSync(join(repoRoot, "screenshots"))) {
    throw new Error("main.ts: no screenshots/ directory in the repository");
  }
  mkdirSync(outDir, { recursive: true });
  for (const name of ["app", "screenshots", "dossier.json"]) {
    const target = join(outDir, name);
    if (existsSync(target)) rmSync(target, { recursive: true, force: true });
  }
  copyTree(join(repoRoot, "app"), join(outDir, "app"));
  copyTree(join(repoRoot, "screenshots"), join(outDir, "screenshots"));
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
    app_path_max_bytes: 1000,
  });
  writeFileSync(join(outDir, "dossier.json"), dossier);
  console.log("wrote " + join(outDir, "dossier.json") + " (" + dossier.length + " bytes)");
}

main();
