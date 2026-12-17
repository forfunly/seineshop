import {fileURLToPath} from 'node:url';
import {readFileSync, realpathSync} from 'node:fs';
import {defineConfig} from 'vite';
import {hydrogen} from '@shopify/hydrogen/vite';
import {oxygen} from '@shopify/mini-oxygen/vite';
import {reactRouter} from '@react-router/dev/vite';

const MESSAGES = fileURLToPath(new URL('./app/locales/messages.json', import.meta.url));
const LOCALE_MODULE = 'virtual:seine-locale/';

// The browser receives one language dictionary at a time instead of the full translation table.
// Server rendering keeps importing app/locales/messages.json directly.
function localeDictionaries() {
  return {
    name: 'seine-locale-dictionaries',
    enforce: 'pre',
    async resolveId(id, importer, options) {
      if (id.startsWith(LOCALE_MODULE)) return `\0${id}`;
      if (options?.ssr || !importer || !id.endsWith('messages.json')) return null;
      const resolved = await this.resolve(id, importer, {...options, skipSelf: true});
      return resolved?.id.split('?')[0] === MESSAGES ? '\0seine-locale-client-table' : null;
    },
    load(id) {
      if (id === '\0seine-locale-client-table') return 'export default {};';
      if (!id.startsWith(`\0${LOCALE_MODULE}`)) return null;
      const code = id.slice(LOCALE_MODULE.length + 1);
      if (!['ja', 'de'].includes(code)) throw new Error(`Unknown locale dictionary: ${code}`);
      this.addWatchFile(MESSAGES);
      const table = JSON.parse(readFileSync(MESSAGES, 'utf8'));
      const dictionary = Object.fromEntries(Object.entries(table).flatMap(([key, value]) => value?.[code] ? [[key, value[code]]] : []));
      return `export default ${JSON.stringify(dictionary)};`;
    },
  };
}

export default defineConfig({
  plugins: [localeDictionaries(), hydrogen(), oxygen(), reactRouter()],
  resolve: {
    alias: {
      // Vite's native tsconfig path resolver does not cover JavaScript
      // projects that use jsconfig.json, so define Hydrogen's app alias here.
      '~': fileURLToPath(new URL('./app', import.meta.url)),
    },
    tsconfigPaths: true,
  },
  build: {
    // Allow a strict Content-Security-Policy
    // without inlining assets as base64:
    assetsInlineLimit: 0,
  },
  ssr: {
    optimizeDeps: {
      /**
       * Include dependencies here if they throw CJS<>ESM errors.
       * For example, for the following error:
       *
       * > ReferenceError: module is not defined
       * >   at node_modules/example-dep/index.js:1:1
       *
       * Include 'example-dep' in the array below.
       * @see https://vitejs.dev/config/dep-optimization-options
       */
      include: [
        'react-router > set-cookie-parser',
        'react-router > cookie',
        'react-router',
      ],
    },
  },
  server: {
    // Worktrees may reuse the main checkout's dependencies through a symlink.
    fs: {allow: [fileURLToPath(new URL('.', import.meta.url)), realpathSync(fileURLToPath(new URL('./node_modules', import.meta.url)))]},
    // Shopify's official preview forwards through Cloudflare before rebranding its URL.
    allowedHosts: ['.tryhydrogen.dev', '.trycloudflare.com'],
  },
});
