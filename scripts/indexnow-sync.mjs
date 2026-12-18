#!/usr/bin/env node
// IndexNow sync for the production storefront.
// Reads the public /sitemap.xml tree, compares it with the previous snapshot and
// notifies IndexNow (Bing and other participating engines) about URLs that were
// added, whose lastmod moved forward, whose content hash changed (URLs without
// lastmod, e.g. policies) or that were removed and now answer 404/410/301/308.
// Default is a dry run; pass --submit to send. Rules: docs/rules/seo.md#indexnow.
import {createHash} from 'node:crypto';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {INDEXNOW_KEY, INDEXNOW_KEY_PATH} from '../app/lib/indexnow.js';

export const PRODUCTION_ORIGIN = 'https://www.seineshop.com';
export const ENDPOINT = 'https://api.indexnow.org/indexnow';
const DAY = 24 * 60 * 60 * 1000;
const BATCH = 10000;

export function parseArgs(argv) {
  const options = {
    base: PRODUCTION_ORIGIN,
    state: '.cache/tooling/indexnow/state.json',
    logDir: '.cache/tooling/indexnow/logs',
    submit: false,
    max: 500,
    urls: [],
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const value = () => {
      if (i + 1 >= argv.length) throw new Error(`Missing value for ${arg}`);
      return argv[++i];
    };
    if (arg === '--submit') options.submit = true;
    else if (arg === '--base') options.base = value();
    else if (arg === '--state') options.state = value();
    else if (arg === '--log-dir') options.logDir = value();
    else if (arg === '--max') options.max = Number(value());
    else if (arg === '--url') options.urls.push(value());
    else throw new Error(`Unknown argument ${arg}`);
  }
  if (!Number.isSafeInteger(options.max) || options.max < 1) throw new Error('--max must be a positive integer');
  return options;
}

// Only the production HTTPS host may be submitted; preview/local hosts are refused.
export function assertProductionOrigin(base) {
  const url = new URL(base);
  if (url.origin !== PRODUCTION_ORIGIN || url.pathname !== '/' || url.search) {
    throw new Error(`Refusing non-production origin ${base}`);
  }
  return url.origin;
}

export function assertSameOrigin(url, origin) {
  const parsed = new URL(url);
  if (parsed.origin !== origin) throw new Error(`URL outside ${origin}: ${url}`);
  return parsed.href;
}

const decode = (text) => text
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&apos;/g, "'").replace(/&amp;/g, '&');

export function parseSitemapIndex(xml) {
  if (!/<sitemapindex[\s>]/.test(xml)) throw new Error('Not a sitemap index');
  return [...xml.matchAll(/<sitemap>[\s\S]*?<loc>([^<]+)<\/loc>[\s\S]*?<\/sitemap>/g)].map((m) => decode(m[1].trim()));
}

export function parseUrlset(xml) {
  if (!/<urlset[\s>]/.test(xml) || !/<\/urlset>\s*$/.test(xml)) throw new Error('Incomplete urlset');
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, block]) => {
    const loc = /<loc>([^<]+)<\/loc>/.exec(block);
    if (!loc) throw new Error('URL entry without loc');
    const lastmod = /<lastmod>([^<]+)<\/lastmod>/.exec(block);
    return {url: decode(loc[1].trim()), ...(lastmod ? {lastmod: decode(lastmod[1].trim())} : {})};
  });
}

// Stable text fingerprint of the main content; scripts/styles (nonces, analytics)
// and markup are ignored so only visible text changes count.
export function contentHash(html) {
  const main = /<main[\s>][\s\S]*<\/main>/i.exec(html)?.[0] ?? /<body[\s>][\s\S]*<\/body>/i.exec(html)?.[0] ?? html;
  const text = main
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return createHash('sha256').update(text).digest('hex');
}

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({length: Math.min(limit, items.length)}, async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await fn(items[index], index);
    }
  }));
  return results;
}

async function fetchText(fetchImpl, url) {
  const response = await fetchImpl(url, {headers: {'User-Agent': 'SeineShop-IndexNow-Sync/1.0'}, redirect: 'manual'});
  if (response.status !== 200) throw new Error(`HTTP ${response.status} for ${url}`);
  return response.text();
}

// Reads the full sitemap tree; any failed or partial shard aborts the run.
export async function readSnapshot(origin, fetchImpl = fetch) {
  const shards = parseSitemapIndex(await fetchText(fetchImpl, `${origin}/sitemap.xml`))
    .map((loc) => assertSameOrigin(loc, origin));
  if (!shards.length) throw new Error('Sitemap index lists no shards');
  const lists = await mapLimit(shards, 6, async (shard) => parseUrlset(await fetchText(fetchImpl, shard)));
  const urls = {};
  for (const entry of lists.flat()) {
    const url = assertSameOrigin(entry.url, origin);
    if (urls[url]?.lastmod && entry.lastmod && urls[url].lastmod !== entry.lastmod) {
      throw new Error(`Conflicting lastmod for ${url}`);
    }
    urls[url] = entry.lastmod ? {lastmod: entry.lastmod} : (urls[url] || {});
  }
  // URLs without lastmod are tracked through a content fingerprint instead.
  const undated = Object.keys(urls).filter((url) => !urls[url].lastmod);
  const warnings = [];
  await mapLimit(undated, 4, async (url) => {
    try {
      urls[url].hash = contentHash(await fetchText(fetchImpl, url));
    } catch (error) {
      warnings.push(`hash unavailable: ${url}: ${error.message}`);
    }
  });
  return {shards: shards.length, urls, warnings};
}

const newer = (current, previous) => {
  const a = Date.parse(current), b = Date.parse(previous);
  return Number.isFinite(a) && Number.isFinite(b) && a > b;
};

// Pure diff. previous/current: {[url]: {lastmod?, hash?}}.
export function diffSnapshots(previous, current) {
  const changes = [];
  for (const [url, entry] of Object.entries(current)) {
    const before = previous[url];
    if (!before) changes.push({url, reason: 'added'});
    else if (entry.lastmod && before.lastmod && newer(entry.lastmod, before.lastmod)) changes.push({url, reason: 'lastmod'});
    else if (!entry.lastmod && entry.hash && before.hash && entry.hash !== before.hash) changes.push({url, reason: 'content'});
  }
  for (const url of Object.keys(previous)) if (!current[url]) changes.push({url, reason: 'removed'});
  return changes;
}

const GONE = new Set([301, 308, 404, 410]);

export async function syncIndexNow(options, {fetchImpl = fetch, now = Date.now(), readState, writeState, writeLog} = {}) {
  const origin = assertProductionOrigin(options.base);
  const keyLocation = `${origin}${INDEXNOW_KEY_PATH}`;
  const log = {startedAt: new Date(now).toISOString(), mode: options.submit ? 'submit' : 'dry-run', origin, keyLocation};
  const previous = await readState();
  const submitted = Object.fromEntries(Object.entries(previous?.submitted || {}).filter(([, at]) => now - Date.parse(at) < 7 * DAY));
  let candidates;
  let next;
  let deferred = [];

  if (options.urls.length) {
    // Manual mode (acceptance sampling): explicit production URLs only, state untouched.
    candidates = options.urls.map((url) => ({url: assertSameOrigin(url, origin), reason: 'manual'}));
  } else {
    const snapshot = await readSnapshot(origin, fetchImpl);
    log.shards = snapshot.shards;
    log.urlCount = Object.keys(snapshot.urls).length;
    log.warnings = snapshot.warnings;
    const before = previous?.urls || {};
    const beforeCount = previous?.snapshotCount ?? Object.keys(before).length;
    if (beforeCount && log.urlCount < beforeCount * 0.8) {
      log.result = 'aborted: sitemap shrank by more than 20%';
      log.previousCount = beforeCount;
      await writeLog(log);
      return {exitCode: 2, log};
    }
    if (!previous) {
      log.result = 'baseline recorded; nothing submitted on first run';
      if (options.submit) await writeState({version: 1, updatedAt: log.startedAt, urls: snapshot.urls, submitted: {}});
      await writeLog(log);
      return {exitCode: 0, log};
    }
    // Keep fingerprints when a page could not be hashed this run.
    for (const [url, entry] of Object.entries(snapshot.urls)) {
      if (!entry.lastmod && !entry.hash && before[url]?.hash) entry.hash = before[url].hash;
    }
    next = {...snapshot.urls};
    candidates = [];
    for (const change of diffSnapshots(before, snapshot.urls)) {
      const recent = submitted[change.url] && now - Date.parse(submitted[change.url]) < DAY;
      if (recent) {
        deferred.push({...change, why: 'submitted within 24h'});
        continue;
      }
      if (candidates.length >= options.max) {
        deferred.push({...change, why: 'batch limit'});
        continue;
      }
      if (change.reason === 'removed') {
        const response = await fetchImpl(change.url, {method: 'GET', redirect: 'manual', headers: {'User-Agent': 'SeineShop-IndexNow-Sync/1.0'}});
        if (!GONE.has(response.status)) {
          deferred.push({...change, why: `still HTTP ${response.status}`});
          continue;
        }
        change.status = response.status;
      }
      candidates.push(change);
    }
    // Deferred URLs keep their previous record so the change is retried later.
    for (const {url} of deferred) {
      if (before[url]) next[url] = before[url];
      else delete next[url];
    }
  }

  log.candidates = candidates;
  log.deferred = deferred;
  if (candidates.length > options.max) {
    log.result = `aborted: ${candidates.length} URLs exceed --max ${options.max}`;
    await writeLog(log);
    return {exitCode: 2, log};
  }
  const commit = async (failed = new Set()) => {
    if (!next || !options.submit) return;
    for (const url of failed) {
      if (previous.urls[url]) next[url] = previous.urls[url];
      else delete next[url];
    }
    await writeState({version: 1, updatedAt: log.startedAt, snapshotCount: log.urlCount, urls: next, submitted});
  };
  if (!candidates.length) {
    log.result = 'no changes';
    await commit();
    await writeLog(log);
    return {exitCode: 0, log};
  }
  if (!options.submit) {
    log.result = `dry-run: ${candidates.length} URLs would be submitted`;
    await writeLog(log);
    return {exitCode: 0, log};
  }
  log.responses = [];
  const failed = new Set();
  for (let i = 0; i < candidates.length; i += BATCH) {
    const batch = candidates.slice(i, i + BATCH).map(({url}) => url);
    const response = await fetchImpl(ENDPOINT, {
      method: 'POST',
      headers: {'Content-Type': 'application/json; charset=utf-8', 'User-Agent': 'SeineShop-IndexNow-Sync/1.0'},
      body: JSON.stringify({host: new URL(origin).host, key: INDEXNOW_KEY, keyLocation, urlList: batch}),
    });
    const body = (await response.text()).slice(0, 500);
    log.responses.push({status: response.status, count: batch.length, body});
    if (response.status === 200 || response.status === 202) {
      for (const url of batch) submitted[url] = log.startedAt;
    } else {
      for (const url of batch) failed.add(url);
      // 429 and other errors: stop; remaining URLs are retried next run.
      for (const url of candidates.slice(i + BATCH).map((c) => c.url)) failed.add(url);
      break;
    }
  }
  await commit(failed);
  log.result = failed.size ? `failed: ${failed.size} URLs not accepted` : `submitted ${candidates.length} URLs`;
  await writeLog(log);
  return {exitCode: failed.size ? 1 : 0, log};
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const readState = async () => {
    try {
      const state = JSON.parse(await readFile(options.state, 'utf8'));
      if (state?.version !== 1 || typeof state.urls !== 'object') throw new Error('Unsupported state file');
      return state;
    } catch (error) {
      if (error.code === 'ENOENT') return null;
      throw error;
    }
  };
  const writeState = async (state) => {
    await mkdir(dirname(options.state), {recursive: true});
    await writeFile(options.state, `${JSON.stringify(state)}\n`);
  };
  const writeLog = async (log) => {
    await mkdir(options.logDir, {recursive: true});
    const file = join(options.logDir, `indexnow-${log.startedAt.replace(/[:.]/g, '-')}.json`);
    await writeFile(file, `${JSON.stringify(log, null, 2)}\n`);
    process.stdout.write(`${JSON.stringify({result: log.result, urlCount: log.urlCount, candidates: log.candidates?.length || 0,
      deferred: log.deferred?.length || 0, responses: log.responses?.map(({status, count}) => ({status, count})), log: file})}\n`);
  };
  const {exitCode} = await syncIndexNow(options, {readState, writeState, writeLog});
  process.exitCode = exitCode;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((error) => {
    console.error(`indexnow-sync failed: ${error.message}`);
    process.exitCode = 1;
  });
}
