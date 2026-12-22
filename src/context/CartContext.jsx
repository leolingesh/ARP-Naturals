import {request} from '../lib/tracking';
import {remainingCart} from '../lib/cartOrders';
import {guestOrders,updateBill,saveBill} from '../lib/guestOrders';
import {tamilProduct} from '../data/tamil';
import {usePreferences} from './preferences';
import { useCatalog } from '../context/useCatalog';
import { CartContext } from './useCart';
import { useState, useEffect, useRef, useMemo } from 'react';




const STORAGE_KEY = 'arp_naturals_cart_v1';
// Only guard against unsafe arithmetic in persisted quantities and rupee totals.
function safeQuantity(product) {
  return Math.floor(Number.MAX_SAFE_INTEGER / Math.max(1, Math.round(product.price * 100)));
}

function readCart(fallback = []) {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(parsed) ? parsed.filter(item => typeof item?.id === 'string') : [];
  } catch { return fallback; }
}

function reconcileCart(parsed, PRODUCTS) {
  if (!Array.isArray(parsed)) {
    return [];
  }

  const catalogById = new Map(PRODUCTS.map((p) => [p.id, p]));
  const mergedById = new Map();

  for (const entry of parsed) {
    if (!entry || typeof entry !== 'object' || typeof entry.id !== 'string') {
      continue;
    }
    const catalogProduct = catalogById.get(entry.id);
    if (!catalogProduct) {
      continue;
    }
    const parsedQty = Math.floor(Number(entry.quantity));
    if (!Number.isFinite(parsedQty) || parsedQty <= 0) {
      continue;
    }
    const existing = mergedById.get(entry.id);
    const nextQty = Math.min(
      safeQuantity(catalogProduct),
      (existing ? existing.quantity : 0) + parsedQty
    );
    if (nextQty === 0) continue;
    mergedById.set(entry.id, {
      ...catalogProduct,
      lineId: existing?.lineId ?? entry.lineId,
      quantity: nextQty,
    });
  }

  return Array.from(mergedById.values());
}

export function CartProvider({ children }) {
  const {t,tamil}=usePreferences();
  const {products: PRODUCTS, ready} = useCatalog();
  // Keep raw lines independent of catalogue loading. A refresh must never write
  // an old tab's cart back over a completed checkout.
  const [savedItems,setCartItems] = useState(() => readCart());
  const cartItems = useMemo(() => ready ? reconcileCart(savedItems, PRODUCTS) : [],
    [ready, PRODUCTS, savedItems]);
  const cartRef = useRef(savedItems);
  const localOnly = useRef(false);
  function currentLines() {
    return localOnly.current ? cartRef.current : readCart(cartRef.current);
  }
  function commitCart(items) {
    const lines = items.map(({id,quantity,lineId})=>({id,quantity,lineId}));
    try {
      if (lines.length) localStorage.setItem(STORAGE_KEY,JSON.stringify(lines));
      else localStorage.removeItem(STORAGE_KEY);
      localOnly.current=false;
    } catch { localOnly.current=true; }
    cartRef.current=lines;
    setCartItems(lines);
  }
  useEffect(()=>{
    function sync(event) {
      if (event.type==='storage' && event.key!==null && event.key!==STORAGE_KEY) return;
      if (localOnly.current) return;
      const latest=readCart(cartRef.current);
      cartRef.current=latest;
      setCartItems(latest);
    }
    window.addEventListener('storage',sync);
    window.addEventListener('pageshow',sync);
    return ()=>{
      window.removeEventListener('storage',sync);
      window.removeEventListener('pageshow',sync);
    };
  },[]);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [toast, setToast] = useState({ message: '', visible: false });
  const toastTimerRef = useRef(null);

  const showToast = (message) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ message, visible: true });
    toastTimerRef.current = setTimeout(() => {
      setToast({ message: '', visible: false });
    }, 3200);
  };

  const addToCart = (product, quantity = 1) => {
    if (!ready || !product || !product.id) {
      return { added: 0, quantity: 0 };
    }
    const catalogProduct = PRODUCTS.find((p) => p.id === product.id);
    if (!catalogProduct) return {added:0,quantity:0};
    const title=tamilProduct(catalogProduct).name;
    const requestedQty = Math.max(
      1,
      Math.min(safeQuantity(catalogProduct), Math.floor(Number(quantity)) || 1)
    );

    const prev = reconcileCart(currentLines(), PRODUCTS);
    const existingIndex = prev.findIndex((item) => item.id === catalogProduct.id);
    const currentQty = existingIndex > -1 ? prev[existingIndex].quantity : 0;
    const roomLeft = Math.max(0, safeQuantity(catalogProduct) - currentQty);
    const actualAdded = Math.min(requestedQty, roomLeft);

    if (actualAdded <= 0) {
      showToast(t(`Quantity is too large for "${catalogProduct.name}"`,title+' எண்ணிக்கை மிக அதிகம்'));
      return { added: 0, quantity: currentQty };
    }

    let next;
    const newTotal = currentQty + actualAdded;
    if (existingIndex > -1) {
      next = [...prev];
      next[existingIndex] = {
        ...prev[existingIndex],
        quantity: newTotal,
      };
    } else {
      next = [...prev, { ...catalogProduct, lineId:crypto.randomUUID(), quantity: newTotal }];
    }

    commitCart(next);

    if (actualAdded < requestedQty) {
      showToast(
        t(`Added ${actualAdded} × "${catalogProduct.name}"`,title+' × '+actualAdded+' பையில் சேர்க்கப்பட்டது')
      );
    } else {
      showToast(t(`Added ${actualAdded} × "${catalogProduct.name}" to your bag`,title+' × '+actualAdded+' பையில் சேர்க்கப்பட்டது'));
    }

    return { added: actualAdded, quantity: newTotal };
  };

  const removeFromCart = (productId) => {
    const next = currentLines().filter((item) => item.id !== productId);
    commitCart(next);
    showToast(t('Item removed from your bag','பையிலிருந்து நீக்கப்பட்டது'));
  };

  const updateQuantity = (productId, newQuantity) => {
    const parsedQty = Math.floor(Number(newQuantity));
    if (!Number.isFinite(parsedQty) || parsedQty <= 0) {
      removeFromCart(productId);
      return;
    }
    const product = PRODUCTS.find(item => item.id === productId);
    if (!product) return;
    const clampedQty = Math.min(safeQuantity(product), parsedQty);
    const next = currentLines().map((item) =>
      item.id === productId ? { ...item, quantity: clampedQty } : item
    );
    commitCart(next);
  };

  const clearCart = () => {
    commitCart([]);
  };

  const placeOrder = async (ref,customer) => {
    const order=guestOrders()?.find(row=>row.orderRef===ref);
    if (!order) return false;
    if (order.placed) return true;
    if(!order.token){
      if(!saveBill(order,order.items))return false;
      order.token=guestOrders()?.find(r=>r.orderRef===ref)?.token;
    }
    if(!order.token)return false;
    await request('place_guest_delivery',{p_customer:{...customer,bill_tamil:tamil,bill_date:order.orderDate||new Date(order.created).toLocaleDateString('en-GB',{timeZone:'Asia/Kolkata'})},p_ref:ref,p_token:order.token,p_items:order.items.map(({id,quantity,price})=>({id,quantity,price}))});
    const saved=guestOrders()?.find(r=>r.orderRef===ref);
    if(!saved || saved.token!==order.token)return false;
    if(saved.placed)return true;
    const remaining=remainingCart(currentLines(), order.items);
    if (!updateBill(ref)) return false;
    commitCart(remaining);
    setIsCartOpen(false);
    clearTimeout(toastTimerRef.current);
    setToast({message:'',visible:false});
    return true;
  };

  const totalItems = cartItems.reduce(
    (acc, item) => acc + (Number(item?.quantity) || 0),
    0
  );
  const subtotal = cartItems.reduce(
    (acc, item) => acc + Math.round(item.price * 100) * item.quantity,
    0
  ) / 100;

  return (
    <CartContext.Provider
      value={{
        cartItems,
        totalItems,
        subtotal,
        isCartOpen,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        toggleCart: () => setIsCartOpen((prev) => !prev),
        isSearchOpen,
        openSearch: () => setIsSearchOpen(true),
        closeSearch: () => setIsSearchOpen(false),
        toggleSearch: () => setIsSearchOpen((prev) => !prev),
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        placeOrder,
        toast,
        hideToast: () => setToast({ message: '', visible: false }),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
