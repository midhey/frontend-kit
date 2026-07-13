# Image pipeline

The image pipeline is a standalone Node.js CLI built on Sharp. It recursively discovers supported files, preserves their relative directories, optionally copies originals, and generates WebP and AVIF variants without rewriting HTML.

Configure `images` in `frontend-kit.config.mjs`:

```js
{
  sourceDir: 'src/assets/images/source',
  outputDir: 'public/images',
  manifest: '.cache/assets/images.json',
  formats: ['webp', 'avif'],
  copyOriginals: true,
  quality: { webp: 80, avif: 50 },
  effort: { webp: 4, avif: 4 },
}
```

Run `npm run assets:images`. PNG and JPEG sources are auto-oriented and converted. PNG, JPEG, SVG, GIF, ICO, WebP, and AVIF originals can be copied.

The ignored manifest records source and encoder fingerprints. An identical run skips Sharp before encoding and keeps output modification times intact. When a source or configured format is removed, the pipeline prunes only files recorded in its previous manifest; unrelated files in `public/images/` are left untouched.
