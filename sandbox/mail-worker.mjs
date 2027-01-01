// Separate scheduled Worker. Only enable with a verified test sender and recipient.
export async function drain(env, send = fetch) {
  const {
    TEST_DB_URL,
    TEST_DB_SECRET,
    TEST_MAIL_FROM,
    TEST_MAIL_TO,
    RESEND_KEY,
  } = env;
  if (
    !TEST_DB_URL ||
    !TEST_DB_SECRET ||
    !TEST_MAIL_FROM ||
    !TEST_MAIL_TO ||
    !RESEND_KEY
  )
    return;
  const endpoint = TEST_DB_URL + '/rest/v1/preview_alerts';
  const headers = {
    apikey: TEST_DB_SECRET,
    Authorization: 'Bearer ' + TEST_DB_SECRET,
    'Content-Type': 'application/json',
  };
  const queue = await send(
    endpoint + '?select=id,ref,event&sent=eq.false&order=id.asc&limit=10',
    { headers, redirect: 'error' },
  );
  if (!queue.ok) throw Error('Queue unavailable');
  for (const { id, ref, event } of await queue.json()) {
    const subject = 'ARP test · ' + ref + ' · ' + event;
    const result = await send('https://api.resend.com/emails', {
      method: 'POST',
      redirect: 'error',
      headers: {
        Authorization: 'Bearer ' + RESEND_KEY,
        'Content-Type': 'application/json',
        'Idempotency-Key': 'arp-preview-' + ref + '-' + event,
      },
      body: JSON.stringify({
        from: TEST_MAIL_FROM,
        to: [TEST_MAIL_TO],
        subject,
        text: subject + ' — Open the admin dashboard for details.',
      }),
    });
    if (!result.ok) continue;
    const ack = await send(endpoint + '?id=eq.' + id, {
      method: 'PATCH',
      headers,
      redirect: 'error',
      body: '{"sent":true}',
    });
    if (!ack.ok) throw Error('Queue update failed');
  }
}
export default {
  scheduled(_, env, ctx) {
    ctx.waitUntil(drain(env));
  },
};
