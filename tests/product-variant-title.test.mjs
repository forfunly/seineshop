import test from 'node:test';
import assert from 'node:assert/strict';
import {productVariantDisplayTitle} from '../app/lib/catalog-labels.js';

const title = 'Geometric PU Leather iPhone Wallet Case with Wrist Strap';

test('variant titles preserve the complete shared model, color and original features', () => {
  for (const [model, color] of [['iPhone 17 Pro Max / 18 Pro Max', 'Black'], ['iPhone 17 Pro / 18 Pro', 'Red']]) {
    const options = [{name: 'Model', value: model}, {name: 'Color', value: color}];
    const before = JSON.stringify(options);
    assert.equal(productVariantDisplayTitle(title, options), `Geometric PU Leather Wallet Case with Wrist Strap for ${model} – ${color}`);
    assert.equal(JSON.stringify(options), before);
  }
});

test('variant titles do not guess compatibility from a color or default variant', () => {
  assert.equal(productVariantDisplayTitle(title), title);
  assert.equal(productVariantDisplayTitle(title, [{name: 'Color', value: 'Black'}]), title + ' – Black');
  assert.equal(productVariantDisplayTitle(title, [{name: 'Model', value: '  '}]), title);
  assert.equal(productVariantDisplayTitle(title, [{name: 'Model', value: 'iPhone 17'}]), 'Geometric PU Leather Wallet Case with Wrist Strap for iPhone 17');
});

test('strap titles identify native style and color without claiming a phone model', () => {
  assert.equal(productVariantDisplayTitle('Nylon Phone Strap', [{name: 'Color', value: 'Blue'}]), 'Nylon Phone Strap – Blue');
  assert.equal(productVariantDisplayTitle('Modular Phone Strap', [{name: 'Style', value: 'Wrist'}, {name: 'Color', value: 'Burgundy'}]), 'Modular Phone Strap – Wrist – Burgundy');
});

test('native colour aliases are normalized without introducing another specification', () => {
  assert.match(productVariantDisplayTitle(title, [{name: 'Model', value: 'iPhone 17'}, {name: 'Colour', value: '蓝色'}]), /for iPhone 17 – Blue$/);
});
