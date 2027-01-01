// Server only. No production hosts, browser callbacks or client-declared totals.
import checksum from 'paytmchecksum';
export function staging({ mid, merchantKey, callbackUrl, request = fetch }) {
  if (!mid || !merchantKey || new URL(callbackUrl).protocol !== 'https:')
    throw Error('Missing staging configuration');
  async function post(url, body) {
    const signature = await checksum.generateSignature(
      JSON.stringify(body),
      merchantKey,
    );
    const response = await request(url, {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(12000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body, head: { signature } }),
    });
    if (!response.ok) throw Error('Gateway unavailable');
    const data = await response.json();
    if (
      !data.head?.signature ||
      !checksum.verifySignature(
        JSON.stringify(data.body),
        merchantKey,
        data.head.signature,
      )
    )
      throw Error('Unverified gateway response');
    return data.body;
  }
  function details(order) {
    if (
      order.state !== 'pending' ||
      !Number.isSafeInteger(Math.round(order.total*100)) ||
      order.total <= 0 ||
      !order.attempt
    )
      throw Error('Pending payment required');
    return {
      orderId: order.id + '-' + order.attempt,
      value: order.total.toFixed(2),
    };
  }
  return {
    async initiate(order) {
      const { orderId, value } = details(order);
      const result = await post(
        'https://securestage.paytmpayments.com/theia/api/v1/initiateTransaction?' +
          new URLSearchParams({ mid, orderId }),
        {
          requestType: 'Payment',
          mid,
          websiteName: 'WEBSTAGING',
          orderId,
          callbackUrl,
          txnAmount: { value, currency: 'INR' },
          userInfo: { custId: order.id },
          enablePaymentMode: [{ mode: 'UPI' }],
        },
      );
      if (result.resultInfo?.resultStatus !== 'S' || !result.txnToken)
        throw Error('Token unavailable');
      return { orderId, amount: value, token: result.txnToken };
    },
    async status(order) {
      const { orderId, value } = details(order);
      const data = await post(
        'https://securegw-stage.paytmpayments.in/v3/order/status',
        { mid, orderId },
      );
      if (data.mid !== mid || data.orderId !== orderId)
        throw Error('Order mismatch');
      if (data.resultInfo?.resultStatus === 'TXN_FAILURE') return 'failure';
      if (data.resultInfo?.resultStatus !== 'TXN_SUCCESS') return 'pending';
      if (
        !data.txnId ||
        data.txnAmount !== value ||
        (data.currency && data.currency !== 'INR')
      )
        throw Error('Payment mismatch');
      return 'success';
    },
  };
}
