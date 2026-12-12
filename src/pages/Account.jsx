import {usePreferences} from '../context/preferences';
import {ForgotPassword,AdminSecurity} from '../components/AccountSecurity';
import {useState} from 'react';
import {Link, Navigate, useSearchParams} from 'react-router-dom';
import {useAuth} from '../context/useAuth';
import {supabase} from '../lib/supabase';
import {Eye, EyeOff, Leaf, ChevronDown, KeyRound, LogOut, Store} from 'lucide-react';
import './Account.css';
import OrderList from '../components/OrderList';

function SetStorePassword({admin,reset}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function save(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    if (fields.get('password') !== fields.get('confirm')) {
      setMessage('Enter the same password in both fields.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      const { error } = await supabase.auth.updateUser({ password: fields.get('password') });
      if (error) throw error;
      form.reset();
      setMessage('Password saved. You can use it for your next sign-in.');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }
  return <details className="store-panel account-security" open={reset || undefined}>
    <summary><KeyRound size={19}/> {admin?'Set admin password':'Change password'} <ChevronDown className="account-chevron" size={18}/></summary>
    <form onSubmit={save}>
      <label>New password<input type="password" name="password" autoComplete="new-password" minLength={8} required /></label>
      <label>Confirm new password<input type="password" name="confirm" autoComplete="new-password" minLength={8} required /></label>
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save password'}</button>
      <p role="status">{message}</p>
    </form>
  </details>;
}

export default function Account() {
  const {t}=usePreferences();
  const {user,loading,isConfigured,signOut}=useAuth();
  const [params]=useSearchParams();
  const [visible,setVisible]=useState(false);
  const [register,setRegister]=useState(false);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  if(loading) return <p className="route-loading">Loading account…</p>;
  if(user && params.get('next')==='checkout') return <Navigate to="/checkout" replace />;
  async function submit(e) {
    e.preventDefault();
    const fields=new FormData(e.currentTarget);
    setBusy(true); setMessage('');
    try {
      const credentials={email:fields.get('email').trim(),password:fields.get('password')};
      const result=register ? await supabase.auth.signUp(credentials) : await supabase.auth.signInWithPassword(credentials);
      if(result.error) throw result.error;
      if(register && !result.data.session) setMessage('Check your email to confirm your account, then sign in.');
    } catch(err) { setMessage(err.message); }
    finally { setBusy(false); }
  }
  if (user) {
    const isAdmin = user.app_metadata?.store_role === 'admin';
    return <div className="section-container account-home">
      <header className="account-banner">
        <div><h1>{t('My account','என் கணக்கு')}</h1><p>{user.email}</p></div>
        <div className="account-actions">
          {isAdmin && <Link to="/admin"><Store size={17}/> {t('Manage store','கடை நிர்வாகம்')}</Link>}
          <button onClick={signOut}><LogOut size={16}/> {t('Sign out','வெளியேறு')}</button>
        </div>
      </header>
      {user.user_metadata?.deliveryAddress && <details className="store-panel"><summary>{t('Saved address','சேமித்த முகவரி')}</summary>
        <p>{String(user.user_metadata.deliveryAddress.address)} · {String(user.user_metadata.deliveryAddress.pincode)}</p>
        <button className="store-action" onClick={async()=>{
          const {error}=await supabase.auth.updateUser({data:{deliveryAddress:null}});
          if(error) setMessage(error.message);
        }}>Remove saved address</button><p role="status">{message}</p>
      </details>}
      <SetStorePassword key={user.id} admin={isAdmin} reset={params.get('reset')==='1'}/>
      {isAdmin && <AdminSecurity/>}
      <OrderList key={user.id} userId={user.id}/>
    </div>;
  }
  return <section className="customer-access store-panel">
    <header>
      <Leaf size={26} aria-hidden="true"/>
      <h1>{register?t('Create an account','கணக்கு உருவாக்கவும்'):t('Customer sign in','வாடிக்கையாளர் உள்நுழைவு')}</h1>
      <p>{params.get('next')==='checkout' ? t('Continue to checkout','ஆர்டரைத் தொடரவும்') :
        t('Track your orders, payments and deliveries.','ஆர்டர், கட்டணம் மற்றும் டெலிவரி விவரங்களைப் பார்க்கவும்.')}</p>
    </header>
    <form onSubmit={submit}>
      <label>{t('Email','மின்னஞ்சல்')}<input name="email" type="email" autoComplete="email" required /></label>
      <label htmlFor="customer-password">{t('Password','கடவுச்சொல்')}</label>
      <div className="password-entry">
        <input id="customer-password" key={String(register)} name="password" type={visible?'text':'password'} minLength={register?8:1} autoComplete={register?'new-password':'current-password'} required />
        <button type="button" aria-label={visible?t('Hide password','கடவுச்சொல்லை மறை'):t('Show password','கடவுச்சொல்லைக் காட்டு')} onClick={()=>setVisible(!visible)}>
          {visible?<EyeOff size={19}/>:<Eye size={19}/>}
        </button>
      </div>
      {register && <small>{t('Use at least 8 characters.','குறைந்தது 8 எழுத்துகள் தேவை.')}</small>}
      <button className="btn btn-primary" disabled={busy || !isConfigured}>{busy?t('Please wait…','காத்திருக்கவும்…'):register?t('Create account','கணக்கை உருவாக்கு'):t('Sign in','உள்நுழைக')}</button>
      <p role="status">{isConfigured?message:'Customer sign-in is waiting for store setup.'}</p>
    </form>
    {!register && isConfigured && <ForgotPassword/>}
    <button className="access-switch" type="button" disabled={busy} onClick={()=>{setRegister(!register);setVisible(false);setMessage('');}}>
      {register?t('Already registered? Sign in','ஏற்கனவே கணக்கு உள்ளதா? உள்நுழைக'):t('New customer? Create an account','புதியவரா? கணக்கு உருவாக்கவும்')}
    </button>
  </section>;
}
