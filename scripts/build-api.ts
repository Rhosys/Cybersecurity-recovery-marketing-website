/** Bundles the Lambda into api/dist/index.mjs. The AWS SDK comes with the Node.js runtime. */
import { build } from 'esbuild';

await build({
  entryPoints: ['api/src/index.ts'],
  outfile: 'api/dist/index.mjs',
  bundle: true,
  platform: 'node',
  target: 'node22',
  format: 'esm',
  minify: false,
  sourcemap: false,
  legalComments: 'none',
  external: ['@aws-sdk/*'],
  // ESM bundles still need require() for some node built-ins pulled in by deps.
  banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" },
  logLevel: 'info',
});
