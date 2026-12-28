# Roadmap

DesignHub 1.0.0 shipped fifteen studios. The next major version, 2.0.0, is about making them fewer, better and fully tested rather than adding more. The three groups below were the build order of 1.0.0, not separate versions.

DesignHub grows one studio at a time. Every studio follows the same principles: open source, local first, no login, no backend, offline first, keyboard first and production ready.

Have an idea, or want to help build something here? Open an issue or discussion - see [CONTRIBUTING.md](CONTRIBUTING.md).

---

## Shipped in 1.0.0: Foundations ✅

### Typography

- Google Fonts browser, search, categories, favorites and recents
- Variable font playground and OpenType controls
- Font pairing engine
- Fluid type scale, `clamp()` generator and responsive preview
- Exports: CSS, Tailwind, SCSS, React, JSON tokens

### Colors

- Palette generator with locks and harmony modes
- OKLCH editor with HEX / RGB / HSL / OKLCH
- Shade generator (50–950) and gradient builder (linear, radial, conic)
- WCAG contrast checker and color blindness preview
- Exports: CSS variables, Tailwind, JSON tokens, SVG gradient

### Icons

- Iconify search and collections
- SVG editing: stroke, corners, color, rotate, flip
- SVG, React, PNG and ICO exports
- Favicon generator

### Export

- Shared design-token system
- CSS variables, SCSS, Tailwind config, React theme, JSON tokens
- One-click copy, JSON download and live preview

---

## Shipped in 1.0.0: Surfaces, effects, SVG & accessibility ✅

### Background Studio

- Waves, blobs, mesh gradients, aurora, noise textures, dot, grid and isometric patterns, plus rings, checks, low poly, bokeh, confetti, chevron, hexagons and sunburst
- Seeds, randomize, color, density, scale and rotation controls
- SVG, PNG and CSS exports

### Effects Lab

- Glassmorphism, neumorphism, layered shadows, glows, gradient and animated borders, grain
- CSS, Tailwind classes, Tailwind `@utility`, SCSS and React exports
- Shadow and blur tokens in the Export Engine

### SVG Playground

- Upload, drag and drop, preview, viewBox, fill and stroke editing
- Path and group inspector
- Optimization, minify and pretty print
- SVG → JSX, React and React Native; sprite generator

### Accessibility Lab

- WCAG contrast checker with fixes
- Color vision simulation (protanopia, deuteranopia, tritanopia, grayscale, low vision)
- Readability, dyslexia preview and touch-target validation
- JSON accessibility report

---

## Shipped in 1.0.0: Brand platform ✅

### Brand Studio

- One brand hub: name, logo, colors with roles, fonts, radius, spacing and shadow
- Synchronized brand tokens with no duplicated state, and a live light and dark preview

### Logo Studio

- SVG editor, construction grid, clear space and safe area
- Monochrome, inverted, horizontal, stacked, wordmark and app icon variants, minimum size and background tests
- SVG, PNG, PDF and a logo pack ZIP

### Mockup Studio

- Business card, letterhead, envelope, stickers and poster
- Landing page on a laptop, desktop dashboard and mobile app screens
- High-resolution PNG and PDF, in light and dark

### Social Media Studio

- GitHub, LinkedIn, X, Instagram (square and story), Open Graph, Product Hunt and YouTube templates
- Platform presets and safe areas, PNG export and a social asset ZIP

### Brand Guidelines

- An automatic brand book from cover to design token appendix, exported as PDF

### Brand Projects

- Local projects with autosave, favorites, duplicate, and JSON import and export

### Brand DNA (architecture)

- Image upload, extraction UI, loading states and editable results
- A provider interface with an on-device provider and a mock AI provider

---

## Shipped in 2.0.0: Quality and consolidation ✅

**Goal:** fewer, better and fully tested studios, on a calmer and faster site. DesignHub stays local first, with no login and no backend. No AI is used unless a person pastes their own key, and nothing in the app calls a model without one.

What 2.0.0 delivers (the full list is in the [changelog](CHANGELOG.md)):

- **A versioned project file.** `.designhub.json` files, share links and the projects saved in IndexedDB carry a version and migrate from 1.x with no loss (see [the migration guide](docs/migrating-to-v2.md)). Importing a file with several projects shows a preview, marks the projects that are already here and lets you skip or replace them.
- **Calmer and faster.** A shorter home page with the studio chooser on the first screen, folding sidebar groups and panels, Simple and Advanced mode, one pane at a time on phones, and a size budget for every route that CI holds. The heavy panels load when they are first used: the header's More menu, the Accessibility Lab's tabs, the Export Engine's asset cards and the Logo and Social export panels (`/accessibility` 394 to 373 kB, `/export` 384 to 292 kB, `/logo` 309 to 295 kB and `/social` 328 to 312 kB gzipped).
- **Translated.** Spanish, French and Hindi cover every studio, and no component holds English text that is not a message (`pnpm check:hardcoded:ratchet` keeps the count at 0 in CI). German is in progress: the core and Projects messages are done.
- **Tested.** Golden-file snapshots for every generator, template, mockup and format, end-to-end flow tests, axe in every studio, a test that no network request is made without a person's own key, forced-colors and reduced-motion checks, and a nightly Firefox and WebKit run.
- **Safer.** A Content-Security-Policy on every production page, with the hashes of each page's own inline scripts, so an injected script is blocked.
- **Leaner.** The Social studio's default pack holds the 20 core platforms (the rest are under "More platforms"), near-duplicate backgrounds are merged into the Concentric, Woven and Zigzag generators, token formats in tiers (Core, Frameworks, Platforms) with deprecation notes, one shared list of SVG framework converters, and Brand DNA calls the Anthropic Messages API with `fetch` (no SDK dependency).

### AI policy

- No AI by default. Brand DNA's opt-in provider uses a key the person pastes, shows the exact payload before the first request and falls back to the on-device result.
- The model is a setting, and an OpenAI-compatible endpoint option (which also covers local models such as Ollama) is in the key panel.
- A test and an end to end check keep the app from making any network request without a key. Brand DNA stays beta until it is shown to work across a test set of images.

---

## 2.1.0 - Carry-over and polish 🎯

These were on the 2.0.0 plan and did not make the release. They are small, separate and good places to start; follow them by label: [issues labelled `v2.1.0`](https://github.com/yakew7/DesignHub/issues?q=is%3Aopen+label%3Av2.1.0).

### Reduce

- **Mockups**: about 14, with the object mockups (cup, bag, billboard, lock screen) folded into fewer parameterized templates.
- **The core message catalog**: every route loads it, and it grows with each translated studio (about 2 kB gzipped per round); move the keys that only one studio uses into that studio's area part.

### Add (quality only)

- **Extension points**: formats, generators, templates and mockups as small typed modules on one registry shape with one test harness each, and `lib/tokens/formats.ts` split. This prepares a plugin system without shipping one.
- **Coverage gates**: coverage thresholds for `lib/` in CI, and component tests for the stores and flows.
- **Right-to-left**: support proved with one RTL language (logical CSS properties, mirrored icons, the `dir` attribute).
- **The CLI on npm**: the `designhub` package published (its name on npm is to be checked first), with provenance where the release process allows it.
- **Docs**: a "which studio do I need" page and a first-run tour.
- **Translations**: the strings that live in data tables the checker cannot read (vision modes, readability checks, effect presets, guideline page descriptions), and German for the other studios.

---

## After 2.1 🔭

### Plugin Marketplace

- Community studios, generators and export formats installed from a registry, sandboxed and local first

### Desktop App

- A native wrapper with file system access, system fonts and offline installers

### AI Brand DNA

- ✅ A model-backed Brand DNA provider behind the existing interface, opt-in and bring-your-own-key (the Anthropic Messages API)
- Support more vision providers behind the same key panel

### Team Collaboration

- Share brand projects, comment on guideline pages and sync changes, without giving up local-first storage

---

The plugin marketplace, the desktop app and team collaboration wait until after 2.1: collaboration conflicts with local-first storage, and a marketplace needs a sandbox design first. Folder sync already covers sharing through Git. Items are ordered by priority but not by date. Scope may change based on community feedback.
