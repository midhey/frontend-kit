export default {
  fonts: {
    sourceDir: 'src/assets/fonts/source',
    outputDir: 'public/fonts',
    stylesheet: 'src/styles/generated/_fonts.scss',
    publicPath: '/fonts',
    formats: ['woff2', 'woff'],
    fontDisplay: 'swap',
    faces: [],
    inferFromFilenames: true,
  },
  images: {
    sourceDir: 'src/assets/images/source',
    outputDir: 'public/images',
    formats: ['webp', 'avif'],
    copyOriginals: true,
    quality: {
      webp: 80,
      avif: 50,
    },
    effort: {
      webp: 4,
      avif: 4,
    },
  },
  tokenCheck: {
    includeDir: 'src/styles',
    allowedDirs: ['src/styles/foundation/tokens', 'src/styles/themes'],
  },
};
