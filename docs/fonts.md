# Font pipeline

The font converter is a standalone Node.js CLI and is not coupled to Vite or Gulp.

## Configuration

Edit the `fonts` section of `frontend-kit.config.mjs`:

```js
{
  sourceDir: 'src/assets/fonts/source',
  outputDir: 'public/fonts',
  stylesheet: 'src/styles/generated/_fonts.scss',
  publicPath: '/fonts',
  formats: ['woff2', 'woff'],
  fontDisplay: 'swap',
  faces: [
    {
      file: 'Example-Bold.ttf',
      family: 'Example',
      weight: 700,
      style: 'normal',
    },
  ],
  inferFromFilenames: true,
}
```

Explicit metadata is preferred. When inference is enabled, unconfigured TTF and OTF files are parsed for common markers: Thin, ExtraLight, Light, Regular, Medium, SemiBold, Bold, ExtraBold, Black, Italic, and Oblique.

The tool validates source and output magic bytes, writes through an atomic temporary file, and uses SHA-256 to leave identical outputs untouched. Its generated SCSS is deterministic and must not be edited manually. If the source directory exists but is empty, the command succeeds and leaves a generated header-only stylesheet.

An alternative config file can be supplied with `node tools/fonts.mjs --config path/to/config.mjs`.
