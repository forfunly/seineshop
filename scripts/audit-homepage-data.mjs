// Internal, tokenless, read-only homepage evidence. Never import into storefront code.
import {writeFile, mkdir} from 'node:fs/promises';
import {createReader} from './audit-parent-collection-members.mjs';
import {
  HOME_MERCHANDISING_QUERY, HOME_CATEGORIES_QUERY, HOME_BRANDS_QUERY,
  homepageMerchandising, homepageCategories, homepageBrands,
} from '../app/lib/homepage.server.js';

const read = createReader();
const variables = {country: 'US', language: 'EN'};
const jobs = [
  ['merchandising', HOME_MERCHANDISING_QUERY, homepageMerchandising],
  ['categories', HOME_CATEGORIES_QUERY, homepageCategories],
  ['brands', HOME_BRANDS_QUERY, homepageBrands],
];
const sections = await Promise.all(jobs.map(async ([name, query, adapt]) => {
  try {
    const response = await read(query, variables);
    if (response.errors?.length) throw new Error('GraphQL response incomplete');
    return [name, {status: 'ready', value: adapt(response.data)}];
  } catch (error) {
    return [name, {status: 'unavailable', reason: error.message}];
  }
}));
const report = {checkedAt: new Date().toISOString(), context: variables, scope: 'public Storefront only; no Admin or writes', ...Object.fromEntries(sections)};
await mkdir(new URL('../.cache/', import.meta.url), {recursive: true});
const output = new URL(`../.cache/homepage-data-${Date.now()}.json`, import.meta.url);
await writeFile(output, JSON.stringify(report, null, 2) + '\n', {flag: 'wx'});
console.warn(JSON.stringify({report: output.pathname, sections: Object.fromEntries(sections.map(([name, result]) => [name, {status: result.status, ...(result.value ? {counts: Array.isArray(result.value) ? result.value.length : Object.fromEntries(Object.entries(result.value).map(([key, products]) => [key, products.length]))} : {})}]))}));
if (sections.some(([, result]) => result.status !== 'ready')) process.exitCode = 1;
