import {useState} from 'react';
import {usePreferences} from '../context/preferences';
import {deliveryDetails} from '../lib/delivery';

export default function DeliveryForm({customer,onReview,submitLabel,busy=false,admin=false}){
  const {t}=usePreferences();
  const [errors,setErrors]=useState([]);
  const fields=[
    ['name',t('Full name','முழுப் பெயர்'),t('Enter your name.','பெயரை உள்ளிடுங்கள்.'),{autoComplete:'name',maxLength:80}],
    ['phone',t('Mobile number','கைப்பேசி எண்'),t('Enter a valid 10-digit Indian mobile number.','சரியான 10 இலக்க இந்தியக் கைப்பேசி எண்ணை உள்ளிடுங்கள்.'),{type:'tel',autoComplete:'tel',maxLength:20}],
    ['address',t('Full delivery address','முழு டெலிவரி முகவரி'),t('Enter your house, street, town and state.','வீட்டு எண், தெரு, ஊர், மாநிலம் ஆகியவற்றை உள்ளிடுங்கள்.'),{rows:3,autoComplete:'street-address',maxLength:350,placeholder:t('House number, street, area, town and state','வீட்டு எண், தெரு, பகுதி, ஊர், மாநிலம்')}],
    ['pincode',t('PIN code','அஞ்சல் குறியீடு'),t('Enter a valid 6-digit PIN code.','சரியான 6 இலக்க அஞ்சல் குறியீட்டை உள்ளிடுங்கள்.'),{inputMode:'numeric',autoComplete:'postal-code',maxLength:6}]
  ];
  function submit(event){
    event.preventDefault();
    const form=event.currentTarget;
    const result=deliveryDetails(Object.fromEntries(new FormData(form)));
    setErrors(result.invalid);
    if(result.invalid.length) form.elements.namedItem(result.invalid[0]).focus();
    else onReview(result.customer);
  }
  return <form method="post" className="delivery-form" noValidate onSubmit={submit}>
    <h1>{t('Delivery details','டெலிவரி விவரங்கள்')}</h1>
    {fields.map(([key,label,message,props])=>{
      const Field=key==='address'?'textarea':'input';
      const invalid=errors.includes(key);
      return <div key={key}>
        <label htmlFor={'delivery-'+key}>{label}</label>
        <Field id={'delivery-'+key} {...props} name={key} required defaultValue={customer?.[key]??''}
          aria-invalid={invalid} aria-describedby={invalid?key+'-error':undefined}
          onInput={()=>invalid && setErrors(old=>old.filter(k=>k!==key))}/>
        {invalid && <small id={key+'-error'} role="alert">{message}</small>}
      </div>;
    })}
    {!admin && <small>{t('Your bill image and PDF include these details. Check the recipient before sharing.','இந்த விவரங்கள் பில் படத்திலும் PDF கோப்பிலும் இருக்கும். பகிரும் முன் பெறுநரைச் சரிபாருங்கள்.')}</small>}
    <button disabled={busy} className="btn btn-primary" type="submit">{submitLabel||t('Review bill','பில்லைப் பார்க்கவும்')} →</button>
  </form>;
}
