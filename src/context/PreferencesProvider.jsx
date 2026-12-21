import {useState,useEffect} from 'react';
import {Preferences} from './preferences';

function read(key,fallback) {
  try {
    const value=JSON.parse(localStorage.getItem(key));
    if (Array.isArray(fallback)) return Array.isArray(value) ? value.filter(id=>typeof id==='string') : fallback;
    return typeof value==='boolean' ? value : fallback;
  } catch {return fallback;}
}

const emptyWishlist=[];
// Write only the preference the visitor changed. A stale tab must never
// replace another tab's saved products when changing language or theme.
function usePreference(key,fallback) {
  const [value,setValue]=useState(()=>read(key,fallback));
  useEffect(()=>{
    function refresh(event) {
      if (event.type==='pageshow' || event.key===key || event.key===null) setValue(read(key,fallback));
    }
    window.addEventListener('storage',refresh);
    window.addEventListener('pageshow',refresh);
    return ()=>{
      window.removeEventListener('storage',refresh);
      window.removeEventListener('pageshow',refresh);
    };
  },[key,fallback]);
  function save(next){
    setValue(next);
    try { localStorage.setItem(key,JSON.stringify(next)); }
    catch { /* Preferences still work for this visit. */ }
  }
  return [value,save];
}

export default function PreferencesProvider({children}) {
  const [dark,setDark]=usePreference('arp-dark',false);
  const [tamil,setTamil]=usePreference('arp-tamil',false);
  const [wishlist,setWishlist]=usePreference('arp-wishlist',emptyWishlist);
  useEffect(()=>{
    document.documentElement.lang=tamil?'ta':'en';
    document.documentElement.classList.toggle('night',dark);
  },[dark,tamil]);
  function toggle(id) {
    setWishlist(wishlist.includes(id)?wishlist.filter(value=>value!==id):[...wishlist,id]);
  }
  return <Preferences.Provider value={{dark,setDark,tamil,setTamil,t:(en,ta)=>tamil?ta:en,wishlist,toggle}}>{children}</Preferences.Provider>;
}
