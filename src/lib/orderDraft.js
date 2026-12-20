// Only catalog data belongs in a chat URL. Collect delivery details in the chat.
export function orderDraft(items, tamil=false) {
  const text = value => String(value ?? '').replace(/[\s\u202a-\u202e\u2066-\u2069]+/gu,' ').trim();
  let paise=0;
  const lines=items.map(({name,weight,quantity,price},i)=>{
    const amount=Math.round(price*100)*quantity;
    paise+=amount;
    const title=text(name);
    const size=text(weight);
    const suffix=title.toLowerCase().replace(/[)]$/,'').endsWith(size.toLowerCase())?'':size;
    return [i+1+'.',title,suffix,'×',quantity,'= ₹'+(amount/100).toFixed(2)].filter(Boolean).join(' ');
  });
  return [
    tamil?'வணக்கம்! இந்தப் பொருட்களை வாங்க விரும்புகிறேன்.':'Hello ARP Naturals! I would like to order these items.',
    ...lines,
    (tamil?'பொருட்களின் விலை (விநியோகம் தவிர)':'Subtotal excluding delivery')+' ₹'+(paise/100).toFixed(2),
    tamil?'இருப்பு, விநியோகக் கட்டணம், மொத்தத் தொகை மற்றும் பணம் செலுத்தும் முறையைத் தெரிவிக்கவும்.':'Please confirm availability, delivery charge, final total and payment instructions.'
  ].join('\n');
}
