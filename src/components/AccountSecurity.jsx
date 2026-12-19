import {useCallback,useState,useEffect} from 'react';
import {supabase} from '../lib/supabase';
import {useAuth} from '../context/useAuth';
import '../pages/Account.css';

export function AdminSecurity({children}){
  const {user}=useAuth();
  return <Verification key={user.id}>{children}</Verification>;
}

function Verification({children}){
  const {session,signOut}=useAuth();
  const [phase,setPhase]=useState('checking');
  const [factor,setFactor]=useState('');
  const [qr,setQr]=useState('');
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  const [retry,setRetry]=useState(0);
  const [approved,setApproved]=useState(null);
  const check=useCallback(async(active)=>{
    try {
      const {data,error}=await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if(!active()) return;
      if(error || !data) throw error;
      if(data.currentLevel==='aal2'){
        const result=await supabase.rpc('store_admin_verified');
        if(!active()) return;
        if(result.error || result.data!==true) throw new Error();
        setApproved(session.access_token);
        setPhase('verified');
      } else {
        const result=await supabase.auth.mfa.listFactors();
        if(!active()) return;
        if(result.error) throw result.error;
        const totp=result.data.totp[0];
        if(!totp && data.nextLevel==='aal2') throw new Error();
        setFactor(totp?.id||'');
        setPhase(totp?'challenge':'setup');
      }
    } catch {
      if(active()) setPhase('error');
    }
  },[session.access_token]);
  useEffect(()=>{
    let active=true;
    void Promise.resolve().then(()=>active && check(()=>active));
    return ()=>{active=false;};
  },[check,retry]);
  async function enroll(){
    if(busy) return;
    setBusy(true);setMessage('');
    try {
      const {data,error}=await supabase.auth.mfa.enroll({factorType:'totp',issuer:'ARP Naturals',friendlyName:'Store '+Date.now()});
      if(error) throw error;
      setQr(data.totp.qr_code);setFactor(data.id);setPhase('challenge');
    } catch {setMessage('Setup unavailable. Check your connection and authenticator settings.');}
    finally {setBusy(false);}
  }
  async function verify(e){
    e.preventDefault();
    if(busy) return;
    const code=e.currentTarget.elements.code.value;
    e.currentTarget.reset();
    setBusy(true);setMessage('');
    try {
      const {error}=await supabase.auth.mfa.challengeAndVerify({factorId:factor,code});
      if(error) throw error;
      setQr('');setFactor('');setRetry(n=>n+1);
    } catch {setMessage('Verification failed. Check the latest six-digit code and try again.');}
    finally {setBusy(false);}
  }
  if(phase==='verified' && approved===session.access_token) return children;
  return <section className="customer-access store-panel">
    <header><h1>Admin verification</h1></header>
    {phase==='setup' && <>
      <p>Set up an authenticator on the store owner’s device. You’ll need it for future sign-ins.</p>
      <button className="btn btn-primary" onClick={enroll} disabled={busy}>Set up authenticator</button>
    </>}
    {phase==='challenge' && <form onSubmit={verify}>
      {qr && <><p>Scan once in your authenticator app. Keep this QR private.</p><img className="setup-qr" alt="Authenticator setup QR" src={qr} width="220"/></>}
      <label>Six-digit authenticator code<input name="code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" required/></label>
      <button className="btn btn-primary" disabled={busy}>Verify code</button>
    </form>}
    {phase==='error' && <><p role="alert">Could not confirm administrator access.</p><button className="access-help" onClick={()=>{setPhase('checking');setRetry(n=>n+1);}}>Try again</button></>}
    <p role="status">{phase==='checking'||phase==='verified'?'Checking access…':message}</p>
    <p>Admin sessions sign out after 15 minutes of inactivity in this browser.</p>
    <button className="access-switch" onClick={signOut}>Sign out</button>
  </section>;
}
