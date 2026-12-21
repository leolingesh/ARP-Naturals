import {useEffect,useState} from 'react';
import {supabase} from './supabase';

export const stages={
 new:['Order placed · Awaiting shop confirmation','ஆர்டர் செய்யப்பட்டது · கடை உறுதி செய்ய வேண்டும்'],
 confirmed:['Order confirmed · Payment pending','ஆர்டர் உறுதியானது · பணம் செலுத்த வேண்டும்'],
 paid:['Payment received','பணம் பெறப்பட்டது'],
 shipped:['Shipped','அனுப்பப்பட்டது'],
 delivered:['Delivered','வழங்கப்பட்டது'],
 cancelled:['Cancelled','ரத்து செய்யப்பட்டது'],
 refunded:['Refunded','பணம் திருப்பி அளிக்கப்பட்டது']
};

export async function request(name,args){
 const {data,error}=await supabase.rpc(name,args).abortSignal(AbortSignal.timeout(15000));
 if(error||!data)throw new Error(error?.message||'offline');
 return data;
}

export function useProgress(rows){
 const [progress,setProgress]=useState({});
 const [failed,setFailed]=useState(false);
 useEffect(()=>{
  const keys=(rows||[]).filter(r=>r.placed && r.token).map(r=>({ref:r.orderRef,token:r.token}));
  if(!keys.length)return;
  let active=true,loading=false;
  async function refresh(){
   if(loading||document.hidden)return;
   loading=true;
   try{
    const next={};
    for(let i=0;i<keys.length && active;i+=100)
     Object.assign(next,await request('guest_progress',{p_keys:keys.slice(i,i+100)}));
    if(active){setProgress(next);setFailed(keys.some(k=>!next[k.ref]));}
   }catch{if(active)setFailed(true);}
   finally{loading=false;}
  }
  refresh();
  const timer=setInterval(refresh,20000);
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('online',refresh);
  return ()=>{active=false;clearInterval(timer);document.removeEventListener('visibilitychange',refresh);window.removeEventListener('online',refresh);};
 },[rows]);
 return {progress,failed};
}

export function retryText(t,error){
 if(error==='check catalog')return t('Products or prices changed. Make a new bill and contact the shop.','விலை அல்லது பொருட்கள் மாறியுள்ளன. புதிய பில் தயாரித்துக் கடையைத் தொடர்புகொள்ளுங்கள்.');
 if(error==='reference conflict')return t('Bill number already used. Check with the shop before ordering again.','இந்த பில் எண் ஏற்கனவே உள்ளது. கடையைத் தொடர்புகொள்ளுங்கள்.');
 return t('Could not verify order. Retry this same bill in My Orders.','ஆர்டரைச் சரிபார்க்க முடியவில்லை. என் ஆர்டர்களில் இதே பில்லை மீண்டும் முயலுங்கள்.');
}
