import {useCallback, useEffect, useRef, useState} from 'react';
import {DEFAULT_FALLBACK_IMAGE} from '../config/images';
import {PRODUCTS} from '../data/products';
import {supabase,isSupabaseConfigured} from '../lib/supabase';

import { Catalog } from './useCatalog';
// Keep the local catalogue and older database seeds consistent.
const correctABC = text => text?.replace(/\bApple\b/g, 'Amla');
const catalog = PRODUCTS.map(p => p.id === 'soap-1' ? {
  ...p, subtitle:correctABC(p.subtitle), description:correctABC(p.description),
  ingredients:p.ingredients.map(correctABC)
} : p);
const originals = new Map(catalog.map(p => [p.id,p]));

const emptyProducts = [];
function resolveProduct(row) {
  const base = originals.get(row.id);
  // Resolve legacy seed values without replacing an admin's custom photo.
  const legacy = base?.images.includes(row.image) || row.image === DEFAULT_FALLBACK_IMAGE ||
    (row.id === 'soap-8' && row.image === '/images/products/charcoal-soap-real.jpg');
  const image = legacy && base ? base.image : row.image;
  const description = row.id === 'soap-1'
    ? correctABC(row.description)
    : row.description;
  return {ingredients:[], benefits:[], ...base, ...row, image, description,
    storedValues:{image:row.image, description:row.description},
    images:base && base.image === image ? base.images : [image].filter(Boolean)};
}

export function CatalogProvider({children}) {
  const [products,setProducts] = useState(isSupabaseConfigured ? null : catalog);
  const [error,setError] = useState(false);
  const pending = useRef(null);
  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    setError(false);
    // Bound the entire lookup, including any wait for the auth session.
    const timer = setTimeout(() => {
      if (pending.current !== controller) return;
      controller.abort();
      pending.current = null;
      setError(true);
    }, 10000);
    try {
      const {data,error} = await supabase.from('store_products').select('*')
        .order('id').abortSignal(controller.signal);
      if (controller.signal.aborted) return;
      if (error || !Array.isArray(data)) throw new Error('Catalog unavailable');
      setProducts(data.map(resolveProduct));
    } catch {
      if (!controller.signal.aborted) setError(true);
    } finally {
      clearTimeout(timer);
      if (pending.current === controller) pending.current = null;
    }
  },[]);
  useEffect(() => {
    function sync() {
      if (!pending.current) void refresh();
    }
    sync();
    window.addEventListener('focus',sync);
    window.addEventListener('online',sync);
    return () => {
      pending.current?.abort();
      pending.current=null;
      window.removeEventListener('focus',sync);
      window.removeEventListener('online',sync);
    };
  },[refresh]);
  return <Catalog.Provider value={{products:products ?? emptyProducts,ready:products!==null,error,refresh}}>
    {children}
  </Catalog.Provider>;
}
