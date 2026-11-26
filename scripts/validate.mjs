#!/usr/bin/env node
/**
 * The gate, seed version.
 * Fails closed: any missing token, any failing contrast pair, exit 1.
 * This is the smallest honest version of the enforcement idea — it validates
 * the token bundle rather than rendered pixels, which is what makes N variants
 * cost N JSON files instead of N screenshot suites.
 */
import { readFileSync } from "node:fs";

const t = JSON.parse(readFileSync(new URL("../tokens.json", import.meta.url), "utf8"));
const failures = [];
const notes = [];

const required = ["radius", "space", "motion", "density", "contrastMinimums", "surfaces"];
for (const key of required) if (!t[key]) failures.push(`missing token group: ${key}`);
if (failures.length) { report(); }

function hexToRgb(hex) {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
}
const lin = c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const luminance = hex => {
  const [r, g, b] = hexToRgb(hex).map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const l1 = luminance(a), l2 = luminance(b);
  const hi = Math.max(l1, l2), lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
};

const min = t.contrastMinimums;
let pairs = 0;
for (const [theme, s] of Object.entries(t.surfaces)) {
  const checks = [
    ["fg on bg", s.fg, s.bg, min.bodyText],
    ["fg on surface", s.fg, s.surface, min.bodyText],
    ["muted on bg", s.muted, s.bg, min.bodyText],
    ["border divider on bg", s.border, s.bg, min.nonText],
    ["input boundary on bg", s.borderStrong, s.bg, min.uiBoundary]
  ];
  for (const [name, a, b, floor] of checks) {
    pairs++;
    const r = ratio(a, b);
    if (r < floor) failures.push(`${theme}: ${name} = ${r.toFixed(2)}:1, needs ${floor}:1 (${a} on ${b})`);
  }
}

// fail-closed guard: an empty or vague bundle must never pass
if (pairs < 8) failures.push(`only ${pairs} contrast pairs evaluated; expected >= 8 — config looks incomplete`);

report();

function report() {
  const line = "─".repeat(58);
  console.log(line);
  console.log(`design-system gate · tokens v${t.version ?? "?"}`);
  console.log(line);
  console.log(`  contrast pairs evaluated : ${pairs}`);
  console.log(`  themes                   : ${Object.keys(t.surfaces ?? {}).join(", ")}`);
  console.log(`  failures                 : ${failures.length}`);
  if (failures.length) {
    console.log(line);
    for (const f of failures) console.log(`  ✗ ${f}`);
    console.log(line);
    console.log("GATE FAILED");
    process.exit(1);
  }
  console.log(line);
  console.log("GATE PASSED");
}
