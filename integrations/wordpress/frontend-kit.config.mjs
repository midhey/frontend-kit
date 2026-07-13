export default {
  fonts: {
    sourceDir: '../../src/assets/fonts/source',
    outputDir: './public/fonts',
    stylesheet: '../../src/styles/generated/_fonts.wordpress.scss',
    manifest: '../../.cache/assets/wordpress-fonts.json',
    publicPath: '/fonts',
    formats: ['woff2', 'woff'],
    fontDisplay: 'swap',
    faces: [],
    inferFromFilenames: true,
  },
  images: {
    sourceDir: '../../src/assets/images/source',
    outputDir: './public/images',
    manifest: '../../.cache/assets/wordpress-images.json',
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
};
