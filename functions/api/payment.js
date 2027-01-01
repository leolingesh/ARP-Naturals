import { staging } from '../../sandbox/paytm.mjs';
// Preview only. Credentials must point to an isolated test database.
export async function handle(request, env, fetcher = fetch) {
  const json = (data, status = 200) =>
    Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
  const { origin, search } = new URL(request.url);
  if (
    !env.TEST_DB_URL ||
    !env.TEST_DB_SECRET ||
    !env.TEST_MID ||
    !env.TEST_MERCHANT_KEY ||
    origin !== env.TEST_ORIGIN ||
    !origin.startsWith('https://') ||
    /^(www\.)?arpnaturals\.online$/.test(new URL(origin).hostname)
  )
    return json({}, 404);
  // Returning from checkout is only a navigation hint, never payment evidence.
  if (search === '?return')
    return Response.redirect(origin + '/my-orders', 303);
  if (
    request.method !== 'POST' ||
    request.headers.get('origin') !== origin ||
    request.headers.get('content-type') !== 'application/json'
  )
    return json({}, 403);
  try {
    const { ref, token, action, attempt } = await request.json();
    if (
      !/^ARP-[A-F0-9]{8}$/.test(ref) ||
      !/^[-a-f0-9]{36}$/i.test(token) ||
      !['start', 'check'].includes(action)
    )
      return json({}, 400);
    async function rpc(op, n = 0) {
      const r = await fetcher(
        env.TEST_DB_URL + '/rest/v1/rpc/preview_payment',
        {
          method: 'POST',
          redirect: 'error',
          headers: {
            apikey: env.TEST_DB_SECRET,
            Authorization: 'Bearer ' + env.TEST_DB_SECRET,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            p_ref: ref,
            p_token: token,
            p_action: op,
            p_attempt: n,
          }),
        },
      );
      if (!r.ok) throw Error('Order unavailable');
      return r.json();
    }
    const gateway = staging({
      mid: env.TEST_MID,
      merchantKey: env.TEST_MERCHANT_KEY,
      callbackUrl: origin + '/api/payment?return',
      request: fetcher,
    });
    if (action === 'start') {
      const order = await rpc('start', attempt);
      return json({ ...(await gateway.initiate(order)), mid: env.TEST_MID });
    }
    let o = await rpc('read');
    if (o.state === 'pending') {
      const status = await gateway.status(o);
      if (status !== 'pending') o = await rpc(status, o.attempt);
    }
    return json({ state: o.state, attempt: o.attempt });
  } catch {
    return json({ error: 'Check order status' }, 409);
  }
}
export const onRequest = ({ request, env }) => handle(request, env);
