# Stack decisions — research record

Six research fronts were compared rather than picking one option. Findings below,
with the decision each one drove.

## Primitives (behaviour + a11y)

| Candidate | Evidence | Verdict |
|---|---|---|
| **Radix Primitives** | 11/11 axe pass rate in an independent survey; ~4.2M weekly downloads | **Chosen** |
| Base UI | Explicitly "a foundation for custom design systems"; lower-level | migration path |
| React Aria | Accessibility-first hooks, best ARIA fidelity | consider for complex widgets |
| Ark UI | Cross-framework state machines | not needed (web-only) |
| Headless UI | ~10 components, no advanced table/combobox | too thin |

**Decision:** adopt **shadcn/ui as source-in code over Radix**. Source-in matters more than
the component count: the files live in the repo, so the gate can lint them. A bundled
library (MUI, Chakra) is opaque and unfixable.

**Critical rule:** strip the `className` passthrough from every wrapper. It is the single
largest escape hatch — it lets an agent inject arbitrary Tailwind and bypass every token rule.

## Icons

| Library | Count | Licence | Differentiator |
|---|---|---|---|
| **Lucide** | ~1,600–2,100 | ISC | 142.8M weekly downloads, tree-shakeable, one consistent 24px/2px stroke |
| Heroicons | 324–1,288 | MIT | Tailwind-native, 4 sizes incl. micro; single style family |
| Phosphor | 1,512 | MIT | **6 weights** — pairs with typographic weight |
| Tabler | 5,844 | MIT | Largest set, outline + filled |

**Decision:** **Lucide** as the enforced default. Heroicons stays permitted (it was the
requested favourite) but the gate enforces **exactly one icon library per project** —
mixing sets is one of the most common and most visible quality regressions.
Phosphor is the pick **only if** icon weight must track text weight in variants.

## Typography

No serious "typography library" exists to install; the useful primitive is a **variable
font plus a generated scale**.

- **Fonts:** Inter, Geist, Mona Sans — all OFL/variable. Google Fonts for delivery.
- **Scale:** geometric, `base × ratio^step`. USWDS and Astryx both tokenise type as
  semantic composites (size + weight + line-height), not raw sizes.

**Decision:** variable font + geometric scale generator in the token build.
**Cost warning:** a font change alters metrics → line breaks → the orphan-heading check must
re-run per type variant. Type is the **most expensive** variant axis to validate.

## Colour — this answers the "programmatic shades" question

| Tool | What it actually does |
|---|---|
| **Radix Colors** | 12-step scales with *semantic intent* per step (1–2 bg, 3–5 component, 6–8 border, 9 solid, 11–12 text) |
| **Leonardo** (`@adobe/leonardo-contrast-colors`) | **Generates a palette from a target contrast ratio** — the actual programmatic answer |
| chroma.js / culori / colorjs.io | colour-space maths, not palette design |
| APCA | perceptual contrast, successor direction to WCAG 2 |

**Decision:** Radix's **12-step semantic model** as the shape, **Leonardo** to generate a
scale from a brand seed, and a **computed contrast matrix in the token build** as the gate.
The playground implements the OKLCH version of this directly.

## Motion

| Library | Size | Licence | Fit |
|---|---|---|---|
| **Motion** (ex Framer Motion) | 3.12 kB | MIT | springs, gestures, layout, exit — declarative |
| GSAP | 27.29 kB | free, closed source (Webflow) | timelines, scroll storytelling |
| React Spring | — | MIT | physics-first hooks |
| AutoAnimate | tiny | MIT | list/container transitions only |
| View Transitions API | 0 | platform | page-level transitions |

**Decision:** **Motion** for component/layout, **View Transitions** for page transitions,
**AutoAnimate** for lists. GSAP rejected for v1 — licence, weight, imperative model.
Motion variants are **deferred**: animation breaks test determinism and taste is not checkable.

## Charts and tables

| Need | Pick |
|---|---|
| Standard dashboards (< ~10k points) | **Recharts** — SVG, MIT, composable JSX |
| Large / realtime data | **ECharts** — canvas, millions of points |
| Low-level bespoke visuals | visx |
| Tables | **TanStack Table** — headless, MIT, own the markup |

**Decision:** Recharts + TanStack Table, both wrapped by our primitives so they inherit tokens.

## Repos supplied — filtered

**Relevant:** `raphaelsalaja/userinterface-wiki` (interaction pattern reference),
`google-labs-code/stitch-skills` (design-generation skills),
`Popmotion/popmotion` (**superseded by Motion** — do not adopt).

**Not relevant to a web design system:** `facebookarchive/flux` (archived),
`libRocket/libRocket` (dead engine), `jquery/jquery-ui` (legacy),
`react/react` (framework, not a library), `solidjs/*` (different framework),
`pmndrs/uikit` (3D/spatial UI), `open-webui` (an app), `terkelg/prompts` (CLI prompts),
`android/*` (Android-native, not web).

Only one of them — `stitch-skills` — is worth pulling in later, for generating starting
layouts that the gate then validates.
