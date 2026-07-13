import { fileURLToPath, URL } from 'node:url';

import { defineConfig } from 'vite';

const repositoryRoot = fileURLToPath(new URL('../..', import.meta.url));
const outputDir = fileURLToPath(new URL('../../dist/wordpress', import.meta.url));
const entry = fileURLToPath(new URL('./main.ts', import.meta.url));
const developmentStyles = fileURLToPath(new URL('./styles.dev.scss', import.meta.url));
const productionStyles = fileURLToPath(new URL('./styles.build.scss', import.meta.url));
const sharedPublicDir = fileURLToPath(new URL('../../public', import.meta.url));
const wordpressPublicDir = fileURLToPath(new URL('./public', import.meta.url));

function getDevelopmentServer() {
  const origin = process.env.FRONTEND_KIT_VITE_ORIGIN ?? 'http://localhost:5173';
  const url = new URL(origin);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('FRONTEND_KIT_VITE_ORIGIN должен быть HTTP(S) URL.');
  }

  const port = Number(url.port || (url.protocol === 'https:' ? 443 : 80));
  return { origin: url.origin, host: url.hostname, port, protocol: url.protocol };
}

export default defineConfig(({ command }) => {
  const development = getDevelopmentServer();
  const wordpressOrigin = process.env.FRONTEND_KIT_WORDPRESS_ORIGIN;

  return {
    root: repositoryRoot,
    base: './',
    publicDir: command === 'serve' ? sharedPublicDir : wordpressPublicDir,
    resolve: {
      alias: {
        '@frontend-kit-wordpress-styles':
          command === 'serve' ? developmentStyles : productionStyles,
      },
    },
    server: {
      host: development.host,
      port: development.port,
      strictPort: true,
      origin: development.origin,
      cors: wordpressOrigin ? { origin: wordpressOrigin } : true,
      hmr: {
        host: development.host,
        clientPort: development.port,
        protocol: development.protocol === 'https:' ? 'wss' : 'ws',
      },
    },
    build: {
      target: 'es2022',
      outDir: outputDir,
      emptyOutDir: true,
      manifest: 'manifest.json',
      rollupOptions: {
        input: entry,
      },
    },
  };
});
