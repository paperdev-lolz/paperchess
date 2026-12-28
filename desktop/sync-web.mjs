import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const dist = path.join(here, "dist");

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

const FILES = [
  "index.html",
  "styles.css",
  "lines.js",
  "flags.js",
  "i18n.js",
  "openings.js",
  "games.js",
  "scanner.js",
  "app.js",
  "manifest.webmanifest",
  "sw.js",
  "icon-192.svg",
  "icon-512.svg",
  "icon-192.png",
  "icon-512.png",
  "icon-maskable-192.png",
  "icon-maskable-512.png"
];

const DIRS = ["pieces", "engine"];

for (const f of FILES) {
  const src = path.join(root, f);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(dist, f));
}

for (const d of DIRS) {
  const src = path.join(root, d);
  if (fs.existsSync(src)) fs.cpSync(src, path.join(dist, d), { recursive: true });
}

console.log(`Synced PaperChess offline bundle into ${dist}`);
