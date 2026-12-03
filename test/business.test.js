import assert from 'node:assert/strict';
import { test } from 'node:test';

import business from '../src/data/business.json' with { type: 'json' };
import { checkBusiness } from '../src/lib/business.js';

test('the business details are valid', () => {
  assert.doesNotThrow(() => checkBusiness(business));
});

test('rejects a missing field, a bad tel and a real-looking phone number', () => {
  assert.throws(() => checkBusiness({ ...business, street: '' }), /has no street/);
  assert.throws(() => checkBusiness({ ...business, tel: '804-555-0167' }), /should look like/);
  assert.throws(() => checkBusiness({ ...business, phone: '(804) 555-1234' }), /555-01xx/);
});
