# Frontend Kit — implementation plan

## Context

This repository will become a reusable frontend foundation and project starter built around Vite. It replaces the old Gulp-centered orchestration while preserving the useful asset tasks, especially font conversion.

The source repositories are read-only references during this work:

- Gulp builder: `/Users/midhey/devhub/builder`
- Newer Nuxt/Vite frontend: `/Users/midhey/devhub/web/beddrop.ru/frontend`
- Target repository: `/Users/midhey/devhub/web/frontend-kit`

Before changing SCSS, read:

- `/Users/midhey/devhub/web/beddrop.ru/frontend/AGENTS.md`

Do not modify either source repository unless the user explicitly requests it. Copy and adapt only the pieces needed by `frontend-kit`.

## Product decisions

1. Use current Vite and TypeScript as the main development/build stack.
2. Remove Gulp from the new project entirely.
3. Keep asset processing as standalone Node.js CLI scripts, not Vite plugins unless integration genuinely requires a plugin.
4. Make the foundation framework-agnostic.
5. Implement Vanilla TypeScript as the first reference preset.
6. Do not install React and Vue in the base project. Add thin React/Vue presets later; they should use the same styles, tokens and asset tools.
7. Keep product-specific BedDrop styles and components out of the foundation.
8. Separate Sass API modules from stylesheets that emit CSS.
9. Use CSS custom properties for runtime theme values and Sass variables only for compile-time configuration and calculations.
10. Treat LLM instructions as part of the product, backed by automated checks where possible.

## Relevant source material

### Prefer from BedDrop

BedDrop is the newer source for the common frontend layer:

- `assets/scss/core/_functions.scss`
- `assets/scss/core/_mixins.scss`
- `assets/scss/core/_index.scss`
- `assets/scss/base/_reset.scss`
- `assets/scss/base/_global.scss`
- `assets/scss/base/_utilities.scss`
- `assets/utils/dom.ts`
- `AGENTS.md`

Important: adapt these files instead of copying blindly. BedDrop currently mixes reusable foundation code with project theme and product-specific decisions.

Known issues to address during extraction:

- `_vars.scss` mixes Sass compile-time values with CSS custom properties.
- `_root-vars.scss` contains a flat mixture of primitives and semantic/product tokens.
- Some blocks still contain direct HEX/RGB colors.
- Some referenced custom properties have no global definition, including candidates such as `--color-status-success-border`, `--radius-24` and `--color-primary-soft`.
- `main.scss` manually imports product blocks; the reusable preset must not do this.
- `global.scss` and `reset.scss` overlap in a few global rules.
- Generic `.row` and `.column` classes should not be part of the core without a deliberate utilities contract.

### Prefer from the Gulp builder

The builder is the source for asset workflows and WordPress-oriented requirements:

- `tools/convert-fonts.js`
- `tools/logger.js`
- `gulp/tasks/images.js`
- `gulp/tasks/fonts.js`
- `gulp/config.js`
- `README.md`

The current font converter already has useful behavior:

- OTF to TTF conversion;
- TTF to WOFF and WOFF2 conversion;
- font magic-byte validation;
- SHA-256 comparison to avoid rewriting unchanged files;
- atomic output writes;
- generated `@font-face` declarations.

Known font converter limitations to fix:

- source and output paths are hardcoded;
- generated public font URLs are hardcoded;
- every face is emitted as weight `400` and style `normal`;
- filename-to-family conversion treats `OpenSans-Bold` as a family instead of a face;
- generated SCSS is not clearly marked as generated;
- configuration cannot choose output formats or `font-display`.

## Initial repository structure

```text
frontend-kit/
├── src/
│   ├── main.ts
│   ├── lib/
│   │   └── dom/
│   ├── styles/
│   │   ├── foundation/
│   │   │   ├── config/
│   │   │   ├── tools/
│   │   │   ├── tokens/
│   │   │   ├── base/
│   │   │   ├── utilities/
│   │   │   ├── _index.scss
│   │   │   └── preset.scss
│   │   ├── generated/
│   │   ├── themes/
│   │   ├── app/
│   │   └── main.scss
│   └── assets/
│       └── fonts/source/
├── public/
│   └── fonts/
├── tools/
│   ├── fonts.mjs
│   ├── images.mjs
│   ├── clean.mjs
│   └── check-tokens.mjs
├── docs/
│   ├── style-system.md
│   ├── tokens.md
│   └── llm.md
├── presets/
│   ├── react-ts/       # later
│   └── vue-ts/         # later
├── AGENTS.md
├── frontend-kit.config.mjs
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Sass architecture

### Public API

`src/styles/foundation/_index.scss` must expose only Sass members through `@forward`:

- configuration;
- functions;
- mixins.

It must not emit reset, tokens or utility classes. This keeps it safe to `@use` from component styles.

### CSS preset

`src/styles/foundation/preset.scss` emits:

1. default tokens;
2. reset;
3. global/base rules;
4. accessibility helpers;
5. explicitly supported utilities.

The application `main.scss` loads generated fonts, the foundation preset, the selected project theme and local application styles.

### Token layers

Use three clear layers:

1. Primitive: raw palette, spacing and sizing values.
2. Semantic: background, surface, text, border, action, success, warning and danger roles.
3. Component: add only when a component cannot be expressed cleanly using semantic tokens.

Raw HEX/RGB/HSL values are allowed only in token/theme files. Product styles must consume semantic custom properties.

Use CSS custom properties for themeable values. Use Sass variables with `!default` only for compile-time configuration such as root calculation size, container width and breakpoints.

## DOM utilities

Start from BedDrop's SSR-safe TypeScript implementation, then split it by responsibility:

- `media.ts`: coarse pointer and hover capabilities;
- `scroll-lock.ts`: lock/unlock with safe restoration;
- `slide.ts`: optional imperative height transitions;
- `dom.ts`: wrap/sibling helpers only if real consumers remain;
- `intl.ts`: plural rules, kept separate from DOM code.

Keep the low-level library framework-neutral. React hooks and Vue composables belong in future presets/adapters, not in the base package.

## Asset tools

### Fonts — first required tool

Create `frontend-kit.config.mjs` with configurable:

- source directory;
- output directory;
- generated stylesheet path;
- public URL prefix;
- output formats (`woff2`, optionally `woff`);
- `font-display`;
- explicit face definitions;
- optional filename inference.

Support explicit metadata as the reliable path:

```js
{
  file: "OpenSans-Bold.ttf",
  family: "Open Sans",
  weight: 700,
  style: "normal"
}
```

Filename inference may recognize common markers such as Thin, Light, Regular, Medium, SemiBold, Bold, ExtraBold, Black, Italic and Oblique.

Generated SCSS must:

- include a `Generated file. Do not edit.` header;
- have deterministic ordering;
- include only formats that were successfully produced;
- use atomic write-if-changed behavior;
- preserve the existing magic-byte validation.

The tool should exit successfully with a clear message when the source directory exists but is empty.

### Images — second tool

Adapt the useful logic from `builder/gulp/tasks/images.js` into a standalone Node CLI:

- recursive discovery;
- preserve relative paths;
- copy originals when configured;
- generate WebP and optionally AVIF;
- configurable quality;
- skip unchanged outputs;
- use atomic writes where practical;
- do not rewrite HTML automatically.

## Expected npm scripts

Use namespaces rather than an unstructured script list:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "npm run assets && npm run typecheck && vite build",
    "preview": "vite preview",
    "assets": "npm run assets:fonts && npm run assets:images",
    "assets:fonts": "node tools/fonts.mjs",
    "assets:images": "node tools/images.mjs",
    "lint": "oxlint",
    "check:tokens": "node tools/check-tokens.mjs",
    "typecheck": "tsc --noEmit",
    "check": "npm run lint && npm run check:tokens && npm run typecheck",
    "clean": "node tools/clean.mjs",
    "rebuild": "npm run clean && npm run build"
  }
}
```

Do not add a script until it works. During the first milestone, `assets` may contain only `assets:fonts`; add images when that tool is implemented.

## LLM contract

Create a concise root `AGENTS.md` containing enforceable rules:

- inspect existing tokens before adding new ones;
- no raw colors outside tokens/themes;
- use semantic names rather than appearance names;
- use the foundation Sass API instead of deep imports;
- respect `focus-visible`, disabled and reduced-motion states;
- keep framework-specific code out of the foundation;
- do not edit generated files;
- run `npm run check` and `npm run build` after material changes.

Put explanations and examples in `docs/`; keep `AGENTS.md` short enough that agents reliably follow it.

## Implementation milestones

### Milestone 1 — working Vanilla vertical slice

- Initialize Vite + Vanilla TypeScript.
- Add the foundation API and CSS preset.
- Add a small demo page that visibly exercises tokens, typography, buttons, surfaces and focus states.
- Port SSR-safe low-level DOM utilities.
- Add `AGENTS.md` and initial documentation.
- Verify `npm run typecheck` and `npm run build`.

### Milestone 2 — font pipeline

- Extract and refactor the font converter.
- Add explicit font metadata configuration and filename inference.
- Add generated SCSS integration.
- Add tests for metadata inference, deterministic output and unchanged-file behavior.
- Verify against copies of representative BedDrop font files; do not alter BedDrop.

### Milestone 3 — image pipeline and quality gates

- Extract image processing from the old builder.
- Add token violation checking.
- Add SCSS linting after selecting a maintained configuration.
- Add tests and CI-ready `npm run check`.

### Milestone 4 — project presets

- Add React TypeScript and Vue TypeScript presets only after the Vanilla foundation is stable.
- Presets contain framework entry files and official Vite plugins, not copies of the foundation.
- Consider a future `create-frontend-kit` generator only after the presets prove useful in real projects.

### Milestone 5 — WordPress integration

- Add a WordPress Vite mode with a dedicated output directory and build manifest.
- Document PHP-side manifest consumption and development-server integration.
- Keep WordPress integration optional and outside the framework-neutral foundation.

## Definition of done for the first delivery

- Fresh `npm install` succeeds on a documented supported Node.js version.
- `npm run dev` starts a working Vanilla TypeScript demo.
- `npm run typecheck`, `npm run check` and `npm run build` succeed.
- Sass API files do not emit CSS when imported alone.
- Theme colors can be changed without editing component/application styles.
- Direct color literals outside token/theme files fail the token check.
- Font conversion works through an npm script and is not coupled to Gulp.
- Source repositories remain unchanged.

## Working notes for the next chat

1. Inspect Git status before editing; this repository initially had no commits.
2. Re-read this plan and the BedDrop `AGENTS.md`.
3. Check current official Vite and Sass documentation before choosing versions or config fields.
4. Implement Milestone 1 before expanding the tool suite.
5. Prefer a small working system over placeholder directories and non-functional scripts.
6. Preserve useful behavior from the old builder, but do not preserve Gulp-specific abstractions.
