import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {
  syncIndexNow, parseArgs, diffSnapshots, contentHash, assertProductionOrigin, parseUrlset, ENDPOINT,
} from '../scripts/indexnow-sync.mjs';
import {INDEXNOW_KEY, INDEXNOW_KEY_PATH, indexNowKeyResponse} from '../app/lib/indexnow.js';

const O = 'https://www.seineshop.com';
const NOW = Date.parse('2026-12-16T12:00:00Z');
const index = (shards) => `<?xml version="1.0"?><sitemapindex>${shards.map((s) => `<sitemap><loc>${O}${s}</loc></sitemap>`).join('')}</sitemapindex>`;
const urlset = (entries) => `<?xml version="1.0"?>\n<urlset xmlns="x">${entries.map(([path, lastmod]) => `<url><loc>${O}${path}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`).join('')}</urlset>`;

function site({entries, pages = {}, statuses = {}, indexnowStatus = 200}) {
  const posts = [];
  const fetchImpl = async (url, init = {}) => {
    if (url === ENDPOINT) {
      posts.push(JSON.parse(init.body));
      return new Response('', {status: indexnowStatus});
    }
    const path = url.slice(O.length);
    if (path === '/sitemap.xml') return new Response(index(['/sitemap.en.pages-1.xml']));
    if (path === '/sitemap.en.pages-1.xml') return new Response(urlset(entries));
    if (statuses[path]) return new Response('', {status: statuses[path]});
    return new Response(pages[path] ?? `<html><body><main>${path}</main></body></html>`);
  };
  return {fetchImpl, posts};
}

function harness(state) {
  const box = {state, logs: []};
  return {
    box,
    io: {
      readState: async () => box.state && structuredClone(box.state),
      writeState: async (next) => { box.state = next; },
      writeLog: async (log) => { box.logs.push(log); },
    },
  };
}

const run = (options, deps) => syncIndexNow({...parseArgs([]), ...options}, {now: NOW, ...deps});

test('key file is public plain text and matches the route file name', async () => {
  const response = indexNowKeyResponse();
  assert.equal(await response.text(), INDEXNOW_KEY);
  assert.equal(response.headers.get('Content-Type'), 'text/plain; charset=utf-8');
  assert.match(INDEXNOW_KEY, /^[0-9a-f]{32}$/);
  assert.equal(INDEXNOW_KEY_PATH, `/${INDEXNOW_KEY}.txt`);
  assert.ok(readdirSync(new URL('../app/routes/', import.meta.url)).includes(`[${INDEXNOW_KEY}.txt].jsx`));
});

test('only the production origin is accepted', () => {
  assert.equal(assertProductionOrigin('https://www.seineshop.com'), O);
  for (const bad of ['http://localhost:3000', 'https://seineshop.com', 'https://x.myshopify.dev', 'http://www.seineshop.com']) {
    assert.throws(() => assertProductionOrigin(bad));
  }
});

test('first run only records a baseline, and dry runs never write state', async () => {
  const {fetchImpl, posts} = site({entries: [['/products/a', '2026-12-01']]});
  const dry = harness(null);
  await run({}, {fetchImpl, ...dry.io});
  assert.equal(dry.box.state, null);
  const real = harness(null);
  const {exitCode} = await run({submit: true}, {fetchImpl, ...real.io});
  assert.equal(exitCode, 0);
  assert.equal(posts.length, 0);
  assert.deepEqual(Object.keys(real.box.state.urls), [`${O}/products/a`]);
});

test('added, newer lastmod and changed content are submitted once; unchanged and older are not', async () => {
  const previous = {version: 1, urls: {
    [`${O}/products/a`]: {lastmod: '2026-12-01'},
    [`${O}/products/b`]: {lastmod: '2026-12-01'},
    [`${O}/products/c`]: {lastmod: '2026-12-05'},
    [`${O}/policies/refund-policy`]: {hash: contentHash('<main>old</main>')},
    [`${O}/help/api`]: {},
  }, submitted: {}};
  const {fetchImpl, posts} = site({
    entries: [['/products/a', '2026-12-10T00:00:00Z'], ['/products/b', '2026-12-01'], ['/products/c', '2026-12-04'],
      ['/products/new', '2026-12-16'], ['/policies/refund-policy'], ['/help/api', '2026-11-27']],
    pages: {'/policies/refund-policy': '<main>new <script>x()</script></main>'},
  });
  const h = harness(previous);
  const {exitCode, log} = await run({submit: true}, {fetchImpl, ...h.io});
  assert.equal(exitCode, 0);
  assert.equal(posts.length, 1);
  assert.deepEqual(posts[0].urlList.sort(), [`${O}/policies/refund-policy`, `${O}/products/a`, `${O}/products/new`]);
  assert.equal(posts[0].host, 'www.seineshop.com');
  assert.equal(posts[0].key, INDEXNOW_KEY);
  assert.equal(posts[0].keyLocation, `${O}${INDEXNOW_KEY_PATH}`);
  assert.deepEqual(log.candidates.map((c) => c.reason).sort(), ['added', 'content', 'lastmod']);
  // A second run with the same sitemap sends nothing.
  const again = await run({submit: true}, {fetchImpl, now: NOW + 7 * 60 * 60 * 1000, ...h.io});
  assert.equal(again.log.result, 'no changes');
  assert.equal(posts.length, 1);
});

test('lastmod appearing on a previously undated URL is not treated as a change', () => {
  assert.deepEqual(diffSnapshots({[`${O}/support`]: {hash: 'h'}}, {[`${O}/support`]: {lastmod: '2026-12-03'}}), []);
});

test('script and style churn does not change the content fingerprint', () => {
  assert.equal(contentHash('<main><p>Refund</p><script nonce="a">1</script></main>'),
    contentHash('<main> <p>Refund</p>\n<script nonce="b">2</script><style>.x{}</style></main>'));
});

test('removed URLs are submitted only when gone or permanently redirected', async () => {
  const previous = {version: 1, urls: {
    [`${O}/products/gone`]: {lastmod: '2026-12-01'},
    [`${O}/products/moved`]: {lastmod: '2026-12-01'},
    [`${O}/products/still`]: {lastmod: '2026-12-01'},
    [`${O}/products/keep`]: {lastmod: '2026-12-01'},
  }, submitted: {}};
  const {fetchImpl, posts} = site({entries: [['/products/keep', '2026-12-01']], statuses: {'/products/gone': 404, '/products/moved': 301}});
  const h = harness(previous);
  // Allow the shrink guard: 1 of 4 is a 75% drop, so use --max but bypass via bigger baseline below.
  const {log} = await run({submit: true}, {fetchImpl, ...h.io});
  assert.equal(log.result, 'aborted: sitemap shrank by more than 20%');
  assert.equal(posts.length, 0);
  for (let i = 0; i < 20; i++) previous.urls[`${O}/products/k${i}`] = {lastmod: '2026-12-01'};
  const entries = [['/products/keep', '2026-12-01'], ...Array.from({length: 20}, (_, i) => [`/products/k${i}`, '2026-12-01'])];
  const s2 = site({entries, statuses: {'/products/gone': 404, '/products/moved': 301}});
  const h2 = harness(previous);
  const result = await run({submit: true}, {fetchImpl: s2.fetchImpl, ...h2.io});
  assert.deepEqual(s2.posts[0].urlList.sort(), [`${O}/products/gone`, `${O}/products/moved`]);
  assert.deepEqual(result.log.deferred.map((d) => d.url), [`${O}/products/still`]);
  // The still-live URL stays in state so it is checked again next time.
  assert.ok(h2.box.state.urls[`${O}/products/still`]);
  assert.ok(!h2.box.state.urls[`${O}/products/gone`]);
});

test('same URL is not resubmitted within 24 hours and is retried afterwards', async () => {
  const previous = {version: 1, urls: {[`${O}/products/a`]: {lastmod: '2026-12-01'}},
    submitted: {[`${O}/products/a`]: new Date(NOW - 2 * 60 * 60 * 1000).toISOString()}};
  const {fetchImpl, posts} = site({entries: [['/products/a', '2026-12-16']]});
  const h = harness(previous);
  const first = await run({submit: true}, {fetchImpl, ...h.io});
  assert.equal(posts.length, 0);
  assert.equal(first.log.deferred[0].why, 'submitted within 24h');
  assert.equal(h.box.state.urls[`${O}/products/a`].lastmod, '2026-12-01');
  await run({submit: true}, {fetchImpl, now: NOW + DAY(), ...h.io});
  assert.deepEqual(posts[0].urlList, [`${O}/products/a`]);
});
function DAY() { return 24 * 60 * 60 * 1000; }

test('automatic batches drain the backlog across runs without skipping or repeating URLs', async () => {
  const previous = {version: 1, urls: {}, submitted: {}};
  for (let i = 0; i < 10; i++) previous.urls[`${O}/products/p${i}`] = {lastmod: '2026-12-01'};
  const {fetchImpl, posts} = site({entries: Array.from({length: 10}, (_, i) => [`/products/p${i}`, '2026-12-16'])});
  const h = harness(previous);
  const {exitCode, log} = await run({submit: true, max: 5}, {fetchImpl, ...h.io});
  assert.equal(exitCode, 0);
  assert.equal(log.deferred.length, 5);
  assert.equal(h.box.state.urls[`${O}/products/p5`].lastmod, '2026-12-01');
  await run({submit: true, max: 5}, {fetchImpl, ...h.io});
  await run({submit: true, max: 5}, {fetchImpl, ...h.io});
  assert.deepEqual(posts.map(p => p.urlList.length), [5, 5]);
  assert.deepEqual(posts.flatMap(p => p.urlList), Object.keys(previous.urls));
});

test('manual overflow still aborts and sitemap shrink protection includes pending additions', async () => {
  const h = harness({version: 1, urls: {}, submitted: {}});
  const siteData = site({entries: ['/a','/b','/c'].map(path => [path, '2026-12-16'])});
  const options = {submit: true, max: 1};
  const manual = await run({...options, urls: [O+'/a', O+'/b']}, {...siteData, ...h.io});
  assert.equal(manual.exitCode, 2);
  assert.equal(siteData.posts.length, 0);
  await run(options, {...siteData, ...h.io});
  const smaller = site({entries: [['/a', '2026-12-16']]});
  const result = await run(options, {...smaller, ...h.io});
  assert.equal(result.exitCode, 2);
  assert.match(result.log.result, /shrank/);
});

test('rejected submissions keep the previous record for retry', async () => {
  const previous = {version: 1, urls: {[`${O}/products/a`]: {lastmod: '2026-12-01'}}, submitted: {}};
  const {fetchImpl} = site({entries: [['/products/a', '2026-12-16']], indexnowStatus: 429});
  const h = harness(previous);
  const {exitCode, log} = await run({submit: true}, {fetchImpl, ...h.io});
  assert.equal(exitCode, 1);
  assert.equal(log.responses[0].status, 429);
  assert.equal(h.box.state.urls[`${O}/products/a`].lastmod, '2026-12-01');
});

test('partial sitemap shards fail the run without touching state', async () => {
  const previous = {version: 1, urls: {[`${O}/products/a`]: {lastmod: '2026-12-01'}}, submitted: {}};
  const fetchImpl = async (url) => url.endsWith('/sitemap.xml')
    ? new Response(index(['/sitemap.en.pages-1.xml']))
    : new Response('<urlset><url><loc>https://www.seineshop.com/a</loc></url>');
  const h = harness(previous);
  await assert.rejects(run({submit: true}, {fetchImpl, ...h.io}), /Incomplete urlset/);
  assert.deepEqual(h.box.state, previous);
});

test('manual sampling submits only explicit production URLs', async () => {
  const {fetchImpl, posts} = site({entries: []});
  const h = harness(null);
  await run({submit: true, urls: [`${O}/products/a`]}, {fetchImpl, ...h.io});
  assert.deepEqual(posts[0].urlList, [`${O}/products/a`]);
  await assert.rejects(run({submit: true, urls: ['https://evil.example/x']}, {fetchImpl, ...h.io}));
});

test('sitemap parsing keeps lastmod and decodes entities', () => {
  assert.deepEqual(parseUrlset(urlset([['/a?x=1&amp;y=2', '2026-12-01']])), [{url: `${O}/a?x=1&y=2`, lastmod: '2026-12-01'}]);
});

test('workflow runs every six hours with read-only permissions and no secrets', () => {
  const yml = readFileSync(new URL('../.github/workflows/indexnow.yml', import.meta.url), 'utf8');
  assert.match(yml, /cron: '23 \*\/6 \* \* \*'/);
  assert.match(yml, /contents: read/);
  assert.doesNotMatch(yml, /secrets\./);
  assert.match(yml, /node scripts\/indexnow-sync\.mjs --submit/);
});
