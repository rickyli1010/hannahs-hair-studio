import { defineConfig, passthroughImageService } from 'astro/config';

export default defineConfig({
  // Keeps the spaces between words and links exactly as written.
  compressHTML: false,
  // The photos are already resized and compressed.
  image: { service: passthroughImageService() },
  // Without this, media queries are rewritten in a form Safari before 16.4 ignores.
  vite: { build: { cssTarget: ['chrome111', 'edge111', 'firefox113', 'safari15.4', 'ios15.4'] } },
  devToolbar: { enabled: false },
  server: { port: 4321 }
});
