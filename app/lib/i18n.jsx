import {useLocation} from 'react-router';
import {localeFromPath, localizePath, LOCALES, stripLocale} from './locale';
// Server builds and tests read the full table. Client builds replace this import with an
// empty object (see vite.config.js) and receive only the current language's dictionary.
import messages from '../locales/messages.json';

/** @type {Record<string, Record<string, string>>} */
const dictionaries = {};
/** @type {Record<string, Promise<boolean>>} */
const pending = {};
/** @type {((code: string) => Promise<{default: Record<string, string>}>) | null} */
let dictionaryLoader = null;
const hasFullTable = Object.keys(messages).length > 0;

function lookup(value, code) {
  return dictionaries[code]?.[value] || messages[value]?.[code];
}
export function hasLocaleMessages(code) {
  return code === 'en' || hasFullTable || Boolean(dictionaries[code]);
}
export function setLocaleMessages(code, dictionary) {
  dictionaries[code] = dictionary;
}
export function setLocaleMessagesLoader(loader) {
  dictionaryLoader = loader;
}
/** A stalled dictionary download counts as failed after this long. */
export const LOCALE_MESSAGES_TIMEOUT_MS = 6000;
/** Server-rendered map of hashed dictionary URLs, read by the retry below. */
export const LOCALE_DICTIONARIES_META = 'seine-locale-dictionaries';
let retryCount = 0;

function dictionaryUrl(code) {
  if (typeof document === 'undefined') return null;
  try {
    const urls = JSON.parse(document.querySelector(`meta[name="${LOCALE_DICTIONARIES_META}"]`)?.getAttribute('content') || '{}');
    return typeof urls[code] === 'string' ? urls[code] : null;
  } catch {
    return null;
  }
}

/**
 * Safari keeps a failed module URL in its module map and rejects a repeated import() of that URL
 * without sending a new request. The retry therefore adds a fresh query string, which forces a real
 * download. It only runs after the first attempt failed, so a dictionary is never downloaded twice.
 * Development builds have no hashed URL and repeat the normal import instead.
 */
function retryDictionary(code, loader) {
  const url = dictionaryUrl(code);
  if (!url) return loader(code);
  const retryUrl = new URL(url, globalThis.location?.href);
  retryCount += 1;
  retryUrl.searchParams.set('retry', String(retryCount));
  return import(/* @vite-ignore */ retryUrl.href);
}

/**
 * Loads one language dictionary, retrying once after a failed download.
 * Resolves true when the dictionary is available and false when both attempts failed or the
 * download did not finish within `timeoutMs`. It never rejects, so callers decide how to keep the
 * page in its server-rendered language. A download that finishes after the timeout is still kept.
 * @param {string} code
 * @param {{timeoutMs?: number}} [options]
 * @returns {Promise<boolean>}
 */
export function loadLocaleMessages(code, {timeoutMs = LOCALE_MESSAGES_TIMEOUT_MS} = {}) {
  if (hasLocaleMessages(code)) return Promise.resolve(true);
  if (!dictionaryLoader) return Promise.resolve(false);
  if (pending[code]) return pending[code];
  const loader = dictionaryLoader;
  const download = Promise.resolve()
    .then(() => loader(code))
    .catch(() => retryDictionary(code, loader))
    .then(
      (module) => {
        setLocaleMessages(code, module.default);
        return true;
      },
      () => false,
    );
  let timer;
  const timeout = new Promise((resolve) => {
    timer = setTimeout(resolve, timeoutMs, false);
  });
  const attempt = Promise.race([download, timeout]).then((ready) => {
    clearTimeout(timer);
    // Allow a later navigation to try again.
    if (!ready && pending[code] === attempt) delete pending[code];
    return ready;
  });
  pending[code] = attempt;
  return attempt;
}

/**
 * Root client middleware for navigations into another language: the dictionary downloads in
 * parallel with the route data, so the next page renders translated on its first paint. Requests
 * in a language that is already loaded (including cart submissions and revalidations) pass
 * straight through, so they add no requests.
 * If the dictionary fails or stalls, a full page load gets server-rendered text in the new
 * language, unless the navigation was already cancelled by a newer one.
 * @param {{request: Request}} args
 * @param {() => Promise<unknown>} next
 * @param {(url: string) => void} [reload]
 */
export async function localeMessagesMiddleware({request}, next, reload = (url) => window.location.assign(url)) {
  const code = localeFromPath(new URL(request.url).pathname).code;
  if (hasLocaleMessages(code)) return next();
  const [ready, result] = await Promise.all([loadLocaleMessages(code), next()]);
  if (ready || request.signal.aborted) return result;
  reload(request.url);
  return new Promise(() => {});
}

/** @type {Array<{pattern: RegExp, render: (match: RegExpMatchArray, ja: boolean, code: string) => string}>} */
const PATTERNS = [
  {
    pattern: /^Search results for “([\s\S]+)”$/,
    render: (m, ja) => ja ? `「${m[1]}」の検索結果` : `Suchergebnisse für „${m[1]}“`,
  },
  {
    pattern: /^Welcome, (.+)$/,
    render: (m, ja) => (ja ? `${m[1]}さん、ようこそ` : `Willkommen, ${m[1]}`),
  },
  {
    pattern: /^(.+) guides & comparisons$/i,
    render: (m, ja) =>
      ja ? `${m[1]}のガイド・比較` : `${m[1]}: Ratgeber & Vergleiche`,
  },
  {
    pattern: /^Read (.+)$/,
    render: (m, ja, code) =>
      ja
        ? `${lookup(m[1], code) || m[1]}を読む`
        : `${lookup(m[1], code) || m[1]} lesen`,
  },
  {
    pattern: /^Up to (.+)$/,
    render: (m, ja) => (ja ? `最大${m[1]}` : `Bis zu ${m[1]}`),
  },
  {
    pattern: /^\(items: (\d+)\)$/,
    render: (m, ja) => (ja ? `（${m[1]}点）` : `(${m[1]} Artikel)`),
  },
  {
    pattern: /^Remove gift card ending in (.+)$/,
    render: (m, ja) =>
      ja
        ? `末尾${m[1]}のギフトカードを削除`
        : `Gutschein mit Endung ${m[1]} entfernen`,
  },
  {
    pattern:
      /^Explore (.+) at SeineShop\. Compare product specifications, materials and compatibility to find the right choice for your everyday needs\.$/,
    render: (m, ja) =>
      ja
        ? `SeineShopのコレクションから、毎日に合うアイテムを。仕様、素材、対応機種を比較してお選びください。`
        : `Entdecke die SeineShop-Kollektion. Vergleiche Spezifikationen, Materialien und Kompatibilität für deinen Alltag.`,
  },
];

/** @returns {any} */
export function translate(value, code) {
  if (typeof value !== 'string' || code === 'en') return value;
  const direct = lookup(value, code);
  if (direct) return direct;
  const ja = code === 'ja';
  for (const {pattern, render} of PATTERNS) {
    const match = value.match(pattern);
    if (match) return render(match, ja, code);
  }
  return value;
}
export function useLocale() {
  const {pathname} = useLocation();
  const locale = localeFromPath(pathname);
  return {
    locale,
    t: (value) => translate(value, locale.code),
    localize: (path) => localizePath(path, locale),
  };
}
export function LanguageSelector() {
  const {pathname, search} = useLocation();
  const {locale} = useLocale();
  const languageSearch = stripLocale(pathname).startsWith('/products/')
    ? ''
    : search;
  return (
    <nav className="language-selector" aria-label="Language">
      {LOCALES.map((item) => (
        <a
          key={item.code}
          href={`${localizePath(pathname, item)}${languageSearch}`}
          lang={item.code}
          aria-current={locale.code === item.code ? 'true' : undefined}
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
}
