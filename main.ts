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

function countFiles(dir: string): number {
  let n = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) n += countFiles(p);
    else n += 1;
  }
  return n;
}

function main(): void {
  if (!existsSync(join(repoRoot, "app"))) {
    throw new Error("main.ts: no app/ directory in the repository");
  }
  if (!existsSync(join(repoRoot, "screenshots"))) {
    throw new Error("main.ts: no screenshots/ directory in the repository");
  }
  if (!existsSync(join(repoRoot, "app", "index.html"))) {
    throw new Error("main.ts: no app/index.html in the repository");
  }
  const shotNames = readdirSync(join(repoRoot, "screenshots")).sort();
  if (shotNames.length < 3 || shotNames.length > 4) {
    throw new Error("main.ts: screenshots/ must hold 3 or 4 files, found " + shotNames.length);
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
  JSON.parse(Buffer.from(dossier).toString("utf8")); // fail loudly if the dossier is not valid JSON (buildDossier returns bytes, not a string)
  console.log("wrote " + join(outDir, "dossier.json") + " (" + dossier.length + " bytes)");
  console.log("checked: " + countFiles(join(outDir, "app")) + " app files, " + shotNames.length + " screenshots");
}

main();
