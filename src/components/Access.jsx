import OwnerHelp from './OwnerHelp';
import {useOwnerLanguage} from '../context/useOwnerLanguage';
import {useState} from 'react';
import {Eye,EyeOff,ShieldCheck} from 'lucide-react';
import {useAuth} from '../context/useAuth';
import {supabase} from '../lib/supabase';
import '../pages/Account.css';

export default function Access(){
  const owner=useOwnerLanguage();
  const {t}=owner;
  const {isConfigured,remember}=useAuth();
  const [mode,setMode]=useState('login');
  const [busy,setBusy]=useState(false);
  const [visible,setVisible]=useState(false);
  const [message,setMessage]=useState('');
  const [sent,setSent]=useState(false);
  const reset=mode==='reset';
  function change(next){
    setMode(next);setVisible(false);setMessage('');setSent(false);
  }
  async function submit(e){
    e.preventDefault();
    if(busy || !isConfigured || sent) return;
    const form=e.currentTarget;
    const fields=new FormData(form);
    const email=fields.get('email').trim(),password=fields.get('password');
    setBusy(true);setMessage('');
    const url=location.origin+'/account';
    try {
      if(reset){
        const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:url});
        if(error) throw error;
      } else {
        const result=await supabase.auth.signInWithPassword({email,password});
        if(result.error) throw result.error;
        if(result.data.session){
          if(result.data.user?.app_metadata?.store_role==='admin')remember(fields.has('trusted'));
          return;
        }
      }
      setSent(true);form.reset();
      setMessage(t('If an account exists, open the reset email in this same browser.','கணக்கு இருந்தால் இதே உலாவியில் இணைப்பைத் திறக்கவும்.'));
    } catch(error){
      setMessage(error.status===429?t('Too many requests. Try again later.','சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்.'):
        reset?t('Unable to continue. Check your details or try again later.','விவரங்களைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.'):
        t('Unable to sign in. Check your email, password and email confirmation.','மின்னஞ்சல், கடவுச்சொல் மற்றும் மின்னஞ்சல் உறுதிப்படுத்தலைச் சரிபார்க்கவும்.'));
    } finally {setBusy(false);}
  }
  const title=reset?t('Reset password','கடவுச்சொல்லை மீட்டமைக்கவும்'):t('Admin sign in','கடை உள்நுழைவு');
  return <section className="customer-access store-panel" lang={owner.ta?'ta':'en'}>
    <OwnerHelp language={owner}/>
    <header>
      <div className="access-mark"><ShieldCheck/> ARP NATURALS</div>
      <h1>{title}</h1>
      <p>{reset?t('Enter the email used for your account.','கணக்கின் மின்னஞ்சலை உள்ளிடவும்.'):
        t('Step 1 of 2 · Enter your shop email and password.','படி 1 / 2 · கடை மின்னஞ்சலையும் கடவுச்சொல்லையும் உள்ளிடுங்கள்.')}</p>
    </header>
    <form onSubmit={submit} aria-busy={busy}>
      {!sent && <>
        <label>{t('Email','மின்னஞ்சல்')}<input type="email" name="email" autoComplete="username" autoCapitalize="none" maxLength={254} required/></label>
        {!reset && <>
          <label htmlFor="access-password">{t('Password','கடவுச்சொல்')}</label>
          <div className="password-entry">
            <input key={mode} id="access-password" name="password" type={visible?'text':'password'} autoComplete="current-password" required/>
            <button type="button" aria-label={visible?t('Hide password','மறை'):t('Show password','காட்டு')} onClick={()=>setVisible(!visible)}>{visible?<EyeOff size={19}/>:<Eye size={19}/>}</button>
          </div>
          <label className="trust-choice"><input type="checkbox" name="trusted" style={{width:20,height:20,minHeight:20,marginRight:8,verticalAlign:'middle'}}/>{t('Keep me signed in on this private device','என் சொந்தச் சாதனத்தில் உள்நுழைந்தே இருக்கவும்')}</label>
        </>}
        <button className="btn btn-primary" disabled={busy||!isConfigured}>{busy?t('Please wait…','காத்திருக்கவும்…'):reset?t('Send reset link','இணைப்பை அனுப்பு'):t('Sign in','உள்நுழைக')}</button>
      </>}
      <p role="status">{isConfigured?message:'Sign-in is temporarily unavailable.'}</p>
    </form>
    {mode==='login' && <button className="access-help" disabled={busy} onClick={()=>change('reset')}>{t('Forgot password?','கடவுச்சொல்லை மறந்துவிட்டீர்களா?')}</button>}
    {reset && <button className="access-switch" disabled={busy} onClick={()=>change('login')}>{t('Back to sign in','உள்நுழையத் திரும்புக')}</button>}
  </section>;
}
