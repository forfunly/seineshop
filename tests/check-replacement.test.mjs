import {test} from 'node:test';
import assert from 'node:assert/strict';
import {checkReplacement, trialPrice} from '../scripts/check-replacement.mjs';

function fixture() {
  const basePath = '/products/wallet-case';
  const variants = ['One', 'Two'].map((model) => ({
    model,
    brand: 'Example',
    verifiedFeatures: ['stand'],
    sku: 'SS-case-' + model,
    color: 'Black',
    sourceId: 's',
    supplierSku: 'shared',
    pool: 'shared',
    stock: 0,
    fitChecked: true,
    image: 'front',
    originalImage: 'original',
    imageMatched: true,
    currency: 'CNY',
    unit: 'piece',
    minimumAmount: 'none',
    tax: 'excluded',
    freight: 'quoted separately',
    leadTime: '3 days',
    mixTerms: 'no',
    tierSharingTerms: 'no',
    singleTrial: '5.875',
    moq: 1,
    tiers: [
      {from: 1, to: 9, price: '2.35', trial: '5.875', kind: 'regular'},
      {from: 10, to: null, price: '2', trial: '5.00', kind: 'regular'},
    ],
    path:
      basePath +
      '-' +
      model.toLowerCase() +
      '-black-ss-case-' +
      model.toLowerCase(),
    reloadChecked: true,
  }));
  return {
    original: variants.map(({color, model, brand}) => ({
      color,
      model,
      brand,
      features: ['stand'],
    })),
    basePath,
    variants,
    styleMatched: true,
    sameSearchIntent: true,
    allOptionsChecked: true,
    originalsArchived: true,
    imagesReviewed: true,
    channelDateChecked: true,
    privateStorageChecked: true,
    certificates: [],
    sources: [
      {
        id: 's',
        url: 'https://detail.1688.com/offer/123.html',
        company: 'Example Factory',
        capturedAt: '2026-12-21',
        snapshot: 'private-ref',
        linkVerified: true,
      },
    ],
    locales: ['en'],
    pages: {
      en: {
        title: 'Wallet',
        description: 'Stand',
        seoTitle: 'Wallet case',
        seoDescription: 'Folding case',
        alt: 'Black case',
        languageChecked: true,
        keywordsChecked: true,
      },
    },
  };
}
test('one source and one zero-stock pool cover two models', () => {
  assert.deepEqual(checkReplacement(fixture()).issues, []);
  assert.equal(trialPrice('2.35'), '5.875');
  assert.equal(trialPrice('2'), '5.00');
});
for (const [issue, change] of [
  ['variant[0].quote', (p) => (p.variants[0].singleTrial = '14.6875')],
  ['variant[0].quote', (p) => (p.variants[0].tiers[1].trial = '12.50')],
  ['missingModel', (p) => (p.original[0].model = 'Pro Max')],
  [
    'certificateEvidence',
    (p) =>
      (p.certificates = [
        {
          type: 'example',
          privateAttachment: 'https://cdn.example.org/file',
          restricted: true,
          scopeVerified: true,
        },
      ]),
  ],
  ['missingColorModel', (p) => (p.original[0].color = 'Blue')],
  ['featureGap', (p) => p.original[0].features.push('RFID')],
  ['brandChanged', (p) => (p.original[0].brand = 'Other')],
  ['splitStock', (p) => (p.variants[1].pool = 'another')],
  ['stockConflict', (p) => (p.variants[1].stock = 4)],
  ['sourceUrl', (p) => p.sources.push({...p.sources[0], id: 'second'})],
  ['variant[0].quote', (p) => (p.variants[0].tiers[0].kind = 'sample')],
  ['variant[0].quote', (p) => (p.variants[0].tiers[1].from = 11)],
  ['variant[0].url', (p) => (p.variants[0].path = p.variants[1].path)],
  ['variant[0].fitOrImage', (p) => (p.variants[0].fitChecked = false)],
  ['certificateEvidence', (p) => (p.certificates = [{type: 'example'}])],
  ['publicCopy', (p) => (p.pages.en.alt = '中文原图')],
  ['publicCopy', (p) => (p.pages.en.title = 'Example Factory')],
  ['publicCopy', (p) => (p.pages.en.seoTitle = '1688.com')],
  ['variant[0].mixTerms', (p) => delete p.variants[0].mixTerms],
  ['variant[0].stock', (p) => delete p.variants[0].stock],
]) {
  test(issue + ' ' + String(change), () => {
    const p = fixture();
    change(p);
    assert.ok(checkReplacement(p).issues.includes(issue));
  });
}

test('a registered SKU retains its URL after a display name change, but cannot move to another product', () => {
  const p = fixture();
  const v = p.variants[0];
  v.sku = 'SS-W02-BK-02';
  v.path =
    '/products/geometric-wallet-stand-case-for-iphone-18-pro-17-pro-black-ss-w02-bk-02';
  assert.ok(checkReplacement(p).issues.includes('variant[0].url'));
  p.basePath = '/products/geometric-wallet-stand-case-for-iphone';
  assert.ok(!checkReplacement(p).issues.includes('variant[0].url'));
  v.path = '/products/geometric-wallet-stand-case-for-iphone-17-pro-black-ss-w02-bk-02';
  assert.ok(checkReplacement(p).issues.includes('variant[0].url'));
});
