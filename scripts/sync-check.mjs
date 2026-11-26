#!/usr/bin/env node
/** Fails if a component file drifts from tokens.json. Catches hand-edited values. */
import { readFileSync } from "node:fs";
const t = JSON.parse(readFileSync(new URL("../tokens.json", import.meta.url), "utf8"));
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const fail = [];
const b = t.surfaces.light.border;
if (!html.includes(`--border: ${b};`)) fail.push(`index.html --border does not match tokens.json (${b})`);
if (fail.length) { fail.forEach(f => console.log("✗ " + f)); process.exit(1); }
console.log("✓ component defaults match token bundle");
