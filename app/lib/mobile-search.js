import {categories} from '../data/navigation.js';
import {localeFromPath, localizePath, stripLocale} from './locale.js';

const LIMIT = 10;
const MAX_LENGTH = 120;
const sources = new WeakMap();
const storageKey = (language) => `seine-search-recent-v1:${language}`;
export const searchScope = (value) => categories.some(({handle}) => handle === value) ? value : '';
export const searchTerm = (value) => typeof value === 'string' ? value.trim().slice(0, MAX_LENGTH) : '';

export function readRecentSearches(storage, language) {
  try {
    const parsed = JSON.parse(storage?.getItem(storageKey(language)) || '[]');
    return Array.isArray(parsed)
      ? [...new Set(parsed.filter((value) => typeof value === 'string' && value.length <= MAX_LENGTH).map(searchTerm).filter(Boolean))].slice(0, LIMIT)
      : [];
  } catch {return [];}
}
export function rememberSearch(storage, language, value) {
  const term = searchTerm(value);
  const recent = readRecentSearches(storage, language);
  if (!term) return recent;
  const next = [term, ...recent.filter((item) => item !== term)].slice(0, LIMIT);
  try {storage?.setItem(storageKey(language), JSON.stringify(next));} catch { /* Search works without device storage. */ }
  return next;
}
export function deviceSearchStorage() {
  try {return typeof window === 'undefined' ? undefined : window.localStorage;} catch {return undefined;}
}
export function searchInputUrl(pathname, search = '') {
  const params = new URLSearchParams(search);
  const scope = params.get('scope') === 'collection'
    ? categories.find(({url}) => stripLocale(pathname) === url)?.handle
    : searchScope(params.get('category'));
  return `${localizePath('/search/input', localeFromPath(pathname))}${scope ? `?${new URLSearchParams({category: scope})}` : ''}`;
}
function safeSource(url, pathname) {
  if (typeof url !== 'string' || url.length > 4096 || !url.startsWith('/') || (url.includes('\\') || [...url].some((char) => char.charCodeAt(0) <= 32)) || url.startsWith('//')) return false;
  try {
    const parsed = new URL(url, 'https://local.invalid');
    return parsed.origin === 'https://local.invalid' && localeFromPath(parsed.pathname).code === localeFromPath(pathname).code && stripLocale(parsed.pathname) !== '/search/input';
  } catch {return false;}
}
// Browser-instance-only evidence; nothing stored in shared SSR state or history internals.
export function rememberSearchSource(browser, source) {
  if (!browser || !safeSource(source.url, source.url) || typeof source.key !== 'string') return;
  let entries = sources.get(browser);
  if (!entries) {entries = new Map(); sources.set(browser, entries);}
  entries.delete(source.key);
  entries.set(source.key, source.url);
  if (entries.size > 30) entries.delete(entries.keys().next().value);
}
export function searchReturnUrl(browser, source, pathname) {
  if (browser && source && safeSource(source.url, pathname) && sources.get(browser)?.get(source.key) === source.url) return source.url;
  return localizePath('/', localeFromPath(pathname));
}
