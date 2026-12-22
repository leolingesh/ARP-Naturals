import {AuthContext} from './useAuth';
import {useState,useEffect,useCallback} from 'react';
import {supabase,isSupabaseConfigured} from '../lib/supabase';

function forgetDrafts(){
  try {
    for(const key of Object.keys(sessionStorage)){
      if(key.startsWith('arp_checkout_v2_')) sessionStorage.removeItem(key);
    }
  } catch { /* Browser storage blocked. */ }
}

export function AuthProvider({children}){
  const [session,setSession]=useState(null);
  const [loading,setLoading]=useState(isSupabaseConfigured);
  const [recovery,setRecovery]=useState(false);
  const [keep,setKeep]=useState(()=>{try{return localStorage.getItem('arp_trusted_admin')==='yes';}catch{return false;}});
  const remember=useCallback(value=>{
    try{
      if(value)localStorage.setItem('arp_trusted_admin','yes');
      else localStorage.removeItem('arp_trusted_admin');
      setKeep(value);
    }catch{setKeep(false);}
  },[]);
  useEffect(()=>{
    function syncTrust(e){if(e.key==='arp_trusted_admin')setKeep(e.newValue==='yes');}
    window.addEventListener('storage',syncTrust);
    return ()=>window.removeEventListener('storage',syncTrust);
  },[]);
  const [notice,setNotice]=useState('');
  useEffect(()=>{
    forgetDrafts();
    if(!isSupabaseConfigured) return;
    const {data}=supabase.auth.onAuthStateChange((event,current)=>{
      if((event==='SIGNED_IN'||event==='PASSWORD_RECOVERY') && current?.user?.app_metadata?.store_role==='admin' && Date.now()-Date.parse(current.user.last_sign_in_at)<30000){
        try {localStorage.setItem('arp_admin_activity_'+current.user.id,String(Date.now()));} catch { /* Storage unavailable. */ }
      }
      if(event==='PASSWORD_RECOVERY'){
        remember(false);setRecovery(true);
        if(location.pathname!=='/account'){
          history.replaceState(null,'','/account');
          window.dispatchEvent(new PopStateEvent('popstate'));
        }
      }
      if(!current){
        setRecovery(false);
        if(event==='SIGNED_OUT'){forgetDrafts();remember(false);}
      }
      setSession(current);
      setLoading(false);
      if(!current) setNotice('');
    });
    const timer=setTimeout(()=>setLoading(false),12000);
    return ()=>{clearTimeout(timer);data.subscription.unsubscribe();};
  },[remember]);
  const signOut=useCallback(async()=>{
    remember(false);
    forgetDrafts();
    try {
      const {error}=await supabase.auth.signOut({scope:'local'});
      if(error) throw error;
      setSession(null);
      setRecovery(false);
    } catch {
      setSession(null);
      setNotice('Sign out failed. Reconnect and try again before leaving this device.');
    }
  },[remember]);
  // Retire any legacy customer session without touching the owner session.
  useEffect(()=>{
    if(session?.user && session.user.app_metadata?.store_role!=='admin'){
      const timer=setTimeout(()=>void signOut(),0);
      return ()=>clearTimeout(timer);
    }
  },[session,signOut]);
  const adminId=session?.user?.app_metadata?.store_role==='admin'?session.user.id:null;
  useEffect(()=>{
    if(!adminId || keep) return;
    const limit=15*60*1000;
    const key='arp_admin_activity_'+adminId;
    let last=Date.now();
    try {
      const saved=Number(localStorage.getItem(key));
      if(saved>0 && saved<=last) last=saved;
      else localStorage.setItem(key,String(last));
    } catch { /* Keep an in-memory deadline. */ }
    let timer;
    function tick(){
      clearTimeout(timer);
      const remaining=limit-(Date.now()-last);
      if(remaining<=0){
        try {localStorage.removeItem(key);} catch { /* Storage unavailable. */ }
        void signOut();
      } else timer=setTimeout(tick,remaining);
    }
    function activity(event){
      if(!event.isTrusted) return;
      if(Date.now()-last>=limit){tick();return;}
      if(Date.now()-last<1000) return;
      last=Date.now();
      try {localStorage.setItem(key,String(last));} catch { /* Storage unavailable. */ }
      tick();
    }
    function sync(event){
      if(event.key===key && Number(event.newValue)>last && Number(event.newValue)<=Date.now()){
        last=Number(event.newValue);tick();
      }
    }
    tick();
    const events=['pointerdown','keydown','wheel','touchstart'];
    for(const event of events) window.addEventListener(event,activity,{passive:true});
    window.addEventListener('storage',sync);
    document.addEventListener('visibilitychange',tick);
    return ()=>{
      clearTimeout(timer);
      for(const event of events) window.removeEventListener(event,activity);
      window.removeEventListener('storage',sync);
      document.removeEventListener('visibilitychange',tick);
    };
  },[adminId,signOut,keep]);
  if(notice) return <section className="store-panel"><p role="alert">{notice}</p><button className="store-action" onClick={signOut}>Retry sign out</button></section>;
  return <AuthContext.Provider value={{keep,remember,session,user:session?.user??null,loading,recovery,signOut,isConfigured:isSupabaseConfigured}}>
    {children}
  </AuthContext.Provider>;
}
