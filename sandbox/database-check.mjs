import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const db = new PGlite();
await db.exec(
  'create schema arp_private;create role anon;create role authenticated;create role service_role;create table public.whatsapp_sales(bill_ref text primary key,amount numeric,tracked boolean);' +
    readFileSync('supabase/guest_tracking.sql', 'utf8')
      .split(
        'alter table public.whatsapp_sales add column tracked boolean not null default false;',
      )[1]
      .split('alter table arp_private.guest_orders enable')[0],
);
await db.exec(readFileSync('supabase/paytm_preview.sql', 'utf8'));
const token = crypto.randomUUID();
await db.query(
  "insert into arp_private.guest_orders(ref,stage,proof,items,subtotal,delivery) values ('ARP-ABCDEF00','confirmed',sha256(uuid_send($1)),'[]',200,50.50)",
  [token],
);
const call = (op, n, t = token) =>
  db
    .query("select public.preview_payment('ARP-ABCDEF00',$1,$2,$3) as o", [
      t,
      op,
      n,
    ])
    .then((r) => r.rows[0].o);
await assert.rejects(call('start', 0, crypto.randomUUID()));
assert.equal((await call('start', 0)).total, 250.5);
await assert.rejects(call('start', 0));
await assert.rejects(
  db.exec("update arp_private.guest_orders set stage='paid'"),
);
await call('failure', 1);
await call('start', 1);
await assert.rejects(call('success', 1));
await call('success', 2);
await assert.rejects(call('success', 2));
assert.equal(
  (await db.query('select amount from whatsapp_sales')).rows[0].amount,
  '250.50',
);
assert.equal(
  (await db.query('select event from preview_alerts')).rows[0].event,
  'paid',
);
console.log('payment transaction checks passed');
await db.close();
