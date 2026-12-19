import {weakPassword} from '../lib/password';
import {usePreferences} from '../context/preferences';
import {AdminSecurity} from '../components/AccountSecurity';
import {useState} from 'react';
import {Link, Navigate, useSearchParams} from 'react-router-dom';
import {useAuth} from '../context/useAuth';
import {supabase} from '../lib/supabase';
import {ChevronDown, KeyRound, LogOut, Store} from 'lucide-react';
import Access from '../components/Access';
import OrderList from '../components/OrderList';

function SetStorePassword({reset}) {
  const {signOut,user}=useAuth();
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
    if (weakPassword(fields.get('password'),user?.email) || (!reset && fields.get('password') === fields.get('current'))) {
      setMessage('Choose a different, less predictable password. Avoid your email name and repeated patterns.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      const { error } = await supabase.auth.updateUser({ ...(reset?{}:{current_password:fields.get('current')}), password: fields.get('password') });
      if (error) throw error;
      form.reset();
      setMessage('Password saved. Sign in again.');
      await signOut();
    } catch {
      setMessage('Password update failed. Check the current password or request a new reset link.');
    } finally {
      setBusy(false);
    }
  }
  return <details className="store-panel account-security" open={reset || undefined}>
    <summary><KeyRound size={19}/> {reset?'Reset your password':'Change password'} <ChevronDown className="account-chevron" size={18}/></summary>
    <form onSubmit={save}>
      {!reset && <label>Current password<input type="password" name="current" autoComplete="current-password" required/></label>}
      <label>New password (12 or more characters)<input type="password" name="password" autoComplete="new-password" minLength={12} required /></label>
      <label>Confirm new password<input type="password" name="confirm" autoComplete="new-password" minLength={12} required /></label>
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save password'}</button>
      <p role="status">{message}</p>
    </form>
  </details>;
}

export default function Account() {
  const {t}=usePreferences();
  const {user,loading,signOut,recovery}=useAuth();
  const [params]=useSearchParams();
  const [message,setMessage]=useState('');
  if(loading) return <p className="route-loading">Loading account…</p>;
  const checkout=params.get('next')==='checkout';
  if (user) {
    const isAdmin=user.app_metadata?.store_role==='admin';
    const content=recovery ? <div className="section-container account-home">
      <SetStorePassword reset/><button className="store-action" onClick={signOut}>Cancel and sign out</button>
    </div> : checkout ? <Navigate to="/checkout" replace/> :
    <div className="section-container account-home">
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
      <SetStorePassword key={user.id}/>
      <OrderList key={user.id} userId={user.id}/>
    </div>;
    return isAdmin?<AdminSecurity>{content}</AdminSecurity>:content;
  }
  return <Access checkout={checkout}/>;
}
