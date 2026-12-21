// Each bill has its own key so simultaneous tabs cannot overwrite other orders.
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
      orderRef: bill.orderRef, token: previous?.token || crypto.randomUUID(), created: previous?.created || Date.now(), items, placed: false
    }));
    return true;
  } catch { return false; }
}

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
          )) rows.push(row);
      } catch { /* Ignore a damaged entry without hiding the other bills. */ }
    }
    return rows.sort((a,b)=>b.created-a.created);
  } catch { return null; }
}

export function updateBill(ref, remove = false) {
  try {
    const row = guestOrders()?.find(item => item.orderRef === ref);
    if (!row) return false;
    if (remove) localStorage.removeItem(prefix + ref);
    else localStorage.setItem(prefix + ref, JSON.stringify({...row,placed:true}));
    return true;
  } catch { return false; }
}
