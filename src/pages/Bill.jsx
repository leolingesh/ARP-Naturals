import {useMemo,useState} from 'react';
import {Link,Navigate} from 'react-router-dom';
import {useCart} from '../context/useCart';
import {usePreferences} from '../context/preferences';
import {tamilProduct} from '../data/tamil';
import WhatsAppOrder from '../components/WhatsAppOrder';
import './Bill.css';

export default function Bill(){
  const {cartItems,subtotal}=useCart();
  if(!cartItems.length) return <Navigate replace to="/cart"/>;
  const key=JSON.stringify(cartItems.map(({id,quantity,price,weight,name})=>[id,quantity,price,weight,name]));
  return <Preview key={key} products={cartItems} subtotal={subtotal}/>;
}

function Preview({products,subtotal}){
  const {t,tamil}=usePreferences();
  const [bill]=useState(()=>({
    orderRef:'ARP-'+crypto.randomUUID().slice(0,8).toUpperCase(),
    orderDate:new Date().toLocaleDateString('en-GB',{timeZone:'Asia/Kolkata'})
  }));
  const items=useMemo(()=>tamil?products.map(tamilProduct):products,[tamil,products]);
  return <section className="guest-bill">
    <Link className="store-action" to="/cart">← {t('Edit bag','பையைத் திருத்து')}</Link>
    <div className="bill-slot"/>
    <article className="bill-paper">
      <h1>ARP Naturals</h1>
      <strong>{t('Order bill','ஆர்டர் பில்')}</strong>
      <div className="bill-line"><span>{bill.orderRef}</span><span>{bill.orderDate}</span></div>
      <ol>{items.map(item=><li key={item.id}>
        <b>{item.name}</b>
        <div className="bill-line">
          <span>{item.weight} · ₹{Number(item.price).toFixed(2)} × {item.quantity}</span>
          <strong>₹{(Math.round(item.price*100)*item.quantity/100).toFixed(2)}</strong>
        </div>
      </li>)}</ol>
      <div className="bill-line"><b>{t('Subtotal','பொருட்களின் விலை')}</b><b>₹{subtotal.toFixed(2)}</b></div>
      <p>{t('Awaiting shop confirmation. Delivery is extra.','கடை உறுதி செய்ய வேண்டும். விநியோகக் கட்டணம் தனி.')}</p>
    </article>
    <WhatsAppOrder items={items} bill={bill} subtotal={subtotal}/>
  </section>;
}
