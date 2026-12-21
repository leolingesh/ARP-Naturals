import {useState} from 'react';
import {supabase} from '../lib/supabase';
import {usePreferences} from '../context/preferences';

export function SalesLedger({orders,refresh,money,bucket}){
  const {t}=usePreferences();
  const [feedback,setFeedback]=useState('');
  const [busy,setBusy]=useState(false);
  const [now]=useState(()=>Date.now());
  const month=bucket(now,'Monthly');
  const paid=orders.filter(o=>o.payment_status==='Paid'&&o.status!=='Cancelled');
  const total=rows=>money.format(rows.reduce((s,o)=>s+Math.round((Number(o.subtotal)+Number(o.delivery_charge))*100),0)/100);
  const chat=orders.filter(o=>o.bill_ref);
  async function save(e){
    e.preventDefault();
    const form=e.currentTarget;
    const ref='ARP-'+form.elements.code.value.toUpperCase();
    const amount=form.elements.amount.value;
    if(!window.confirm(t('Confirm payment received','பணம் வந்ததை உறுதி செய்யவும்')+' · '+ref+' · ₹'+amount))return;
    setBusy(true);
    const {error}=await supabase.from('whatsapp_sales').insert({bill_ref:ref,amount}).select('bill_ref').single();
    setBusy(false);
    if(error)return setFeedback(error.code==='23505'?['Bill already recorded.','பில் ஏற்கனவே பதிவாகியுள்ளது.']:['Could not save. Refresh before retrying.','சேமிக்க முடியவில்லை. புதுப்பித்துப் பார்க்கவும்.']);
    refresh();
  }
  async function change(row,status){
    if(!window.confirm(row.bill_ref+' · '+(status==='Void'?t('Void this entry?','பதிவை நீக்கவா?'):t('Confirm full refund?','முழுத் தொகையும் திருப்பிக் கொடுத்துவிட்டீர்களா?'))))return;
    setBusy(true);
    const {error}=await supabase.from('whatsapp_sales').update({payment_status:status}).eq('bill_ref',row.bill_ref).eq('payment_status','Paid').select('bill_ref').single();
    setBusy(false);
    if(error)return setFeedback(['Refresh and check this bill.','புதுப்பித்து பில்லைச் சரிபார்க்கவும்.']);
    refresh();
  }
  return <div className="sale-book">
    <div className="sale-summary">{[
      [t('Today','இன்று'),total(paid.filter(o=>bucket(o.created_at,'Daily')===bucket(now,'Daily')))],
      [t('This month','இந்த மாதம்'),total(paid.filter(o=>bucket(o.created_at,'Monthly')===month))],
      [t('Paid orders · all time','மொத்தம் பணம் வந்தவை'),paid.length],
      [t('All paid sales','மொத்த விற்பனை'),total(paid)]
    ].map(([title,value])=><div key={title}>{title}<strong>{value}</strong></div>)}</div>
    <h3>{t('Record a WhatsApp payment','வாட்ஸ்அப் விற்பனையைப் பதிவு செய்க')}</h3>
    <p>{t('After checking the payment, enter the last 8 characters of the bill number and the full amount received including delivery.','பணம் வந்ததும் பில் எண்ணின் கடைசி 8 எழுத்துகள் அல்லது எண்களையும் விநியோகத்துடன் பெற்ற தொகையையும் பதிவிடுங்கள்.')}</p>
    <form onSubmit={save} className="management-filters">
      <label>{t('Bill number after ARP-','ARP- க்குப் பின் வரும் எண்')}<input required name="code" maxLength={8} pattern="[A-Fa-f0-9]{8}" placeholder="12AB34CD" autoComplete="off"/></label>
      <label>{t('Amount received','பெற்ற தொகை')} ₹<input required name="amount" type="number" step=".01" min=".01" max="9999999" inputMode="decimal"/></label>
      <button disabled={busy}>{t('Save payment','சேமி')}</button>
    </form>
    {feedback&&<p role="alert">{t(...feedback)}</p>}
    <details><summary>WhatsApp · {chat.length} {t('entries','பதிவுகள்')}</summary>
      {chat.reverse().map(o=><div className="management-toolbar" key={o.bill_ref}>
        <b>{o.bill_ref}</b> {bucket(o.created_at,'Daily')} · {money.format(o.subtotal)}
        {o.tracked&&o.payment_status==='Paid'?t('Paid · Manage in Orders','பணம் வந்தது · ஆர்டர்களில் நிர்வகிக்கவும்'):o.payment_status==='Paid'?<>
          <button disabled={busy} onClick={()=>change(o,'Refunded')}>{t('Mark refunded','திருப்பிக் கொடுத்தேன்')}</button>
          <button disabled={busy} onClick={()=>change(o,'Void')}>{t('Void mistake','தவறான பதிவு')}</button>
        </>:o.payment_status==='Void'?t('Void','ரத்து'):t('Refunded','திருப்பிய தொகை')}
      </div>)}
    </details>
  </div>
}
