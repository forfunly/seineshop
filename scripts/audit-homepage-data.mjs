// Internal, tokenless, read-only homepage evidence. Never import into storefront code.
import {writeFile, mkdir} from 'node:fs/promises';
import {createReader} from './audit-parent-collection-members.mjs';
import {
  HOME_MERCHANDISING_QUERY, HOME_CATEGORIES_QUERY, HOME_BRANDS_QUERY,
  HOME_CERTIFIED_QUERY, homepageCertified,
  homepageMerchandising, homepageCategories, homepageBrands,
} from '../app/lib/homepage.server.js';
import {HOME_CERTIFIED_PRODUCT_IDS} from '../app/data/homepage.js';

const token = process.env.PUBLIC_STOREFRONT_API_TOKEN;
const read = createReader({fetchImpl: (url, options) => fetch(url, {...options,
  headers: {...options.headers, ...(token ? {'X-Shopify-Storefront-Access-Token': token} : {})},
})});
const variables = {country: 'US', language: 'EN'};
const jobs = [
  ['merchandising', HOME_MERCHANDISING_QUERY, homepageMerchandising],
  ['categories', HOME_CATEGORIES_QUERY, homepageCategories],
  ['brands', HOME_BRANDS_QUERY, homepageBrands],
  ...(token ? [['certified', HOME_CERTIFIED_QUERY, homepageCertified]] : []),
];
const sections = await Promise.all(jobs.map(async ([name, query, adapt]) => {
  try {
    const response = await read(query, name === 'certified' ? {...variables, ids: HOME_CERTIFIED_PRODUCT_IDS} : variables);
    if (response.errors?.length) throw new Error('GraphQL response incomplete');
    return [name, {status: 'ready', value: adapt(response.data)}];
  } catch (error) {
    return [name, {status: 'unavailable', reason: error.message}];
  }
}));
const report = {checkedAt: new Date().toISOString(), context: variables, scope: 'Storefront only; no Admin or writes', certificationProbe: token ? 'included' : 'not checked: existing Storefront token required for metafields', ...Object.fromEntries(sections)};
await mkdir(new URL('../.cache/', import.meta.url), {recursive: true});
const output = new URL(`../.cache/homepage-data-${Date.now()}.json`, import.meta.url);
await writeFile(output, JSON.stringify(report, null, 2) + '\n', {flag: 'wx'});
console.warn(JSON.stringify({report: output.pathname, sections: Object.fromEntries(sections.map(([name, result]) => [name, {status: result.status, ...(result.value ? {counts: Array.isArray(result.value) ? result.value.length : Object.fromEntries(Object.entries(result.value).map(([key, products]) => [key, products.length]))} : {})}]))}));
if (sections.some(([, result]) => result.status !== 'ready')) process.exitCode = 1;
