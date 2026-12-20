// Only include the delivery fields explicitly reviewed by the customer.
export function orderDraft(items, tamil=false, reference, customer) {
  const text = value => String(value ?? '').replace(/[\s\u202a-\u202e\u2066-\u2069]+/gu,' ').trim();
  let paise=0;
  const lines=items.map(({name,weight,quantity,price},i)=>{
    const amount=Math.round(price*100)*quantity;
    paise+=amount;
    const title=text(name);
    const size=text(weight);
    const suffix=title.toLowerCase().replace(/[)]$/,'').endsWith(size.toLowerCase())?'':size;
    return [i+1+'.',title,suffix, '₹'+Number(price).toFixed(2),'×',quantity,'= ₹'+(amount/100).toFixed(2)].filter(Boolean).join(' ');
  });
  return [
    '*ARP Naturals · '+(tamil?'ஆர்டர் பில்':'Order bill')+'*',
    reference,
    customer && (tamil?'பெயர் · ':'Name · ')+text(customer.name),
    customer && (tamil?'பேசி · ':'Phone · ')+text(customer.phone),
    customer && (tamil?'முகவரி · ':'Address · ')+text(customer.address)+' - '+text(customer.pincode),
    ...lines,
    (tamil?'பொருட்களின் விலை (விநியோகம் தவிர)':'Subtotal excluding delivery')+' ₹'+(paise/100).toFixed(2),
    tamil?'இருப்பு, விநியோகம், மொத்தம் மற்றும் பணம் செலுத்தும் முறையை உறுதி செய்யவும்.':'Please confirm stock, delivery charge, final total and payment details.'
  ].filter(Boolean).join('\n');
}
