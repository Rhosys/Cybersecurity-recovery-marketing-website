import { defineConfig } from 'astro/config';

// Fully static output, published to S3 behind CloudFront.
// Every page is a directory with index.html so URLs end in "/".
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://recovery.rhosys.ch',
  trailingSlash: 'always',
  output: 'static',
  compressHTML: true,
  devToolbar: { enabled: false },
  build: {
    format: 'directory',
    assets: '_astro',
    // The CSP allows only same-origin styles; never inline them.
    inlineStylesheets: 'never',
  },
  vite: {
    build: {
      // Never inline fonts/scripts as data: URIs (CSP + cacheability).
      assetsInlineLimit: 0,
    },
  },
});
