# v6: security print

A one-page portfolio that reads like a security document. The hero is a guilloche seal drawn from the SHA-256 of my name: drag it (or tap, or press Enter) and its rings drift out of register, then lock back in. Every rule on the page is microprint, and the dark theme is the same page under a UV lamp.

Plain HTML, CSS and ES modules. No build step, no dependencies, no trackers.

## Run it

Modules don't load from `file://`, so serve the folder:

```bash
python3 -m http.server 4317 --directory v6
```

Then open http://localhost:4317.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | All the content: hero, work, hackathons, skills, contact |
| `styles.css` | Color tokens for the paper and UV themes, type scale, layout |
| `seal.js` | The seal generator: a SHA-256 hex digest in, ring paths out (no DOM, runs in Node too) |
| `main.js` | Paints seals to canvas, the spin physics, the UV toggle, nav state, paper fibers |
| `favicon.svg` | A reduced mark of the seal, with light and dark colors |
| `og.png` | 1200×630 link preview card |
| `zakaria-didah.pdf` | The résumé offered for download |

## Common edits

**Update the résumé.** Rebuild it in `latex_cv/`, copy the PDF over `v6/zakaria-didah.pdf`, and update the size in the hero button (`PDF, 118 KB`).

**Add a project.** Copy an `<article class="project">` block in `index.html` and give its seal the hash of the project's name:

```bash
printf '%s' 'ProjectName' | sha256sum
```

Put the 64-character digest in `data-seal`. The same name always draws the same seal.

**Change colors.** Edit the tokens at the top of `styles.css`. The UV values appear twice, once for the system dark mode and once for the manual toggle, so keep both blocks in sync. The seals read `--iris-a`, `--iris-b` and `--stroke` from CSS when they paint.

## How the seal moves

- The outer ring follows the pointer 1:1 from where you grabbed it. The inner rings follow on critically damped springs with longer responses, alternating direction, so a fast spin pulls them apart.
- On release the spin coasts at your release velocity (decay 0.997 per ms, like scroll momentum), then an underdamped spring clicks it onto the nearest angle where every ring lines up again.
- Each ring is stroked once into a canvas and turned with a CSS transform. When it comes to rest, the ring is repainted with its gradient turned instead, so it is pixel-sharp again.
- With reduced motion on, there is no intro and no momentum; dragging still turns the seal directly.

The phone number from the résumé is intentionally left off the site.
