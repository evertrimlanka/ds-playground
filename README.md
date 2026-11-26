# Design System Playground

**One token change propagates to every surface.** Nothing here holds a literal colour,
size or radius — every value resolves from a token.

## What this demonstrates

1. **Token-driven scale** — twelve steps generated from a brand seed in OKLCH.
2. **One multiplier for radius** — `--r-scale` drives `xs → xl` together, so the
   whole feel of the product changes from a single control.
3. **Density as a token, not a breakpoint** — compact / comfortable / touch.
4. **The gate is real** — `scripts/validate.mjs` computes WCAG contrast across
   every `foreground × background × theme` pair and **exits 1** on failure.
   It fails *closed*: a missing token group or a thin bundle fails rather than passes.

## Why validate tokens, not pixels

A variant that costs a screenshot suite per theme is a variant nobody adds.
Computing the contrast matrix at build time means a new brand is one JSON file.

## Run the gate locally

```bash
node scripts/validate.mjs   # exit 0 = pass, exit 1 = blocked
```

## Live

Published to GitHub Pages by `.github/workflows/gate.yml` — the deploy job
**cannot run** unless the token gate passes.

## Stack decisions

See `STACK.md` for the research behind each choice (icons, type, colour,
motion, charts, tables, primitives).
