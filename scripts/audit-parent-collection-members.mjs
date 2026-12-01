// Internal, tokenless, read-only audit. Never import into storefront bundles.
import {mkdir, realpath, writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {parse} from 'graphql';
import {publishedNavigationSeries} from '../app/data/collection-navigation.js';

export const API_VERSION = '2026-04';
export const ENDPOINT = `https://ps83if-c4.myshopify.com/api/${API_VERSION}/graphql.json`;
export const PARENTS = ['apple-accessories', 'iphone-accessories'];
const ROOT = fileURLToPath(new URL('../', import.meta.url));
const FIELDS = {categoryGroup: 'category_group', compatibleModels: 'compatible_models'};
const PROBE = `query ParentMemberEvidenceProbe($id: ID!) {
  node(id: $id) { ... on Product { id
    categoryGroup: metafield(namespace: "custom", key: "category_group") { value }
    compatibleModels: metafield(namespace: "custom", key: "compatible_models") { value }
  } }
}`;

export function validateEndpoint(endpoint) {
  if (endpoint !== ENDPOINT) throw new Error('Only the fixed Seine Shop public Storefront 2026-04 endpoint is allowed');
  return endpoint;
}

// Only fixed query documents are used; no headers, tokens, .env, mutations or retries.
export function createReader({endpoint = ENDPOINT, fetchImpl = globalThis.fetch} = {}) {
  validateEndpoint(endpoint);
  return async (query, variables) => {
    const operations = parse(query).definitions.filter(({kind}) => kind === 'OperationDefinition');
    if (!operations.length || operations.some(({operation}) => operation !== 'query')) throw new Error('Read-only audit refuses mutations/subscriptions');
    const response = await fetchImpl(endpoint, {
      method: 'POST', redirect: 'error', credentials: 'omit',
      headers: {'Content-Type': 'application/json', 'User-Agent': 'SeineShop-readonly-parent-member-audit'},
      body: JSON.stringify({query, variables}), signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) throw new Error(`Storefront HTTP ${response.status}; no retry performed`);
    const result = await response.json();
    if (!result || typeof result !== 'object') throw new Error('Invalid Storefront response');
    return result;
  };
}

function rejectErrors(result) {
  if (result.errors?.length) {
    const codes = result.errors.map((error) => error.extensions?.code || 'GRAPHQL_ERROR');
    throw new Error(`Storefront GraphQL error: ${codes.join(', ')}`);
  }
  if (!result.data) throw new Error('Storefront data missing');
}

async function probeEvidence(read, id) {
  const result = await read(PROBE, {id});
  const denied = new Set();
  for (const error of result.errors || []) {
    const field = error.path?.at(-1);
    if (error.extensions?.code !== 'ACCESS_DENIED' || !Object.hasOwn(FIELDS, field)) {
      throw new Error('Unexpected error while probing public evidence permissions');
    }
    denied.add(field);
  }
  if (result.data?.node?.id !== id) throw new Error('Evidence probe product unavailable');
  return Object.fromEntries(Object.keys(FIELDS).map((field) => [field, denied.has(field) ? 'access_denied' : 'readable']));
}

function collectionQuery(permissions) {
  const evidence = Object.entries(FIELDS).filter(([field]) => permissions[field] === 'readable')
    .map(([alias, key]) => `${alias}: metafield(namespace: "custom", key: "${key}") { value }`).join('\n');
  return `query ParentCollectionMembers($handle: String!, $after: String) {
    collection(handle: $handle) { id handle title
      products(first: 250, after: $after, sortKey: ID) {
        nodes { id handle title ${evidence} }
        pageInfo { hasNextPage endCursor }
      }
    }
  }`;
}

function evidenceValue(node, field, permissions) {
  if (permissions[field] === 'access_denied') return {status: 'access_denied'};
  if (permissions[field] !== 'readable') return {status: 'not_probed'};
  const value = node[field];
  if (value === null) return {status: 'no_value_returned'};
  if (!value || typeof value.value !== 'string') throw new Error(`Malformed public evidence: ${field}`);
  return {status: 'returned', value: value.value};
}

export async function readCollection(read, handle, permissionState, {required = true} = {}) {
  const record = {handle, complete: false, publicState: 'unknown', pages: 0, products: [], startedAt: new Date().toISOString()};
  const ids = new Set(), cursors = new Set();
  let after = null;
  try {
    for (;;) {
      const permissions = permissionState.value || {};
      const result = await read(collectionQuery(permissions), {handle, after});
      rejectErrors(result);
      const collection = result.data.collection;
      if (collection === null) {
        if (record.pages) throw new Error('Collection disappeared during pagination');
        record.publicState = 'not_publicly_readable';
        if (required) throw new Error(`Required live series not publicly readable: ${handle}`);
        record.complete = true;
        break;
      }
      if (!collection?.id || collection.handle !== handle) throw new Error('Invalid collection identity');
      record.publicState = 'readable';
      record.id = collection.id;
      record.title = collection.title;
      const connection = collection.products;
      if (!Array.isArray(connection?.nodes) || typeof connection.pageInfo?.hasNextPage !== 'boolean') throw new Error('Malformed product connection');
      if (!connection.nodes.length && (after !== null || connection.pageInfo.hasNextPage)) throw new Error('Unexpected empty pagination page');
      if (connection.nodes.length > 250) throw new Error('Oversized product page');
      if (!permissionState.value && connection.nodes.length) {
        permissionState.value = await probeEvidence(read, connection.nodes[0].id);
        // Re-read the first page with permitted fields, not a separate product inventory.
        continue;
      }
      const page = [];
      for (const node of connection.nodes) {
        if (!/^gid:\/\/shopify\/Product\/\d+$/.test(node?.id) || typeof node.handle !== 'string' || !node.handle || typeof node.title !== 'string') throw new Error('Malformed product identity');
        if (ids.has(node.id)) throw new Error(`Repeated product/page in ${handle}: ${node.id}`);
        ids.add(node.id);
        page.push({id: node.id, handle: node.handle, title: node.title,
          evidence: Object.fromEntries(Object.keys(FIELDS).map((field) => [field, evidenceValue(node, field, permissions)]))});
      }
      record.products.push(...page);
      record.pages++;
      const next = connection.pageInfo.endCursor;
      if ((connection.nodes.length && (typeof next !== 'string' || !next.trim())) || (next && cursors.has(next))) throw new Error('Missing or repeated pagination cursor');
      if (next) cursors.add(next);
      if (!connection.pageInfo.hasNextPage) { record.complete = true; break; }
      after = next;
    }
  } catch (error) {
    record.error = error instanceof Error ? error.message : 'Unknown audit error';
  }
  record.observedCount = record.products.length;
  record.finishedAt = new Date().toISOString();
  return record;
}

export function summarizeMembership(series, parents) {
  const members = new Map();
  for (const collection of series) for (const product of collection.products) {
    if (!members.has(product.id)) members.set(product.id, {...product, series: []});
    members.get(product.id).series.push(collection.handle);
  }
  const union = [...members.values()].sort((a, b) => a.id.localeCompare(b.id));
  const sets = series.map((collection) => new Set(collection.products.map(({id}) => id)));
  const pairwise = series.flatMap((left, i) => series.slice(i + 1).map((right, j) => ({
    series: [left.handle, right.handle], ids: [...sets[i]].filter((id) => sets[i + j + 1].has(id)).sort(),
  })));
  const allIntersection = sets.length ? [...sets[0]].filter((id) => sets.every((set) => set.has(id))).sort() : [];
  const duplicateMemberships = union.filter((product) => product.series.length > 1).map(({id, series: handles}) => ({id, series: handles}));
  const comparisons = parents.map((parent) => {
    if (parent.publicState !== 'readable' || !parent.complete || series.some(({complete}) => !complete)) return {handle: parent.handle, comparable: false};
    const parentIds = new Set(parent.products.map(({id}) => id));
    return {handle: parent.handle, comparable: true,
      intersection: union.filter(({id}) => parentIds.has(id)).map(({id}) => id),
      seriesUnionOnly: union.filter(({id}) => !parentIds.has(id)).map(({id}) => id),
      parentOnly: [...parentIds].filter((id) => !members.has(id)).sort()};
  });
  return {validForCompleteScope: [...series, ...parents].every(({complete}) => complete),
    unionCount: union.length, union, allIntersection, pairwise, duplicateMemberships,
    duplicateMembershipCount: union.reduce((sum, product) => sum + product.series.length - 1, 0), parentComparisons: comparisons};
}

export async function auditParentMembers({endpoint = ENDPOINT, fetchImpl = globalThis.fetch} = {}) {
  const read = createReader({endpoint, fetchImpl});
  const startedAt = new Date().toISOString();
  const scope = publishedNavigationSeries();
  const state = {value: null}, series = [], parents = [];
  for (const {handle} of scope) series.push(await readCollection(read, handle, state));
  for (const handle of PARENTS) parents.push(await readCollection(read, handle, state, {required: false}));
  const summary = summarizeMembership(series, parents);
  return {complete: summary.validForCompleteScope, startedAt, finishedAt: new Date().toISOString(),
    source: {endpoint, apiVersion: API_VERSION, authentication: 'tokenless', context: 'API defaults; not verified as the Hydrogen publication/market context', automaticRetries: false},
    scope: {series: scope.map(({handle, family}) => ({handle, family})), parents: PARENTS,
      evidenceFields: Object.entries(FIELDS).map(([alias, key]) => ({alias, namespace: 'custom', key})),
      membershipReviewed: false, claim: 'Observed published-navigation-series union only; NOT all Apple/iPhone products. Product ID deduplication does not establish cross-Product SPU uniqueness.',
      consistency: 'Sequential live reads, not an atomic snapshot; publication or membership changes can affect results.'},
    evidencePermissions: state.value || {status: 'not_probed'}, series, parents, summary};
}

export async function writeAuditReport(report) {
  // Fixed ignored destination, no arbitrary output path. Refuse symlink escapes.
  const base = await realpath(ROOT);
  const cache = path.join(base, '.cache');
  await mkdir(cache, {recursive: true});
  if (await realpath(cache) !== cache) throw new Error('Refusing symlinked cache');
  const directory = path.join(cache, 'parent-collection-members');
  execFileSync('git', ['check-ignore', '--quiet', '--', directory + '/report.json'], {cwd: base});
  await mkdir(directory, {recursive: true});
  if (await realpath(directory) !== directory) throw new Error('Refusing symlinked report directory');
  const destination = path.join(directory, `audit-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  await writeFile(destination, JSON.stringify(report, null, 2) + '\n', {encoding: 'utf8', flag: 'wx'});
  return destination;
}

export async function runCli(args = process.argv.slice(2), {fetchImpl = globalThis.fetch, writeReport = writeAuditReport, stdout = process.stdout} = {}) {
  let endpoint = ENDPOINT;
  if (args.length) {
    if (args.length !== 2 || args[0] !== '--endpoint') throw new Error('Usage: node scripts/audit-parent-collection-members.mjs [--endpoint FIXED_SEINE_SHOP_ENDPOINT]');
    endpoint = validateEndpoint(args[1]);
  }
  const report = await auditParentMembers({endpoint, fetchImpl});
  const destination = await writeReport(report);
  stdout.write(JSON.stringify({complete: report.complete, report: destination, series: report.series.map(({handle, complete, observedCount, error}) => ({handle, complete, observedCount, error})), unionCount: report.summary.unionCount}) + '\n');
  return report.complete ? 0 : 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCli().then((code) => { process.exitCode = code; }).catch((error) => {
    process.stderr.write(`INCOMPLETE: ${error.message}\n`);
    process.exitCode = 1;
  });
}
