import {useState} from 'react';
export function useOwnerLanguage(){
  const [ta,setTa]=useState(()=>{
    try{return localStorage.getItem('arp-owner-lang')!=='en';}catch{return true;}
  });
  function change(){
    try{localStorage.setItem('arp-owner-lang',ta?'en':'ta');}catch{/* This view only */}
    setTa(!ta);
  }
  return {ta,change,t:(en,tamil)=>ta?tamil:en};
}
