import {fileURLToPath} from 'node:url';
import {readFileSync, realpathSync} from 'node:fs';
import {defineConfig} from 'vite';
import {hydrogen} from '@shopify/hydrogen/vite';
import {oxygen} from '@shopify/mini-oxygen/vite';
import {reactRouter} from '@react-router/dev/vite';

const MESSAGES = fileURLToPath(new URL('./app/locales/messages.json', import.meta.url));
const LOCALE_MODULE = 'virtual:seine-locale/';
const LOCALE_URLS_MODULE = 'virtual:seine-locale-urls';
const LOCALE_CODES = ['ja', 'de'];
// The client build runs before the server build in the same process. It records the hashed
// dictionary chunk URLs here so server rendering can emit a modulepreload for the current language.
const CLIENT_DICTIONARY_URLS = Symbol.for('seineshop.localeDictionaryUrls');

// The browser receives one language dictionary at a time instead of the full translation table.
// Server rendering keeps importing app/locales/messages.json directly.
function localeDictionaries() {
  return {
    name: 'seine-locale-dictionaries',
    enforce: 'pre',
    async resolveId(id, importer, options) {
      if (id.startsWith(LOCALE_MODULE) || id === LOCALE_URLS_MODULE) return `\0${id}`;
      if (options?.ssr || !importer || !id.endsWith('messages.json')) return null;
      const resolved = await this.resolve(id, importer, {...options, skipSelf: true});
      return resolved?.id.split('?')[0] === MESSAGES ? '\0seine-locale-client-table' : null;
    },
    load(id) {
      if (id === '\0seine-locale-client-table') return 'export default {};';
      if (id === `\0${LOCALE_URLS_MODULE}`) {
        // Only the production server build knows the hashed client chunk names; dev and the
        // client bundle get an empty map and simply skip the preload hint.
        if (this.environment.config.consumer !== 'server' || this.environment.mode !== 'build') return 'export default {};';
        const urls = globalThis[CLIENT_DICTIONARY_URLS] || {};
        const missing = LOCALE_CODES.filter((code) => !urls[code]);
        if (missing.length) throw new Error(`Client locale dictionary chunks were not recorded: ${missing.join(', ')}`);
        return `export default ${JSON.stringify(urls)};`;
      }
      if (!id.startsWith(`\0${LOCALE_MODULE}`)) return null;
      const code = id.slice(LOCALE_MODULE.length + 1);
      if (!LOCALE_CODES.includes(code)) throw new Error(`Unknown locale dictionary: ${code}`);
      this.addWatchFile(MESSAGES);
      const table = JSON.parse(readFileSync(MESSAGES, 'utf8'));
      const dictionary = Object.fromEntries(Object.entries(table).flatMap(([key, value]) => value?.[code] ? [[key, value[code]]] : []));
      return `export default ${JSON.stringify(dictionary)};`;
    },
    generateBundle(_options, bundle) {
      if (this.environment.config.consumer !== 'client') return;
      const urls = {};
      for (const chunk of Object.values(bundle)) {
        const code = chunk.type === 'chunk' && chunk.facadeModuleId?.startsWith(`\0${LOCALE_MODULE}`)
          ? chunk.facadeModuleId.slice(LOCALE_MODULE.length + 1)
          : null;
        if (code) urls[code] = `${this.environment.config.base}${chunk.fileName}`;
      }
      globalThis[CLIENT_DICTIONARY_URLS] = urls;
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
