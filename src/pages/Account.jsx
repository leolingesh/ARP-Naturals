import {useState} from 'react';
import {Link, Navigate, useSearchParams} from 'react-router-dom';
import {useAuth} from '../context/useAuth';
import {supabase} from '../lib/supabase';
import {ChevronDown, KeyRound, LogOut, Store} from 'lucide-react';
import './Account.css';
import OrderList from '../components/OrderList';

function SetStorePassword() {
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
      setMessage('Password saved. You can use it for your next admin sign-in.');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }
  return <details className="store-panel account-security">
    <summary><KeyRound size={19}/> Set admin password <ChevronDown className="account-chevron" size={18}/></summary>
    <form onSubmit={save}>
      <label>New password<input type="password" name="password" autoComplete="new-password" minLength={8} required /></label>
      <label>Confirm new password<input type="password" name="confirm" autoComplete="new-password" minLength={8} required /></label>
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save password'}</button>
      <p role="status">{message}</p>
    </form>
  </details>;
}

export default function Account() {
  const {user,loading,isConfigured,signOut}=useAuth();
  const [params]=useSearchParams();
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
        <div><h1>My account</h1><p>{user.email}</p></div>
        <div className="account-actions">
          {isAdmin && <Link to="/admin"><Store size={17}/> Manage store</Link>}
          <button onClick={signOut}><LogOut size={16}/> Sign out</button>
        </div>
      </header>
      {isAdmin && <SetStorePassword key={user.id} />}
      <OrderList key={user.id} userId={user.id}/>
    </div>;
  }
  return <div className="section-container store-account"><h1>{register?'Create an account':'Customer sign in'}</h1>
    <form className="store-panel" onSubmit={submit}>
      <label>Email<input name="email" type="email" autoComplete="email" required /></label>
      <label>Password<input name="password" type="password" minLength={register?8:1} autoComplete={register?'new-password':'current-password'} required /></label>
      <button className="btn btn-primary" disabled={busy || !isConfigured}>{register?'Create account':'Sign in'}</button>
      <button type="button" onClick={()=>{setRegister(!register);setMessage('');}}>{register?'Already registered? Sign in':'New customer? Create an account'}</button>
      <p role="status">{isConfigured?message:'Customer sign-in is waiting for store setup.'}</p>
    </form></div>;
}
