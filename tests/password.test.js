import test from 'node:test';
import assert from 'node:assert/strict';
import { weakPassword } from '../src/lib/password.js';

test('rejects short, padded, repeated and common passwords', () => {
  for (const input of ['short', '  short         ', 'Password123!', 'abcABCabcABC', '123456789012', 'ARP-Naturals2026!', 'welcome123456']) {
    assert.equal(weakPassword(input), true);
  }
});
test('checks email patterns without requiring an email', () => {
  assert.equal(weakPassword('Test.Name2026!', 'test.name@example.org'), true);
  assert.equal(weakPassword('Thyme River Lantern 52', null), false);
  assert.equal(weakPassword('மழை மரம் மஞ்சள் நிலவு'), false);
  assert.equal(weakPassword('295867450139'), false);
});
