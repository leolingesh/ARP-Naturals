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

function restoreCartFromStorage(raw, PRODUCTS) {
  if (!raw) return [];
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (e) {
    console.error('Failed reading cart from localStorage', e);
    return [];
  }

  return reconcileCart(parsed, PRODUCTS);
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
      quantity: nextQty,
    });
  }

  return Array.from(mergedById.values());
}

export function CartProvider({ children }) {
  const {t}=usePreferences();
  const {products: PRODUCTS, ready} = useCatalog();
  // A pending catalog is not an empty cart. Restore only after the catalogue arrives.
  const [savedItems,setCartItems] = useState(null);
  const cartItems = useMemo(() => {
    if (!ready) return [];
    if (savedItems !== null) return reconcileCart(savedItems, PRODUCTS);
    try {
      return restoreCartFromStorage(localStorage.getItem(STORAGE_KEY), PRODUCTS);
    } catch {
      return [];
    }
  }, [ready, PRODUCTS, savedItems]);

  const cartRef = useRef(cartItems);
  useEffect(() => {
    cartRef.current = cartItems;
  }, [cartItems]);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [toast, setToast] = useState({ message: '', visible: false });
  const toastTimerRef = useRef(null);

  // Sync to localStorage
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems.map(({id,quantity})=>({id,quantity}))));
    } catch (e) {
      console.error('Failed writing cart to localStorage', e);
    }
  }, [cartItems,ready]);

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
    const catalogProduct = PRODUCTS.find((p) => p.id === product.id) || product;
    const title=tamilProduct(catalogProduct).name;
    const requestedQty = Math.max(
      1,
      Math.min(safeQuantity(catalogProduct), Math.floor(Number(quantity)) || 1)
    );

    const prev = cartRef.current;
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
        ...catalogProduct,
        quantity: newTotal,
      };
    } else {
      next = [...prev, { ...catalogProduct, quantity: newTotal }];
    }

    cartRef.current = next;
    setCartItems(next);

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
    const next = cartRef.current.filter((item) => item.id !== productId);
    cartRef.current = next;
    setCartItems(next);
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
    const next = cartRef.current.map((item) =>
      item.id === productId ? { ...item, quantity: clampedQty } : item
    );
    cartRef.current = next;
    setCartItems(next);
  };

  const clearCart = () => {
    cartRef.current = [];
    setCartItems([]);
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
        toast,
        hideToast: () => setToast({ message: '', visible: false }),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
