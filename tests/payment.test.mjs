import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estimate } from '../src/lib/courier.js';
import { drain } from '../sandbox/mail-worker.mjs';
test('courier estimate uses known grams only', () => {
  for (const [weight, quantity, value] of [
    ['100g', 9, 50],
    ['100g', 10, 60],
    ['100g', 11, null],
    ['250ml', 1, null],
    ['', 1, null],
  ])
    assert.equal(estimate([{ weight, quantity }]), value);
});
test('mail queue only acknowledges accepted messages', async () => {
  const e = {
    TEST_DB_URL: 'https://example.org',
    TEST_DB_SECRET: 'mock',
    TEST_MAIL_FROM: 'sender',
    TEST_MAIL_TO: 'recipient',
    RESEND_KEY: 'mock',
  };
  for (const status of [200, 429]) {
    const calls = [];
    await drain(e, async (url, opts) => {
      calls.push(opts.method || 'GET');
      if (!opts.method)
        return Response.json([{ id: 1, ref: 'ARP-12345678', event: 'paid' }]);
      return new Response('', { status });
    });
    assert.equal(calls.includes('PATCH'), status === 200);
  }
});
