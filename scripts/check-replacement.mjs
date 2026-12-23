import registry from '../app/data/variant-routes.json' with {type: 'json'};
import {variantHandle} from '../app/lib/variant-path.js';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import process from 'node:process';

// Once published, option copy may change without changing the permalink.
const reserved = new Map(
  Object.values(registry).flatMap((p) =>
    Object.values(p.variants).map(([sku, alias]) => [
      sku.toLowerCase(),
      {sku, base: '/products/' + p.handle, path: '/products/' + alias},
    ]),
  ),
);
const filled = (x) => typeof x === 'string' && x.trim().length > 0;
const list = (x) => Array.isArray(x) && x.length > 0;
const count = (x) => Number.isSafeInteger(x) && x >= 0;
const key = (v) => JSON.stringify([v.color, v.model]);

// Decimal strings keep original quotes intact. Never feed a retail price back in.
export function trialPrice(raw) {
  if (!filled(raw) || !/^\d+(\.\d+)?$/.test(raw)) throw Error('price');
  const [whole, fraction = ''] = raw.split('.');
  const units = BigInt(whole + fraction);
  if (!units) throw Error('price');
  const digits = String(units * 25n).padStart(fraction.length + 2, '0');
  const split = digits.length - fraction.length - 1;
  return digits.slice(0, split) + '.' + digits.slice(split).padEnd(2, '0');
}

function tiersValid(v) {
  if (!list(v.tiers) || !count(v.moq) || !v.moq) return false;
  let next = v.moq;
  return v.tiers.every(({from, to, price, kind}, i) => {
    if (kind !== 'regular' || from !== next || !count(from)) return false;
    try {
      const expected = trialPrice(price);
      if (
        v.tiers[i].trial !== expected ||
        (i === 0 && v.singleTrial !== expected)
      )
        return false;
    } catch {
      return false;
    }
    if (to === null) return i === v.tiers.length - 1;
    next = to + 1;
    return count(to) && to >= from;
  });
}

export function checkReplacement(p) {
  if (!list(p.original) || !list(p.variants)) throw Error('variants');
  const issues = new Set();
  const need = (ok, code) => {
    if (!ok) issues.add(code);
  };
  const checkFields = (row, fields, prefix) => {
    for (const field of fields) need(filled(row[field]), prefix + field);
  };
  const variants = new Map(p.variants.map((v) => [key(v), v]));
  need(variants.size === p.variants.length, 'duplicateCombination');
  for (const old of p.original) {
    const v = variants.get(key(old));
    need(
      p.variants.some((row) => row.model === old.model),
      'missingModel',
    );
    need(
      p.variants.some((row) => row.color === old.color),
      'missingColor',
    );
    need(filled(old.color) && filled(old.model) && v, 'missingColorModel');
    need(filled(old.brand) && old.brand === v?.brand, 'brandChanged');
    need(
      list(old.features) &&
        old.features.every(
          (f) =>
            filled(f) &&
            list(v?.verifiedFeatures) &&
            v.verifiedFeatures.includes(f),
        ),
      'featureGap',
    );
  }
  for (const flag of [
    'styleMatched',
    'sameSearchIntent',
    'allOptionsChecked',
    'originalsArchived',
    'imagesReviewed',
    'channelDateChecked',
    'privateStorageChecked',
  ]) {
    need(p[flag] === true, flag);
  }
  need(Array.isArray(p.certificates), 'certificatesUnknown');
  for (const cert of p.certificates ?? []) {
    need(
      filled(cert.type) &&
        filled(cert.privateAttachment) &&
        !/^https?:/i.test(cert.privateAttachment) &&
        cert.restricted === true &&
        cert.scopeVerified === true,
      'certificateEvidence',
    );
  }
  const sources = new Set();
  const urls = new Set();
  for (const s of p.sources ?? []) {
    need(filled(s.id) && !sources.has(s.id), 'sourceId');
    sources.add(s.id);
    need(
      /^https:\/\/detail\.1688\.com\/offer\/\d+\.html$/.test(s.url) &&
        !urls.has(s.url),
      'sourceUrl',
    );
    urls.add(s.url);
    checkFields(s, ['company', 'snapshot', 'capturedAt'], 'source.');
    need(
      Number.isFinite(Date.parse(s.capturedAt)) && s.linkVerified === true,
      'sourceEvidence',
    );
  }
  const pools = new Map();
  const stock = new Map();
  const skus = new Set();
  const links = new Set();
  for (const [i, v] of p.variants.entries()) {
    const prefix = 'variant[' + i + '].';
    checkFields(
      v,
      [
        'sku',
        'color',
        'model',
        'supplierSku',
        'pool',
        'image',
        'originalImage',
        'unit',
        'minimumAmount',
        'tax',
        'freight',
        'leadTime',
        'mixTerms',
        'tierSharingTerms',
      ],
      prefix,
    );
    need(sources.has(v.sourceId) && filled(v.sourceId), prefix + 'source');
    need(!skus.has(v.sku), prefix + 'duplicateSku');
    skus.add(v.sku);
    need(
      v.fitChecked === true && v.imageMatched === true,
      prefix + 'fitOrImage',
    );
    need(/^[A-Z]{3}$/.test(v.currency) && tiersValid(v), prefix + 'quote');
    need(count(v.stock), prefix + 'stock');
    const purchase = JSON.stringify([v.sourceId, v.supplierSku]);
    need(!pools.has(purchase) || pools.get(purchase) === v.pool, 'splitStock');
    pools.set(purchase, v.pool);
    need(!stock.has(v.pool) || stock.get(v.pool) === v.stock, 'stockConflict');
    stock.set(v.pool, v.stock);
    let expected;
    try {
      const registration = reserved.get(v.sku.toLowerCase());
      if (
        registration &&
        (registration.sku !== v.sku || registration.base !== p.basePath)
      )
        issues.add(prefix + 'url');
      expected =
        registration?.path ??
        '/products/' +
          variantHandle(p.basePath.replace(/^\/products\//, ''), v.sku, [
            {name: 'Model', value: v.model},
            {name: 'Color', value: v.color},
          ]);
    } catch {
      issues.add(prefix + 'url');
    }
    need(
      p.basePath?.startsWith('/products/') &&
        expected &&
        v.path === expected &&
        !links.has(v.path) &&
        v.reloadChecked === true,
      prefix + 'url',
    );
    links.add(v.path);
  }
  need(list(p.locales), 'locales');
  for (const locale of p.locales ?? []) {
    const page = p.pages?.[locale] ?? {};
    const fields = [
      'title',
      'description',
      'seoTitle',
      'seoDescription',
      'alt',
    ];
    checkFields(page, fields, 'copy.');
    const copy = fields.map((k) => page[k]).join(' ');
    need(
      filled(locale) &&
        page.languageChecked === true &&
        page.keywordsChecked === true &&
        !/1688\.com|alicdn\.com|tvc[ -]*mall|起批|混批|采购价|供应商/i.test(
          copy,
        ) &&
        (!/^(en|de|fr|es|it|pt)(-|$)/i.test(locale) ||
          !/\p{Script=Han}/u.test(copy)) &&
        !(p.sources ?? []).some(
          (s) => filled(s.company) && copy.includes(s.company),
        ),
      'publicCopy',
    );
  }
  return {eligibleForReview: !issues.size, issues: [...issues]};
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    const result = checkReplacement(JSON.parse(readFileSync(0, 'utf8')));
    process.stdout.write(JSON.stringify(result) + '\n');
    process.exitCode = result.eligibleForReview ? 0 : 1;
  } catch {
    process.stderr.write('Invalid sourcing input\n');
    process.exitCode = 2;
  }
}
