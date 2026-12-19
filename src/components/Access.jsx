import OwnerHelp from './OwnerHelp';
import {useOwnerLanguage} from '../context/useOwnerLanguage';
import {weakPassword} from '../lib/password';
import {useState} from 'react';
import {Link} from 'react-router-dom';
import {Eye,EyeOff,ShieldCheck,Leaf} from 'lucide-react';
import {useAuth} from '../context/useAuth';
import {usePreferences} from '../context/preferences';
import {supabase} from '../lib/supabase';
import '../pages/Account.css';

export default function Access({admin=false,checkout=false}){
  const prefs=usePreferences();
  const owner=useOwnerLanguage();
  const {t}=admin?owner:prefs;
  const {isConfigured}=useAuth();
  const [mode,setMode]=useState('login');
  const [busy,setBusy]=useState(false);
  const [visible,setVisible]=useState(false);
  const [message,setMessage]=useState(() => {
    const url = new URL(location.href);
    const hash = new URLSearchParams(url.hash.slice(1));
    if (!admin && !checkout && (url.searchParams.has('error_code') || hash.has('error_code') || url.searchParams.has('code'))) {
      return t('This link could not be verified. Request a fresh link and open it in the same browser.',
        'இணைப்பைச் சரிபார்க்க முடியவில்லை. புதிய இணைப்பை இதே உலாவியில் திறக்கவும்.');
    }
    return '';
  });
  const [sent,setSent]=useState(false);
  const signup=mode==='signup', reset=mode==='reset';
  function change(next){
    setMode(next);setVisible(false);setMessage('');setSent(false);
  }
  async function submit(e){
    e.preventDefault();
    if(busy || !isConfigured || sent) return;
    const form=e.currentTarget;
    const fields=new FormData(form);
    const email=fields.get('email').trim(),password=fields.get('password');
    if(signup && password!==fields.get('confirm')){
      setMessage(t('Passwords do not match.','கடவுச்சொற்கள் பொருந்தவில்லை.'));return;
    }
    if(signup && weakPassword(password,email)){
      setMessage(t('Choose a longer, less predictable password. Avoid your email name and repeated patterns.',
        'நீளமான கடவுச்சொல்லைத் தேர்ந்தெடுக்கவும். மின்னஞ்சல் பெயரையும் மீண்டும் வரும் சொற்களையும் தவிர்க்கவும்.'));
      return;
    }
    setBusy(true);setMessage('');
    const url=location.origin+'/account';
    try {
      if(reset){
        const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:url});
        if(error) throw error;
      } else {
        const result=signup ? await supabase.auth.signUp({email,password,options:{emailRedirectTo:url+(checkout?'?next=checkout':'')}})
          : await supabase.auth.signInWithPassword({email,password});
        if(result.error) throw result.error;
        if(result.data.session) return;
      }
      setSent(true);form.reset();
      setMessage(reset?t('If an account exists, open the reset email in this same browser.','கணக்கு இருந்தால் இந்த உலாவியில் மின்னஞ்சல் இணைப்பைத் திறக்கவும்.'):
        t('Check your inbox. Open the confirmation link in this browser, then sign in.','இந்த உலாவியில் மின்னஞ்சல் இணைப்பைத் திறந்து உள்நுழையவும்.'));
    } catch(error){
      setMessage(error.status===429?t('Too many requests. Try again later.','சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்.'):
        reset || signup?t('Unable to continue. Check your details or try again later.','விவரங்களைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.'):
        t('Unable to sign in. Check your email, password and email confirmation.','மின்னஞ்சல், கடவுச்சொல் மற்றும் மின்னஞ்சல் உறுதிப்படுத்தலைச் சரிபார்க்கவும்.'));
    } finally {setBusy(false);}
  }
  const title=reset?t('Reset password','கடவுச்சொல்லை மீட்டமைக்கவும்'):signup?t('Create an account','கணக்கு உருவாக்கவும்'):
    admin?t('Admin sign in','கடை உள்நுழைவு'):t('Customer sign in','வாடிக்கையாளர் உள்நுழைவு');
  const guide=reset?t('Enter your shop email. Open the link in this browser.','கடையின் மின்னஞ்சலை உள்ளிடுங்கள். மின்னஞ்சலில் வரும் இணைப்பை இதே உலாவியில் திறக்கவும்.'):
    t('Enter your shop email and password. Tap Sign in. Next, follow the instructions on screen. Never share your password or code.',
    'முதலில் கடையின் மின்னஞ்சலைப் போடுங்கள். அடுத்து கடவுச்சொல்லைப் போடுங்கள். உள்நுழை என்ற பட்டனை அழுத்துங்கள். அடுத்த திரையில் கேளுங்கள் பட்டனை அழுத்துங்கள். கடவுச்சொல்லையும் ரகசிய எண்ணையும் யாரிடமும் சொல்லாதீர்கள்.');
  return <section className="customer-access store-panel" lang={admin?(owner.ta?'ta':'en'):undefined}>
    {admin && <OwnerHelp language={owner} guide={guide}/>}
    <header>
      <div className="access-mark">{admin?<ShieldCheck/>:<Leaf/>} ARP NATURALS</div>
      <h1>{title}</h1>
      <p>{reset?t('Enter the email used for your account.','கணக்கின் மின்னஞ்சலை உள்ளிடவும்.'):
        admin?t('Step 1 of 2 · Enter your shop email and password.','படி 1 / 2 · கடை மின்னஞ்சலையும் கடவுச்சொல்லையும் உள்ளிடுங்கள்.'):
        checkout?t('Your bag is saved. Sign in to continue checkout.','ஆர்டரைத் தொடர உள்நுழையவும்.'):
        t('View orders, download bills and track deliveries.','ஆர்டர்கள், ரசீதுகள் மற்றும் விநியோக விவரங்களைப் பார்க்கவும்.')}</p>
    </header>
    <form onSubmit={submit} aria-busy={busy}>
      {!sent && <>
        <label>{t('Email','மின்னஞ்சல்')}<input type="email" name="email" autoComplete="username" autoCapitalize="none" maxLength={254} required/></label>
        {!reset && <>
          <label htmlFor="access-password">{t('Password','கடவுச்சொல்')}</label>
          <div className="password-entry">
            <input key={mode} id="access-password" name="password" type={visible?'text':'password'} minLength={signup?12:1} autoComplete={signup?'new-password':'current-password'} required/>
            <button type="button" aria-label={visible?t('Hide password','மறை'):t('Show password','காட்டு')} onClick={()=>setVisible(!visible)}>{visible?<EyeOff size={19}/>:<Eye size={19}/>}</button>
          </div>
          {signup && <><small>{t('Use at least 12 characters.','குறைந்தது 12 எழுத்துகள் தேவை.')}</small>
            <label>{t('Confirm password','மீண்டும் கடவுச்சொல்')}<input name="confirm" type="password" minLength={12} autoComplete="new-password" required/></label></>}
        </>}
        <button className="btn btn-primary" disabled={busy||!isConfigured}>{busy?t('Please wait…','காத்திருக்கவும்…'):reset?t('Send reset link','இணைப்பை அனுப்பு'):signup?t('Create account','கணக்கை உருவாக்கு'):t('Sign in','உள்நுழைக')}</button>
      </>}
      <p role="status">{isConfigured?message:'Sign-in is temporarily unavailable.'}</p>
    </form>
    {mode==='login' && <button className="access-help" disabled={busy} onClick={()=>change('reset')}>{t('Forgot password?','கடவுச்சொல்லை மறந்துவிட்டீர்களா?')}</button>}
    {admin && mode==='login'?<Link className="access-switch" to="/account">{t('Customer sign in','வாடிக்கையாளர் உள்நுழைவு')}</Link>:
      <button className="access-switch" disabled={busy} onClick={()=>change(mode==='login'?'signup':'login')}>{mode==='login'?t('New customer? Create an account','புதியவரா? கணக்கு உருவாக்கவும்'):t('Back to sign in','உள்நுழையத் திரும்புக')}</button>}
  </section>;
}
