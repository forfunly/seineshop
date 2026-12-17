import {useEffect, useState} from 'react';
import {useLocation} from 'react-router';
import {localeFromPath, localizePath, LOCALES, stripLocale} from './locale';
// Server builds and tests read the full table. Client builds replace this import with an
// empty object (see vite.config.js) and receive only the current language's dictionary.
import messages from '../locales/messages.json';

/** @type {Record<string, Record<string, string>>} */
const dictionaries = {};
/** @type {Record<string, Promise<void>>} */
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
export function loadLocaleMessages(code) {
  if (hasLocaleMessages(code) || !dictionaryLoader) return Promise.resolve();
  pending[code] ||= dictionaryLoader(code)
    .then((module) => setLocaleMessages(code, module.default))
    .catch(() => {
      delete pending[code];
    });
  return pending[code];
}
// A client-side language change (for example the market selector redirect) can reach a
// language whose dictionary is not loaded yet. The root remounts its page once it arrives.
export function useLocaleMessagesVersion(code) {
  const [loaded, setLoaded] = useState(0);
  useEffect(() => {
    if (hasLocaleMessages(code)) return undefined;
    let active = true;
    void loadLocaleMessages(code).then(() => {
      if (active) setLoaded((count) => count + 1);
    });
    return () => {
      active = false;
    };
  }, [code]);
  return loaded;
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
