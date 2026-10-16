# Portfolio v4: the drawing set

Zakaria Didah's portfolio, laid out as an engineering drawing set: six numbered sheets on a drafting grid,
with title blocks, dimension lines and detail callouts. Light mode is **paper**, dark mode is **blueprint**.

Built for `https://zakaria-didah.dev` (set as `site` in `astro.config.mjs`).

## The sheets

| Sheet      | What it shows                                                                                                                                        |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| 01 Cover   | Exploded isometric drawing of the stack, L1 Systems to L5 Interface; title block with a live Safi clock                                              |
| 02 Stack   | Bill of materials: languages, then every part by layer. Pick a part to trace it to the projects that use it                                         |
| 03 Work    | Details A to C: RegWatch's pipeline (animated), MediFlow's consultation-to-note flow (animated), Exatorrent's piece-picker simulation (interactive) |
| 04 Core    | ft_transcendence's sign-in sequence diagram; C and C++ projects with working models (minishell, philo, push_swap, so_long, cpp09)                   |
| 05 Notes   | Education, certification, how I work                                                                                                                 |
| 06 Contact | A TCP handshake, the email address, endpoints listed as open ports                                                                                   |

Also: a `Ctrl/⌘ + K` command palette, a CAD status bar on desktop, and a 404 sheet with a revision cloud.

## Stack

- Astro 7, static output and no UI framework: each interaction is a small TypeScript module
- Archivo (variable width axis) and JetBrains Mono, self-hosted through Fontsource
- Hand-written CSS on `light-dark()` tokens; SVG figure geometry is computed at build time

## Develop

```sh
npm install
npm run dev       # http://localhost:4321
npm run check     # type-check .astro and .ts files
npm run build     # static site in dist/
npm run preview   # serve dist/
```

## Editing content

All copy lives in `src/data/site.ts`: profile, links, languages, layers and frames, projects and their notes,
the systems projects, education and contact ports. Components only decide how things look.

- Project figures: `src/components/figures/`
- Exatorrent simulation model: `src/scripts/piece-sim.ts`
- Theme, sheet tracking and figure pause state: `src/scripts/`

## Accessibility and motion

- `prefers-reduced-motion` is respected everywhere; figures fall back to their finished state
- Looping figures have a pause control and pause themselves off-screen; decorative motion stops after a few cycles
- Interactive pieces are keyboard reachable: the piece bar has a range input, the palette is a combobox

## Assets

- `public/og.png`: the cover captured with every animation in its final state
- `public/zakaria-didah-resume.pdf`: the downloadable résumé
