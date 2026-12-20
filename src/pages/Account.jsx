import {weakPassword} from '../lib/password';
import {usePreferences} from '../context/preferences';
import {AdminSecurity} from '../components/AccountSecurity';
import {useState} from 'react';
import {Navigate} from 'react-router-dom';
import {useAuth} from '../context/useAuth';
import {supabase} from '../lib/supabase';
import {ChevronDown, KeyRound} from 'lucide-react';
import './Account.css';


function SetStorePassword({reset}) {
  const {t}=usePreferences();
  const {signOut,user}=useAuth();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function save(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    if (fields.get('password') !== fields.get('confirm')) {
      setMessage(t('Enter the same password in both fields.','இரு இடங்களிலும் ஒரே கடவுச்சொல்லை உள்ளிடுங்கள்.'));
      return;
    }
    if (weakPassword(fields.get('password'),user?.email) || (!reset && fields.get('password') === fields.get('current'))) {
      setMessage(t('Choose a different, less predictable password. Avoid your email name and repeated patterns.','எளிதில் ஊகிக்க முடியாத வேறு கடவுச்சொல்லைப் பயன்படுத்துங்கள்.'));
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      const { error } = await supabase.auth.updateUser({ ...(reset?{}:{current_password:fields.get('current')}), password: fields.get('password') });
      if (error) throw error;
      form.reset();
      setMessage(t('Password saved. Sign in again.','கடவுச்சொல் சேமிக்கப்பட்டது. மீண்டும் உள்நுழையுங்கள்.'));
      await signOut();
    } catch {
      setMessage(t('Password update failed. Check the current password or request a new reset link.','தற்போதைய கடவுச்சொல்லைச் சரிபாருங்கள் அல்லது புதிய இணைப்பைக் கேளுங்கள்.'));
    } finally {
      setBusy(false);
    }
  }
  return <details className="store-panel account-security" open={reset || undefined}>
    <summary><KeyRound size={19}/> {reset?t('Reset your password','கடவுச்சொல்லை மீட்டமை'):t('Change password','கடவுச்சொல்லை மாற்று')} <ChevronDown className="account-chevron" size={18}/></summary>
    <form onSubmit={save}>
      {!reset && <label>{t("Current password","தற்போதைய கடவுச்சொல்")}<input type="password" name="current" autoComplete="current-password" required/></label>}
      <label>{t("New password (12 or more characters)","புதிய கடவுச்சொல் (குறைந்தது 12 எழுத்துகள்)")}<input type="password" name="password" autoComplete="new-password" minLength={12} required /></label>
      <label>{t("Confirm new password","புதிய கடவுச்சொல்லை மீண்டும் உள்ளிடுங்கள்")}<input type="password" name="confirm" autoComplete="new-password" minLength={12} required /></label>
      <button className="btn btn-primary" disabled={busy}>{busy ? t('Saving…','சேமிக்கிறது…') : t('Save password','கடவுச்சொல்லைச் சேமி')}</button>
      <p role="status">{message}</p>
    </form>
  </details>;
}

// Preserve the existing admin recovery URL, including older email links.
export default function Account(){
  const {user,loading,signOut,recovery}=useAuth();
  const {t}=usePreferences();
  if(loading) return <p role="status">{t('Please wait…','காத்திருக்கவும்…')}</p>;
  if(user?.app_metadata?.store_role!=='admin') return <Navigate to="/shop" replace/>;
  return <AdminSecurity><div className="section-container account-home">
    <SetStorePassword key={user.id} reset={recovery}/>
    <button className="store-action" onClick={signOut}>{t('Sign out','வெளியேறு')}</button>
  </div></AdminSecurity>;
}
