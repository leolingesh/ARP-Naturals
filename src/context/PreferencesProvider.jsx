import {useState,useEffect} from 'react';
import {Preferences} from './preferences';

function read(key,fallback) {
  try {return JSON.parse(localStorage.getItem(key)) ?? fallback;}
  catch {return fallback;}
}
export default function PreferencesProvider({children}) {
  const [dark,setDark]=useState(()=>read('arp-dark',false));
  const [tamil,setTamil]=useState(()=>read('arp-tamil',false));
  const [wishlist,setWishlist]=useState(()=>{
    const saved=read('arp-wishlist',[]);
    return Array.isArray(saved)?saved:[];
  });
  useEffect(()=>{
    document.documentElement.lang=tamil?'ta':'en';
    document.documentElement.classList.toggle('night',dark);
    try {
      localStorage.setItem('arp-dark',JSON.stringify(dark));
      localStorage.setItem('arp-tamil',JSON.stringify(tamil));
      localStorage.setItem('arp-wishlist',JSON.stringify(wishlist));
    } catch { /* Preferences still work for this visit. */ }
  },[dark,tamil,wishlist]);
  function toggle(id) {
    setWishlist(ids=>ids.includes(id)?ids.filter(value=>value!==id):[...ids,id]);
  }
  return <Preferences.Provider value={{dark,setDark,tamil,setTamil,wishlist,toggle,t:(en,ta)=>tamil?ta:en}}>{children}</Preferences.Provider>;
}
