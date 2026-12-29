import react from '@vitejs/plugin-react';
import { build, type Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import about from './package.json' with { type: 'json' };

/**
 * Some lessons run React apps in a frame of their own. For them React is packed once more, as one text that can be put
 * into the frame: `virtual:box` (React and src/box/boot.ts) and `virtual:box-more` (routes, loading data, a store).
 * It is the development version, because that one says what is wrong.
 * `virtual:serve` is the small Express with its packages, for the lessons about servers. See src/serve.
 */
const CLOUD = ['cloud', 'rules', 'sdk', 'admin'].map((x) => `cloud/${x}`);
const box = (): Plugin => ({
  name: 'box',
  resolveId: (id) => (/^virtual:(box(-more)?|serve)$/.test(id) ? `\0${id}` : null),
  async load(id) {
    if (!/^\0virtual:(box(-more)?|serve)$/.test(id)) return null;
    const more = id.endsWith('more');
    const serve = id.endsWith('serve');
    for (const f of serve ? ['boot', 'run', 'express', 'http', 'path', 'packages', 'client', 'clock', 'say', 'data', 'mongo', 'mongoose', 'testing', 'sockets', 'io', 'net', 'trial'].map((x) => `serve/${x}`).concat(CLOUD) : ['box/boot', 'box/more', ...CLOUD]) this.addWatchFile(`${import.meta.dirname}/src/${f}.ts`);
    const made = await build({
      configFile: false,
      logLevel: 'error',
      mode: 'development',
      define: { 'process.env.NODE_ENV': '"development"' },
      resolve: { conditions: ['development', 'browser', 'module', 'import', 'default'] },
      build: {
        write: false,
        minify: true,
        target: 'chrome110',
        lib: { entry: `${import.meta.dirname}/src/${serve ? 'serve/boot' : more ? 'box/more' : 'box/boot'}.ts`, formats: ['iife'], name: serve ? 'Serve' : more ? 'More' : 'Box' },
        rolldownOptions: more ? { external: ['react', 'react-dom', 'react/jsx-runtime'], output: { globals: { react: 'Box.shelf.react', 'react-dom': 'Box.shelf["react-dom"]', 'react/jsx-runtime': 'Box.shelf["react/jsx-runtime"]' } } } : {},
      },
    });
    const [first] = (Array.isArray(made) ? made : [made]) as { output: { code?: string }[] }[];
    return `export default ${JSON.stringify(first!.output[0]!.code)}`;
  },
});

// Relative paths, because the app loads its files from inside the APK.
export default defineConfig({
  base: './',
  define: { VERSION: JSON.stringify(about.version) },
  plugins: [react(), box()],
  build: {
    target: 'chrome110',
    chunkSizeWarningLimit: 2500,
    // Android sometimes leaves out files that begin with a _.
    rolldownOptions: { output: { chunkFileNames: (c) => `assets/${c.name.replace(/^_+(virtual_)?/, '')}-[hash].js` } },
  },
  test: { include: ['tests/**/*.test.ts'], testTimeout: 60_000 },
});
