import { test } from 'node:test';
import assert from 'node:assert/strict';
import checksum from 'paytmchecksum';
import { quote, shop } from './orders.mjs';
import { staging } from './paytm.mjs';
import { notify } from './notifications.mjs';
const request = {
  action: 'create',
  cart: [{ id: 'soap-26', quantity: 2, price: 1 }],
  customer: {
    name: 'Demo',
    phone: '9000000000',
    address: 'Example Road',
    pincode: '600001',
  },
  key: crypto.randomUUID(),
};
test('server pricing, exact kg and unknown weights', () => {
  assert.equal(quote(request.cart).subtotal, 200);
  for (const [quantity, fee] of [
    [1, 50],
    [10, 60],
    [11, null],
  ])
    assert.equal(quote([{ id: 'soap-26', quantity }]).estimate, fee);
  assert.equal(quote([{ id: 'oil-250', quantity: 1 }]).estimate, null);
  assert.throws(() => quote([...request.cart, ...request.cart]));
  assert.throws(() => shop().run({ ...request, customer: {} }));
});
test('duplicates, stale payment attempts and refunds', () => {
  const { run, orders, events } = shop();
  run(request);
  run(request);
  assert.equal(orders.length, 1);
  const [o] = orders;
  const step = (action, attempt = 0) =>
    run({ id: o.id, action, attempt, fee: 50 });
  assert.throws(() => step('pay'));
  step('confirm');
  step('pay');
  assert.throws(() => step('pay'));
  step('failure', 1);
  step('pay', 1);
  assert.throws(() => step('success', 1));
  step('success', 2);
  assert.throws(() => step('success', 2));
  assert.equal(o.total, 250);
  assert.equal(events.filter((e) => e.state === 'paid').length, 1);
  step('cancel');
  step('refund');
  assert.equal(o.state, 'refunded');
  assert.throws(() => step('refund'));
});
test('48-hour boundary', () => {
  for (const extra of [0, 1]) {
    let now = 1;
    const { run, orders } = shop(() => now);
    run(request);
    now += 48 * 3600000 + extra;
    const cancel = () => run({ id: orders[0].id, action: 'cancel' });
    if (extra) assert.throws(cancel);
    else cancel();
  }
});
test('mocked staging request, verified status, mismatched total and missing signature', async () => {
  const merchantKey = crypto.randomUUID().slice(0, 16);
  const order = { state: 'pending', id: 'DEMO-ABC', attempt: 1, total: 250 };
  let amount = '250.00',
    signed = true;
  const gateway = staging({
    merchantKey,
    mid: 'test',
    callbackUrl: 'https://example.org/test',
    request: async (url, init) => {
      const sent = JSON.parse(init.body);
      assert.ok(
        checksum.verifySignature(
          JSON.stringify(sent.body),
          merchantKey,
          sent.head.signature,
        ),
      );
      const body = url.includes('initiateTransaction')
        ? { txnToken: 'demo', resultInfo: { resultStatus: 'S' } }
        : {
            mid: 'test',
            orderId: 'DEMO-ABC-1',
            txnId: 'sample',
            txnAmount: amount,
            resultInfo: { resultStatus: 'TXN_SUCCESS' },
          };
      return Response.json({
        body,
        head: {
          signature: signed
            ? await checksum.generateSignature(
                JSON.stringify(body),
                merchantKey,
              )
            : '',
        },
      });
    },
  });
  assert.equal((await gateway.initiate(order)).amount, amount);
  assert.equal(await gateway.status(order), 'success');
  amount = '1.00';
  await assert.rejects(gateway.status(order));
  signed = false;
  await assert.rejects(gateway.status(order));
});
test('notification transports receive only event summaries', async () => {
  const { events, run } = shop();
  run(request);
  const sent = [];
  await notify(events[0], {
    from: 'test',
    to: 'test',
    sendMail: (m) => sent.push(m.subject),
    push: (_, text) => sent.push(text),
    subscription: {},
    vapidDetails: {},
  });
  assert.deepEqual(sent, [events[0].subject, events[0].subject]);
  assert.ok(!sent.join().includes(request.customer.phone));
});

import { handle } from '../functions/api/payment.js';
test('payment endpoint rejects production, cross-origin and browser success claims', async () => {
  const env = {
    TEST_DB_URL: 'https://db.example.org',
    TEST_DB_SECRET: 'mock',
    TEST_MID: 'mock',
    TEST_MERCHANT_KEY: 'mock',
    TEST_ORIGIN: 'https://preview.example.org',
  };
  const post = (origin) =>
    new Request(env.TEST_ORIGIN + '/api/payment', {
      method: 'POST',
      headers: { origin, 'content-type': 'application/json' },
      body: JSON.stringify({
        ref: 'ARP-11111111',
        token: crypto.randomUUID(),
        action: 'success',
      }),
    });
  assert.equal(
    (await handle(post('https://other.example.org'), env)).status,
    403,
  );
  assert.equal((await handle(post(env.TEST_ORIGIN), env)).status, 400);
  env.TEST_ORIGIN = 'https://arpnaturals.online';
  assert.equal((await handle(post(env.TEST_ORIGIN), env)).status, 404);
});
