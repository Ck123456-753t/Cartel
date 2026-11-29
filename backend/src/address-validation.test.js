import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAddressInput } from './address-validation.js';

const validAddress = { recipient:'A Customer', phone:'+254700000000', line1:'1 Example Road', city:'Nairobi' };

test('delivery addresses require recipient, phone, street and city', () => {
  assert.deepEqual(validateAddressInput(validAddress), []);
  for (const key of ['recipient','phone','line1','city']) {
    const input = { ...validAddress, [key]:'  ' };
    assert.ok(validateAddressInput(input).some(error => error.startsWith(key)));
  }
});

test('delivery addresses reject overlong optional fields and incomplete or out-of-range coordinates', () => {
  assert.ok(validateAddressInput({ ...validAddress, instructions:'x'.repeat(501) }).length);
  assert.ok(validateAddressInput({ ...validAddress, latitude: -1 }).some(error => error.includes('coordinates')));
  assert.ok(validateAddressInput({ ...validAddress, latitude: 91, longitude: 36 }).some(error => error.includes('coordinates')));
  assert.deepEqual(validateAddressInput({ ...validAddress, latitude: -1.28, longitude: 36.82 }), []);
});