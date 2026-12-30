import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import process from 'node:process';
import {trialPrice} from './check-replacement.mjs';

export function usdSellingPrice(raw) {
  const trial = trialPrice(raw);
  const [whole, fraction = ''] = trial.split('.');
  const numerator = BigInt(whole + fraction);
  const denominator = 7n * 10n ** BigInt(fraction.length);
  const cents = (numerator * 100n + denominator - 1n) / denominator;
  return `${cents / 100n}.${String(cents % 100n).padStart(2, '0')}`;
}

const filled = (v) => typeof v === 'string' && v.trim().length > 0;
const forbidden = /1688\.com|alicdn\.com|tvc[ -]*mall|采购价|供应商|起批|混批/i;

export function checkSourcingListing(p, phase = 'prepared') {
  const issues = [];
  const need = (condition, code) => { if (!condition) issues.push(code); };
  need(p.store === 'ps83if-c4.myshopify.com', 'store');
  need(p.authorized === true && p.deduplicationChecked === true, 'scopeOrDuplicates');
  need(p.fx?.cnyPerUsd === '7' && p.fx?.rounding === 'ceil-cent', 'exchangeRate');
  need(/^https:\/\/detail\.1688\.com\/offer\/\d+\.html$/.test(p.source?.url), 'sourceUrl');
  need(filled(p.source?.company) && filled(p.source?.capturedAt), 'sourceIdentity');
  need(p.source?.exportStatus === 'yes', 'exportEvidence');
  need(p.source?.originalSnapshotArchived === true, 'originalSnapshot');
  need(p.privateFieldsCompatible === true && p.privateFieldsStorefrontNone === true, 'privateFields');
  need(p.historyPreserved === true && p.certificatesReviewed === true, 'historyOrCertificates');
  need(p.allSourceFunctionsArchived === true, 'sourceFunctions');
  need(p.handle && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.handle), 'handle');
  need(p.publicCopyReviewed === true && p.claimsEvidenceReviewed === true, 'publicCopyReview');
  const publicCopy = JSON.stringify({
    public: p.public,
    title: p.shopify?.title,
    descriptionHtml: p.shopify?.descriptionHtml,
    seo: p.shopify?.seo,
    translations: p.translations,
    imageAlts: p.images?.map((image) => image.alt),
    specifications: p.variants?.map((variant) => variant.publicSpecifications),
  });
  need(!forbidden.test(publicCopy) && !publicCopy.includes(p.source?.company || '\u0000'), 'sourceLeak');
  need(p.images?.length > 0, 'noImages');
  for (const [i, image] of (p.images ?? []).entries()) {
    need(image.reviewed === true && image.hasChinese === false && image.hasWatermark === false && image.ipApproved === true && filled(image.sourceUrl), `image.${i}`);
  }
  need(p.variants?.length > 0, 'noVariants');
  const coverage = p.sourceSkuCoverage;
  need(Array.isArray(coverage?.sourceSkuIds) && coverage.sourceSkuIds.length > 0, 'sourceSkuCoverage');
  if (coverage?.sourceSkuIds) {
    const sourceIds = new Set(coverage.sourceSkuIds);
    const accounted = [...(p.variants ?? []).map((v) => v.sourceSku), ...(coverage.excluded ?? []).map((v) => v.sourceSku)];
    need(sourceIds.size === coverage.sourceSkuIds.length && accounted.length === sourceIds.size && new Set(accounted).size === accounted.length && accounted.every((id) => sourceIds.has(id)), 'incompleteSourceSkus');
    need((coverage.excluded ?? []).every((v) => filled(v.reason)), 'sourceSkuExclusionReason');
  }
  const combinations = new Set(), supplierSkus = new Set();
  for (const [i, v] of (p.variants ?? []).entries()) {
    const prefix = `variant.${i}.`;
    const combination = JSON.stringify(v.options);
    need(!combinations.has(combination), prefix + 'duplicateOptions');
    combinations.add(combination);
    need(filled(v.sourceSku) && !supplierSkus.has(v.sourceSku), prefix + 'duplicateSourceSku');
    supplierSkus.add(v.sourceSku);
    need(filled(v.sku) && v.compatibilityVerified === true && v.imageMatched === true, prefix + 'identityOrFit');
    need(Number.isSafeInteger(v.stock) && v.stock >= 0, prefix + 'stock');
    need(Number.isSafeInteger(v.moq) && v.moq > 0 && v.currency === 'CNY' && filled(v.unit), prefix + 'purchaseUnit');
    need(Array.isArray(v.tiers) && v.tiers.length > 0, prefix + 'tiers');
    let next = v.moq;
    for (const [j, tier] of (v.tiers ?? []).entries()) {
      need(tier.kind === 'regular' && tier.from === next && (tier.to === null ? j === v.tiers.length - 1 : Number.isSafeInteger(tier.to) && tier.to >= tier.from), prefix + 'tierBounds');
      try { need(tier.usd === usdSellingPrice(tier.cny), prefix + 'tierPrice'); }
      catch { issues.push(prefix + 'invalidPrice'); }
      next = tier.to === null ? null : tier.to + 1;
    }
    need(v.tiers?.at(-1)?.to === null, prefix + 'lastTier');
    need(v.price === v.tiers?.[0]?.usd, prefix + 'singlePrice');
    for (const field of ['tax', 'freight', 'leadTime', 'mixTerms', 'tierSharingTerms']) need(filled(v[field]), prefix + field);
    need(v.tierMode === 'quote' || (v.tierMode === 'automatic' && v.checkoutTierVerified === true), prefix + 'tierMode');
  }
  if (phase === 'published') {
    for (const flag of ['adminReadbackVerified', 'mediaReady', 'variantLinksVerified', 'canonicalVerified', 'sitemapVerified', 'publicLeakCheckPassed', 'localesVerified', 'firstPublishedAtVerified']) need(p[flag] === true, flag);
  }
  return {passed: issues.length === 0, phase, issues: [...new Set(issues)]};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const input = JSON.parse(readFileSync(0, 'utf8'));
    const result = checkSourcingListing(input, process.argv.includes('--published') ? 'published' : 'prepared');
    process.stdout.write(JSON.stringify(result) + '\n');
    process.exitCode = result.passed ? 0 : 1;
  } catch {
    process.stderr.write('Invalid sourcing listing input\n');
    process.exitCode = 2;
  }
}
