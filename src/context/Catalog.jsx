import {useCallback, useEffect, useState} from 'react';
import {PRODUCTS} from '../data/products';
import {supabase,isSupabaseConfigured} from '../lib/supabase';

import { Catalog } from './useCatalog';
const originals = new Map(PRODUCTS.map(p => [p.id,p]));

export function CatalogProvider({children}) {
  const [products,setProducts] = useState(isSupabaseConfigured ? null : PRODUCTS);
  const [error,setError] = useState('');
  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    const {data,error} = await supabase.from('store_products').select('*').order('id');
    if (error) { setError(error.message); return; }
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
  return <Catalog.Provider value={{products,refresh}}>{children}</Catalog.Provider>;
}
