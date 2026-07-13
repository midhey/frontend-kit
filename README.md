# Frontend Kit

A framework-agnostic frontend foundation and Vanilla TypeScript reference app powered by Vite and Sass.

## Requirements

- Node.js 20.19+ or 22.12+
- npm 10+

## Commands

```sh
npm install
npm run dev
npm run check
npm run build
npm run preview
```

The Vanilla production build is written to `dist/vanilla/`; the separate output keeps `dist/wordpress/` intact when the commands are run in either order.

See `docs/style-system.md` for the Sass boundary and `docs/tokens.md` for the runtime token model.

## Fonts

Place `.ttf` or `.otf` sources in `src/assets/fonts/source/`, then run:

```sh
npm run assets:fonts
```

Explicit face metadata in `frontend-kit.config.mjs` is the reliable option. Filename inference is enabled for unconfigured files and recognises common weight and style suffixes. Generated webfonts are written to `public/fonts/`; generated `@font-face` rules are loaded automatically from `src/styles/generated/_fonts.scss`. The ignored asset manifest safely prunes only outputs managed by the font pipeline.

## Images and quality gates

Place source images in `src/assets/images/source/` and run `npm run assets:images`. Configuration controls original copying, WebP/AVIF output, quality, and effort. See `docs/images.md`.

`npm run check` runs JavaScript/TypeScript linting, SCSS linting, token-boundary checks, tests, and TypeScript checking. See `docs/quality-gates.md`.

## Framework presets

Thin React TypeScript and Vue TypeScript workspaces reuse the same styles, tokens, public assets, and asset CLI tools without copying foundation code. Run `npm run check:presets` or `npm run build:presets`; see `docs/presets.md` for individual development commands.

## WordPress

The optional WordPress mode generates a dedicated `dist/wordpress/manifest.json` and provides a WordPress 6.5+ PHP loader for production assets and the Vite development server. Run `npm run build:wordpress`; see `docs/wordpress.md` for theme integration.
