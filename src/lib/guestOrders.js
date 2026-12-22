// Each bill has its own key so simultaneous tabs cannot overwrite other orders.
// Keep the active draft only in memory. Never persist delivery details in browser storage.
let draft;
export function holdDelivery(ref,customer){draft={ref,customer};}
export function pendingDelivery(ref){return draft?.ref===ref?draft.customer:null;}
export function forgetDelivery(ref){if(draft?.ref===ref)draft=null;}
const prefix = 'arp:guest-order:v1:';
const validRef = ref => /^ARP-[0-9A-F]{8}$/.test(ref);

export function saveBill(bill, products) {
  try {
    if (!validRef(bill.orderRef)) return false;
    const key = prefix + bill.orderRef;
    const previous = JSON.parse(localStorage.getItem(key));
    if (previous?.placed) return true;
    const items = products.map(({id,name,weight,price,quantity,lineId}) => ({
      id,name,weight,lineId,price: Number(price),quantity: Number(quantity)
    }));
    localStorage.setItem(key, JSON.stringify({
      orderRef: bill.orderRef, orderDate:bill.orderDate, token: previous?.token || crypto.randomUUID(), created: previous?.created || Date.now(), items, placed: false
    }));
    return true;
  } catch { return false; }
}

// Launch cleanup covers only placed demo bills. Keep drafts and all later orders.
const demoRefs = new Set(['ARP-194B4D40','ARP-2D4EBCBC','ARP-3652070A','ARP-D75A0C2D','ARP-265E19BB','ARP-2343193E','ARP-710D41B7']);
const demoEnd = Date.parse('2026-12-22T06:49:56.824Z');
const finalDemoRefs = new Set(['ARP-0667F0B1','ARP-76F910D0','ARP-F8BEE41F','ARP-5436657A']);
const finalDemoEnd = Date.parse('2026-12-22T07:15:52.808Z');
export function guestOrders() {
  const rows = [];
  try {
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(prefix)) continue;
      try {
        const row = JSON.parse(localStorage.getItem(key));
        if (validRef(row.orderRef) && key === prefix + row.orderRef &&
          Number.isFinite(new Date(row.created).getTime()) && typeof row.placed === 'boolean' &&
          Array.isArray(row.items) && row.items.length && row.items.every(i =>
            typeof i.id === 'string' && typeof i.name === 'string' && typeof i.weight === 'string' &&
            Number.isFinite(i.price) && i.price >= 0 && Number.isSafeInteger(i.quantity) && i.quantity > 0
          )) {
          if (row.placed && ((demoRefs.has(row.orderRef) && row.created <= demoEnd) ||
              (finalDemoRefs.has(row.orderRef) && row.created <= finalDemoEnd))) {
            localStorage.removeItem(key);
            continue;
          }
          rows.push(row);
        }
      } catch { /* Ignore a damaged entry without hiding the other bills. */ }
    }
    return rows.sort((a,b)=>b.created-a.created);
  } catch { return null; }
}

export function updateBill(ref, remove = false) {
  try {
    const row = guestOrders()?.find(item => item.orderRef === ref);
    if (!row) return false;
    forgetDelivery(ref);
    if (remove) localStorage.removeItem(prefix + ref);
    else localStorage.setItem(prefix + ref, JSON.stringify({...row,placed:true}));
    return true;
  } catch { return false; }
}
