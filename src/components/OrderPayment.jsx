import { request } from '../lib/tracking';
import { useState, useEffect, useEffectEvent } from 'react';
import { usePreferences } from '../context/preferences';
import { buildWhatsAppUrl } from '../config/whatsapp';
import { saveInvoice } from '../lib/invoice';
import './OrderPayment.css';

function Preview({ orderRef, token, t }) {
  const [result, set] = useState({ state: 'checking' });
  const [busy, lock] = useState(false);
  async function send(action, attempt) {
    const r = await fetch('/api/payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, attempt, ref: orderRef, token }),
      signal: AbortSignal.timeout(22000),
    });
    if (!r.ok) throw Error();
    return r.json();
  }
  async function run(action) {
    lock(true);
    try {
      const data = await send(action, result.attempt);
      if (action === 'check') {
        set(data);
        return;
      }
      const { orderId, mid, token: txnToken } = data;
      const form = document.createElement('form');
      form.method = 'post';
      form.action =
        'https://securestage.paytmpayments.com/theia/api/v1/showPaymentPage?' +
        new URLSearchParams({ mid, orderId });
      for (const [name, value] of Object.entries({ mid, orderId, txnToken })) {
        const input = document.createElement('input');
        Object.assign(input, { type: 'hidden', name, value });
        form.append(input);
      }
      document.body.append(form);
      set({ state: 'pending' });
      form.submit();
      form.remove();
    } catch {
      set({ state: 'unknown' });
    } finally {
      lock(false);
    }
  }
  const check = useEffectEvent(() => send('check'));
  useEffect(() => {
    let active = true;
    async function refresh() {
      try {
        const d = await check();
        if (active) set(d);
      } catch {
        if (active) set({ state: 'unknown' });
      }
    }
    refresh();
    return () => {
      active = false;
    };
  }, [orderRef, token]);
  const s = result.state;
  return (
    <div className="arp-test">
      <b>
        {t('Paytm test · No real payment', 'பேடிஎம் சோதனை · பணம் செலுத்த வேண்டாம்')}
      </b>
      <p role="status">
        {
          {
            checking: t('Checking…', 'சரிபார்க்கிறோம்…'),
            unknown: t(
              'Unable to verify. Check before paying again.',
              'நிலை தெரியவில்லை. மீண்டும் செலுத்தும் முன் சரிபார்க்கவும்.',
            ),
            failed: t('Payment failed', 'பணம் செலுத்த முடியவில்லை'),
            pending: t(
              'Verification pending. Do not pay again.',
              'சரிபார்ப்பு நிலுவையில் உள்ளது. மீண்டும் செலுத்த வேண்டாம்.',
            ),
            paid: t('Payment verified', 'பணம் உறுதியானது'),
          }[s]
        }
      </p>
      {s !== 'paid' && (
        <button
          disabled={busy}
          onClick={() =>
            run(['idle', 'failed'].includes(s) ? 'start' : 'check')
          }
        >
          {s === 'failed'
            ? t('Retry payment', 'மீண்டும் முயற்சி')
            : s === 'idle'
              ? t('Test UPI checkout', 'யுபிஐ சோதனை')
              : t('Check status', 'நிலையைப் பார்க்க')}
        </button>
      )}
    </div>
  );
}
export default function OrderPayment({ orderRef, token, info, created }) {
  const { t } = usePreferences();
  const stage = info.stage;
  const paid = ['paid', 'shipped', 'delivered'].includes(stage);

  const [within, setWithin] = useState(() => Date.now() <= created + 172800000);
  useEffect(() => {
    const left = created + 172800000 - Date.now();
    const timer = setTimeout(() => setWithin(false), Math.max(0, left));
    return () => clearTimeout(timer);
  }, [created]);
  async function receipt() {
    try {
      const {
        items: lines,
        created,
        stage,
        subtotal,
        delivery,
      } = await request('receipt_snapshot', {
        p_ref: orderRef,
        p_token: token,
      });
      const fee = Number(delivery),
        sum = Math.round(Number(subtotal) * 100);
      saveInvoice({
        orderRef,
        items: lines,
        orderDate: new Date(created).toLocaleDateString('en-IN', {
          timeZone: 'Asia/Kolkata',
        }),
        customer: {},
        guest: true,
        status:
          (import.meta.env.VITE_PAYTM_PREVIEW === 'true' ? 'TEST / ' : '') +
          stage,
        payment: stage === 'refunded' ? 'Refunded' : 'Paid',
        subtotal: sum / 100,
        fee: '₹' + fee,
        total: '₹' + (sum + Math.round(fee * 100)) / 100,
        pdfFilename: orderRef + '.pdf',
      });
    } catch {
      window.alert(
        t(
          'Cannot download receipt. Refresh and retry.',
          'ரசீதைப் பெற மீண்டும் முயற்சிக்கவும்.',
        ),
      );
    }
  }
  const cancel = within && ['new', 'confirmed', 'paid'].includes(stage);
  return (
    <div className="arp-pay">
      {import.meta.env.VITE_PAYTM_PREVIEW === 'true' &&
        stage === 'confirmed' &&
        info.delivery != null && <Preview {...{ orderRef, token, t }} />}
      {(paid || stage === 'refunded') && info.delivery != null && (
        <button onClick={receipt}>
          {t('Download receipt', 'ரசீதைப் பதிவிறக்கு')}
        </button>
      )}
      {cancel && (
        <a
          target="_blank"
          rel="noopener noreferrer"
          href={buildWhatsAppUrl(
            t('Please cancel my order ', 'என் ஆர்டரை ரத்து செய்யுங்கள் ') +
              orderRef +
              (paid
                ? t(' and arrange my refund.', ' பணத்தைத் திருப்பித் தரவும்.')
                : ''),
          )}
        >
          {paid
            ? t(
                'Request cancellation & refund',
                'ரத்து செய்து பணத்தைத் திரும்பக் கேட்க',
              )
            : t('Request cancellation', 'ரத்து செய்யக் கோருங்கள்')}{' '}
          ↗
        </a>
      )}
      {cancel && (
        <small>
          {t(
            'Send the request on WhatsApp. Wait for shop confirmation.',
            'வாட்ஸ்அப்பில் கோரிக்கையை அனுப்பி கடையின் உறுதிக்குக் காத்திருங்கள்.',
          )}
        </small>
      )}
    </div>
  );
}
