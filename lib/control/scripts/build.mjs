// Build src/*.ts into classic scripts next to package.json (IIFEs that set a global),
// so index.html <script> tags and the worker's importScripts load them unchanged.
import { build } from 'esbuild';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const banner = { js: '/* Generated from lib/control/src by `npm run build` (lib/control). Do not edit. */' };
for (const name of ['layers', 'control']) {
  await build({
    entryPoints: [join(root, 'src', `${name}.ts`)], outfile: join(root, `${name}.js`),
    bundle: true, format: 'iife', target: 'es2020', charset: 'utf8', banner, logLevel: 'warning',
  });
  console.log(`built ${name}.js`);
}
