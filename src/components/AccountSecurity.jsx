import OwnerHelp from './OwnerHelp';
import {useOwnerLanguage} from '../context/useOwnerLanguage';
import {useCallback,useState,useEffect} from 'react';
import {supabase} from '../lib/supabase';
import {useAuth} from '../context/useAuth';
import '../pages/Account.css';

export function AdminSecurity({children}){
  const {user}=useAuth();
  return <Verification key={user.id}>{children}</Verification>;
}

function Verification({children}){
  const owner=useOwnerLanguage();
  const {t}=owner;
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
    } catch {setMessage(t('Setup failed. Check the connection and try again.','இணைப்பைச் சரிபார்த்து மீண்டும் முயலுங்கள்.'));}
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
    } catch {setMessage(t('Check the newest six digits and try again.','புதிய ஆறு இலக்க எண்ணைப் பார்த்து மீண்டும் முயலுங்கள்.'));}
    finally {setBusy(false);}
  }
  if(phase==='verified' && approved===session.access_token) return children;
  const setup=t('First time only. Open this page on your computer. On your own phone install Google Authenticator, then tap Set up authenticator here.',
    'முதல் முறை மட்டும் இந்தப் பக்கத்தைக் கணினியில் திறக்கவும். உங்கள் சொந்த போனில் கூகுள் ஆதென்டிகேட்டர் செயலியை நிறுவுங்கள். பிறகு இங்கே தொடங்கு பட்டனை அழுத்துங்கள்.');
  const scan=t('Open Google Authenticator on your phone. Tap plus, then Scan a QR code. Point your phone at the square below.',
    'போனில் Google Authenticator திறந்து பிளஸ் குறியை அழுத்துங்கள். Scan a QR code என்பதைத் தேர்வு செய்து கீழே உள்ள சதுரத்தை ஸ்கேன் செய்யுங்கள்.');
  const daily=t('Open Google Authenticator on your phone. Find ARP Naturals.',
    'போனில் Google Authenticator செயலியைத் திறந்து ARP Naturals பெயரைப் பாருங்கள்.');
  const enter=t('Enter the six digits shown there. Tap Verify code. Never share the number.',
    'அங்கே தெரியும் ஆறு இலக்க எண்ணை இங்கே போடுங்கள். சரிபார் பட்டனை அழுத்துங்கள். இந்த எண்ணை யாரிடமும் சொல்லாதீர்கள்.');
  const denied=t('Could not confirm administrator access.','கடை அனுமதியைச் சரிபார்க்க முடியவில்லை.');
  return <section className="customer-access store-panel" lang={owner.ta?'ta':'en'}>
    {phase==='setup' || phase==='challenge' || phase==='error' ?
      <OwnerHelp language={owner} guide={phase==='setup'?setup:phase==='error'?denied:(qr?scan:daily)+' '+enter}/>:null}
    <header><h1>{phase==='setup'?t('Connect your phone','போனை இணைக்கவும்'):t('Admin verification','கடை பாதுகாப்பு')}</h1></header>
    {phase==='setup' && <>
      <p>{setup}</p>
      <div className="owner-stores">
        <a href="https://play.google.com/store/apps/details?id=com.google.android.apps.authenticator2" target="_blank" rel="noopener noreferrer">Android · Play Store ↗</a>
        <a href="https://apps.apple.com/app/google-authenticator/id388497605" target="_blank" rel="noopener noreferrer">iPhone · App Store ↗</a>
      </div>
      <button className="btn btn-primary" onClick={enroll} disabled={busy}>{t('Set up authenticator','தொடங்கு')}</button>
    </>}
    {phase==='challenge' && <form onSubmit={verify}>
      <p><strong>{t('Step 2 of 2','படி 2 / 2')}</strong> · {qr?scan:daily}</p>
      {qr && <><img className="setup-qr" alt={t('Private setup QR','தனிப்பட்ட QR குறியீடு')} src={qr} width="240" draggable="false"/>
        <p>{t('Do not photograph or share this QR.','இந்த QR குறியீட்டைப் படம் எடுக்கவோ பகிரவோ வேண்டாம்.')}</p></>}
      <label>{t('Six-digit authenticator code','ஆறு இலக்க எண்')}
        <input className="owner-code" name="code" type="password" inputMode="numeric" pattern="[0-9]{6}" minLength={6} maxLength={6} autoComplete="one-time-code" required/>
      </label>
      <small>{enter}</small>
      <button className="btn btn-primary" disabled={busy}>{t('Verify code','சரிபார்')}</button>
    </form>}
    {phase==='error' && <><p role="alert">{denied}</p><button className="access-help" onClick={()=>{setPhase('checking');setRetry(n=>n+1);}}>{t('Try again','மீண்டும் முயலுங்கள்')}</button></>}
    <p role="status">{phase==='checking'||phase==='verified'?t('Checking access…','சரிபார்க்கிறோம்…'):message}</p>
    <p className="owner-time">{t('After 15 minutes without activity, this browser signs you out.','15 நிமிடம் பயன்படுத்தாவிட்டால் தானாக வெளியேறும்.')}</p>
    <button className="access-switch" onClick={signOut}>{t('Sign out','வெளியேறு')}</button>
  </section>;
}
