import {useOwnerLanguage} from '../context/useOwnerLanguage';
import {Navigate} from 'react-router-dom';
import {useAuth} from '../context/useAuth';
import Access from '../components/Access';

export default function AdminLogin(){
  const {user,loading,recovery,signOut}=useAuth();
  if(loading) return <p role="status" className="route-loading">Checking sign-in…</p>;
  if(recovery) return <Navigate to="/account" replace/>;
  if(!user) return <Access admin/>;
  if(user.app_metadata?.store_role==='admin') return <Navigate to="/admin" replace/>;
  return <CustomerNotice signOut={signOut}/>;
}

function CustomerNotice({signOut}){
  const {t}=useOwnerLanguage();
  return <section className="customer-access store-panel"><h1>{t('Customer account','வாடிக்கையாளர் கணக்கு')}</h1>
    <p>{t('Sign out to switch to a store administrator.','முதலில் வெளியேறி, கடை மின்னஞ்சலைப் பயன்படுத்துங்கள்.')}</p>
    <button className="btn btn-primary" onClick={signOut}>{t('Sign out','வெளியேறு')}</button></section>;
}
