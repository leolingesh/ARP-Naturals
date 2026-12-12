import {useState, useEffect} from 'react';
import {supabase} from '../lib/supabase';
import {useAuth} from '../context/useAuth';

export function ForgotPassword() {
  const [notice,setNotice]=useState('');
  const [busy,setBusy]=useState(false);
  async function request(event) {
    event.preventDefault();
    const email=new FormData(event.currentTarget).get('email').trim();
    setBusy(true);
    try {
      const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:location.origin+'/account?reset=1'});
      setNotice(error?'Could not send a reset link. Please retry later.':'If the account exists, check your inbox for the reset link.');
    } catch {setNotice('Unable to send. Please check your connection.');}
    finally {setBusy(false);}
  }
  return <details className="store-panel"><summary>Forgot password?</summary>
    <form onSubmit={request}><label>Account email<input type="email" autoComplete="email" name="email" required/></label>
      <button className="btn btn-primary" disabled={busy}>Send reset link</button><p role="status">{notice}</p>
    </form></details>;
}

export function AdminSecurity({children}) {
  const {user,signOut}=useAuth();
  const [factor,setFactor]=useState(null);
  const [enrollment,setEnrollment]=useState(null);
  const [message,setMessage]=useState('');
  const [ready,setReady]=useState(false);
  const [busy,setBusy]=useState(false);
  useEffect(()=>{
    let active=true;
    supabase.auth.mfa.getAuthenticatorAssuranceLevel().then(({data,error})=>{
      if(!active) return;
      if(error) {setMessage('Cannot verify sign-in. Refresh and retry.');return;}
      if(data.nextLevel==='aal2' && data.currentLevel!=='aal2') {
        supabase.auth.mfa.listFactors().then(({data})=>{
          if(active) {
            if(data?.totp[0]) setFactor(data.totp[0].id);
            else setMessage('Refresh to retry verification.');
          }
        });
      } else setReady(true);
    });
    return ()=>{active=false;};
  },[user.id]);
  async function enroll() {
    setBusy(true);
    const {data,error}=await supabase.auth.mfa.enroll({factorType:'totp',issuer:'ARP Naturals'});
    if(error) setMessage(error.message);
    else {setEnrollment(data.totp.qr_code);setFactor(data.id);setMessage('');}
    setBusy(false);
  }
  async function verify(e) {
    e.preventDefault();
    setBusy(true);
    const code=new FormData(e.currentTarget).get('code');
    const {error}=await supabase.auth.mfa.challengeAndVerify({factorId:factor,code});
    if(error) setMessage('Check the latest six-digit code and try again.');
    else { setReady(true);setFactor(null);setEnrollment(null);setMessage('Two-step verification successful.'); }
    setBusy(false);
  }
  const challenge=<form onSubmit={verify}>
    {enrollment && <><p>Scan this QR in your authenticator and keep access to that app for future logins.</p><img alt="Authenticator setup QR" src={enrollment} width="210"/></>}
    <label>Authenticator code<input name="code" inputMode="numeric" pattern="[0-9]{6}" autoComplete="one-time-code" required/></label>
    <button className="btn btn-primary" disabled={busy}>Verify code</button>
  </form>;
  if(!ready) return <div className="section-container store-account"><div className="store-panel"><h2>Admin verification</h2>
    {factor && challenge}<p role="status">{message}</p><button onClick={signOut}>Sign out</button></div></div>;
  if(children) return children;
  return <details className="store-panel"><summary>Two-step verification</summary>
    {factor ? challenge : user.factors?.some(f=>f.status==='verified') ? <p>Authenticator enabled</p> :
      <button className="store-action" onClick={enroll} disabled={busy}>Set up authenticator</button>}
    <p role="status">{message}</p></details>;
}
