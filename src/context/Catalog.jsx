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

export function CatalogProvider({children}) {
  const [products,setProducts] = useState(isSupabaseConfigured ? null : catalog);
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
      // Resolve legacy seed values without replacing an admin's custom photo.
      const legacy = row.image === DEFAULT_FALLBACK_IMAGE ||
        (row.id === 'soap-8' && row.image === '/images/products/charcoal-soap-real.jpg');
      const image = legacy && base ? base.image : row.image;
      const description = row.id === 'soap-1'
        ? correctABC(row.description)
        : row.description;
      return {ingredients:[], benefits:[], ...base, ...row, image, description,
        storedValues:{image:row.image, description:row.description},
        images:base && base.image === image ? base.images : [image].filter(Boolean)};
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
