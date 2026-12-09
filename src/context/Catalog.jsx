import {useCallback, useEffect, useRef, useState} from 'react';
import {PRODUCTS} from '../data/products';
import {supabase,isSupabaseConfigured} from '../lib/supabase';

import { Catalog } from './useCatalog';
const originals = new Map(PRODUCTS.map(p => [p.id,p]));

export function CatalogProvider({children}) {
  const [products,setProducts] = useState(isSupabaseConfigured ? null : PRODUCTS);
  const [error,setError] = useState('');
  const requestNumber = useRef(0);
  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    const current = ++requestNumber.current;
    const {data,error} = await supabase.from('store_products').select('*').order('id');
    if (current !== requestNumber.current) return;
    if (error) { setError('Could not refresh the catalog. Check your connection and retry.'); return; }
    setError('');
    setProducts(data.map(row => {
      const base = originals.get(row.id);
      return {ingredients:[], benefits:[], ...base, ...row,
        images:base && base.image === row.image ? base.images : [row.image].filter(Boolean)};
    }));
  },[]);
  useEffect(() => {
    void Promise.resolve().then(refresh);
    window.addEventListener('focus',refresh);
    return () => window.removeEventListener('focus',refresh);
  },[refresh]);
  if (!products) return <main className="section-container"><p role="status">{error || 'Loading store…'}</p>{error && <button onClick={refresh}>Retry</button>}</main>;
  return <Catalog.Provider value={{products,refresh}}>{error && <aside className="catalog-notice" role="status">{error} <button onClick={refresh}>Retry</button></aside>}{children}</Catalog.Provider>;
}
