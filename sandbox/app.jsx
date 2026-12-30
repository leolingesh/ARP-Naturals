import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Leaf,
  ShoppingBag,
  Store,
  Download,
  ShieldCheck,
  Bell,
} from 'lucide-react';
import { PRODUCTS } from '../src/data/products.js';
import { createInvoice } from '../src/lib/invoice.js';
import { quote, labels } from './orders.mjs';
import './style.css';

const money = (n) => '₹' + n.toLocaleString('en-IN');
const date = (t) =>
  new Date(t).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  });
function invoice(o) {
  return createInvoice({
    orderRef: o.id,
    orderDate: date(o.created),
    customer: o.customer,
    items: o.items,
    subtotal: o.subtotal,
    fee: o.fee == null ? 'Pending' : '₹' + o.fee,
    total: o.total == null ? 'Pending' : '₹' + o.total,
    guest: true,
    status: 'DEMO ONLY',
    payment: 'Simulation / ' + labels[o.state],
  }).output('blob');
}
function Order({ o, admin, send }) {
  const [fee, setFee] = useState(o.estimate ?? '');
  const { state, customer: c } = o;
  const act = (action) =>
    send({ action, id: o.id, attempt: o.attempt, fee: Number(fee) });
  const linkRef = useRef(null);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => {
      clearInterval(timer);
    };
  }, []);
  useEffect(() => {
    const link = URL.createObjectURL(invoice(o));
    linkRef.current.href = link;
    return () => URL.revokeObjectURL(link);
  }, [o]);
  return (
    <article>
      <div className="row">
        <small>{o.id}</small>
        <strong role="status">{labels[state]}</strong>
      </div>
      <p>{date(o.created)} IST</p>
      <b>
        {c.name} · {c.phone}
      </b>
      <p>
        {c.address} – {c.pincode}
      </p>
      <Items {...o} />
      <div className="row">
        <a ref={linkRef} download={o.id + '.pdf'}>
          <Download /> Download bill
        </a>
        {o.attempt > 0 && <small>Attempt {o.attempt}</small>}
      </div>
      {admin && state === 'new' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            act('confirm');
          }}
        >
          <label>
            Final courier charge (₹)
            <input
              type="number"
              required
              min="0"
              max="5000"
              value={fee}
              onChange={(e) => setFee(e.target.value)}
            />
          </label>
          <button>Confirm order</button>
        </form>
      )}
      {!admin && state === 'new' && (
        <p>Waiting for the shop to confirm delivery charges.</p>
      )}
      {!admin && ['confirmed', 'failed'].includes(state) && (
        <button onClick={() => act('pay')}>
          {state === 'failed' ? 'Retry payment' : 'Pay by UPI'} ·{' '}
          {money(o.total)}
        </button>
      )}
      {state === 'pending' && (
        <div className="note">
          Awaiting verification. Do not pay again.
          {!admin && (
            <div className="buttons">
              <button onClick={() => act('success')}>Simulate success</button>
              <button className="plain" onClick={() => act('failure')}>
                Simulate failure
              </button>
            </div>
          )}
        </div>
      )}
      {!admin &&
        ['new', 'confirmed', 'failed', 'paid'].includes(state) &&
        now - o.created <= 172800000 && (
          <button className="plain" onClick={() => act('cancel')}>
            {state === 'paid' ? 'Cancel & request refund' : 'Cancel order'}
          </button>
        )}
      {state === 'refund' && (
        <p>Refund target · {date(o.cancelledAt + 259200000)} IST</p>
      )}
      {admin && state === 'refund' && (
        <button onClick={() => act('refund')}>
          Simulate refund · {money(o.total)}
        </button>
      )}
    </article>
  );
}
function Items({ items, subtotal, estimate, fee, total }) {
  return (
    <section>
      {items.map((i) => (
        <div className="row" key={i.id}>
          <img src={i.image} alt="" />
          <span>
            {i.name} × {i.quantity}
          </span>
          <b>{money(i.price * i.quantity)}</b>
        </div>
      ))}
      <p className="row">
        Subtotal <b>{money(subtotal)}</b>
      </p>
      <p className="row">
        {fee == null ? 'Estimated delivery' : 'Delivery'}
        <b>
          {(fee ?? estimate) == null ? 'Shop to quote' : money(fee ?? estimate)}
        </b>
      </p>
      <div className="row">
        <b>{total ? 'Total' : 'Estimated total'}</b>
        <h2>
          {total
            ? money(total)
            : estimate
              ? money(subtotal + estimate)
              : 'Pending'}
        </h2>
      </div>
    </section>
  );
}
function Checkout({ send }) {
  const [cart, setCart] = useState([{ id: 'soap-26', quantity: 2 }]);
  const key = useRef(crypto.randomUUID());
  return (
    <div className="grid">
      <article>
        <small>01 / Your bag</small>
        {cart.map(({ id, quantity }, i) => (
          <div className="row" key={id}>
            <select
              aria-label="Product"
              value={id}
              onChange={(e) =>
                setCart(
                  cart.map((p, j) =>
                    j === i ? { ...p, id: e.target.value } : p,
                  ),
                )
              }
            >
              {PRODUCTS.filter(
                (p) =>
                  p.price > 0 &&
                  (p.id === id || !cart.some((x) => x.id === p.id)),
              ).map((p) => (
                <option value={p.id} key={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <input
              aria-label="Quantity"
              type="number"
              min="1"
              max="99"
              value={quantity}
              onChange={(e) =>
                setCart(
                  cart.map((p, j) =>
                    i === j
                      ? {
                          id,
                          quantity: Math.min(
                            99,
                            Math.max(1, Math.floor(+e.target.value)),
                          ),
                        }
                      : p,
                  ),
                )
              }
            />
            {cart.length > 1 && (
              <button
                aria-label="Remove"
                className="plain"
                onClick={() => setCart(cart.filter((p) => p.id !== id))}
              >
                ×
              </button>
            )}
          </div>
        ))}
        <button
          className="plain"
          onClick={() => {
            const next = PRODUCTS.find(
              (p) => p.price > 0 && !cart.some((x) => x.id === p.id),
            );
            if (next) setCart([...cart, { id: next.id, quantity: 1 }]);
          }}
        >
          + Add product
        </button>
        <Items {...quote(cart)} />
        <p>
          <ShieldCheck /> No real payment will be taken.
        </p>
      </article>
      <article>
        <small>02 / Delivery</small>
        <h2>Where should we deliver?</h2>
        <form
          autoComplete="off"
          onSubmit={(e) => {
            e.preventDefault();
            send({
              action: 'create',
              key: key.current,
              customer: Object.fromEntries(new FormData(e.currentTarget)),
              cart,
            });
          }}
        >
          {[
            ['name', 'Full name', 'Demo Shopper'],
            ['phone', 'Mobile', '9000000000'],
            [
              'address',
              'Delivery address',
              '12 Sample Road, Chennai, Tamil Nadu',
            ],
            ['pincode', 'PIN code', '600001'],
          ].map(([name, label, value]) => (
            <label key={name}>
              {label}
              <input name={name} defaultValue={value} required />
            </label>
          ))}
          <button>Place test order</button>
        </form>
      </article>
    </div>
  );
}
export function App() {
  const [data, setData] = useState({ orders: [], events: [] });
  const [page, setPage] = useState('Checkout');
  const [message, setMessage] = useState('');
  const admin = page === 'Admin';
  const audio = useRef();
  const busy = useRef(false);
  const last = useRef(-1);
  const reg = useRef();
  async function send(body) {
    if (body.action === 'read' && busy.current) return;
    if (body.action !== 'read') busy.current = true;
    try {
      const response = await fetch('/demo-api', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const d = await response.json();
      if (!response.ok) throw Error(d.error);
      if (last.current < d.events.length) {
        if (last.current >= 0 && audio.current && d.events.length) {
          const ctx = audio.current,
            osc = ctx.createOscillator(),
            gain = ctx.createGain();
          gain.gain.value = 0.06;
          osc.connect(gain).connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.2);
          reg.current
            ?.showNotification(d.events[0].subject)
            .catch(() => setMessage('Check notification permissions'));
        }
        last.current = d.events.length;
        setData(d);
      }
      if (body.action !== 'read') setMessage('');
      if (body.action === 'create') setPage('My orders');
    } catch (err) {
      setMessage(err.message);
    } finally {
      if (body.action !== 'read') busy.current = false;
    }
  }
  async function alerts() {
    try {
      audio.current = new AudioContext();
      await audio.current.resume();
      setMessage('Sound enabled in this tab');
      if (
        location.protocol === 'file:' ||
        !('Notification' in window) ||
        (await Notification.requestPermission()) !== 'granted'
      )
        return;
      await navigator.serviceWorker.register('/sandbox/alerts.js', {
        scope: '/sandbox/',
      });
      reg.current = await navigator.serviceWorker.ready;
      setMessage('Sound and local notifications enabled');
    } catch {
      setMessage('Browser alerts unavailable');
    }
  }
  const read = React.useEffectEvent(() => send({ action: 'read' }));
  useEffect(() => {
    const initial = setTimeout(read, 0);
    const timer = setInterval(read, 1500);
    return () => {
      clearTimeout(initial);
      clearInterval(timer);
    };
  }, []);
  const sales = data.orders.reduce(
    (sum, o) => sum + (o.paidAt && !o.refundedAt ? o.total : 0),
    0,
  );
  return (
    <>
      <header>
        <main>
          <h2>
            <Leaf /> ARP Naturals
          </h2>
          <small>Sandbox · Sample data only</small>
        </main>
      </header>
      <main>
        <nav>
          {['Checkout', 'My orders', 'Admin'].map((p) => (
            <button
              key={p}
              className={page === p ? '' : 'plain'}
              onClick={() => {
                setPage(p);
                setMessage('');
              }}
            >
              {p === 'Admin' ? <Store /> : <ShoppingBag />}
              {p}
            </button>
          ))}
        </nav>
        <h1>{admin ? 'Store desk' : page}</h1>
        {message && (
          <p role="alert" className="note">
            {message}
          </p>
        )}
        {page === 'Checkout' ? (
          <Checkout send={send} />
        ) : (
          <div className="grid">
            <div>
              {!data.orders.length && <article>No test orders yet.</article>}
              {data.orders.map((o) => (
                <Order key={o.id} {...{ o, admin, send }} />
              ))}
            </div>
            {admin ? (
              <article>
                <small>Net collected · Demo</small>
                <h1>{money(sales)}</h1>
                <button onClick={alerts}>
                  <Bell /> Enable alerts
                </button>
                <h2>Notification preview</h2>
                <p>Email & push · No messages sent</p>
                {data.events.map((e, i) => (
                  <section key={i}>
                    <b>{e.subject}</b>
                    <p>{date(e.time)}</p>
                  </section>
                ))}
              </article>
            ) : (
              <article>
                <small>Test payment</small>
                <h2>Next steps</h2>
                <p>
                  Open Admin to confirm the courier charge. Return here to
                  simulate a payment or request a refund.
                </p>
                <button onClick={() => setPage('Admin')}>Open admin</button>
              </article>
            )}
          </div>
        )}
        <footer>
          <b>Shipping & returns · Draft</b>
          <p>
            India-wide delivery usually takes 3–4 days depending on distance.
            Below 1 kg ₹50, exactly 1 kg ₹60 estimated. The shop confirms the
            final charge before payment. Other weights and oils require a quote.
          </p>
          <p>
            Cancel within 48 hours of ordering. For a pending payment, contact
            the shop to record your request while verification completes. Refund
            target is 3 days from cancellation. Bank credit times may vary.
          </p>
        </footer>
      </main>
    </>
  );
}
createRoot(document.querySelector('#root')).render(<App />);
