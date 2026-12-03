import assert from 'node:assert/strict';
import { test } from 'node:test';

import business from '../src/data/business.json' with { type: 'json' };
import services from '../src/data/services.json' with { type: 'json' };
import stylists from '../src/data/stylists.json' with { type: 'json' };
import { checkServices, checkStylists, itemId, lengthLabel } from '../src/lib/services.js';

const group = () => structuredClone(services[0]);

test('the price list is valid', () => {
  assert.doesNotThrow(() => checkServices(services));
  assert.deepEqual(services.map((g) => g.slug), ['cuts', 'color', 'styling', 'treatments']);
});

test('rejects a bad or repeated slug and an empty group', () => {
  assert.throws(() => checkServices([{ ...group(), slug: 'Hair Cuts' }]), /lowercase/);
  assert.throws(() => checkServices([group(), group()]), /used twice/);
  assert.throws(() => checkServices([{ ...group(), items: [] }]), /has no items/);
});

test('rejects an item without a price or a length', () => {
  const noPrice = group();
  noPrice.items[0].from = '65';
  assert.throws(() => checkServices([noPrice]), /item 1 .*"from" price/);
  const noTime = group();
  delete noTime.items[1].minutes;
  assert.throws(() => checkServices([noTime]), /item 2 .*needs minutes/);
});

test('names price-list lines and lengths', () => {
  assert.equal(itemId(services[0], services[0].items[0]), 'cuts-womens-cut-and-style');
  assert.equal(itemId(services[0], services[0].items[2]), 'cuts-childrens-cut-12-and-under');
  assert.equal(lengthLabel(45), '45 min');
  assert.equal(lengthLabel(60), '1 hr');
  assert.equal(lengthLabel(150), '2 hr 30 min');
});

test('every price-list line has its own id', () => {
  const ids = services.flatMap((g) => g.items.map((item) => itemId(g, item)));
  assert.equal(new Set(ids).size, ids.length);
});

test('the stylists are valid and use known levels', () => {
  assert.doesNotThrow(() => checkStylists(stylists, business.levels));
  assert.throws(() => checkStylists([{ ...stylists[0], level: 'expert' }], business.levels), /level "expert"/);
  assert.throws(() => checkStylists([stylists[0], stylists[0]], business.levels), /used twice/);
});
