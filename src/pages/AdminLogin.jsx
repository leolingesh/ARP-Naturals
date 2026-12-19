import {Navigate} from 'react-router-dom';
import {useAuth} from '../context/useAuth';
import Access from '../components/Access';

export default function AdminLogin(){
  const {user,loading,recovery,signOut}=useAuth();
  if(loading) return <p role="status" className="route-loading">Checking sign-in…</p>;
  if(recovery) return <Navigate to="/account" replace/>;
  if(!user) return <Access admin/>;
  if(user.app_metadata?.store_role==='admin') return <Navigate to="/admin" replace/>;
  return <section className="customer-access store-panel"><h1>Customer account</h1>
    <p>Sign out to switch to a store administrator.</p>
    <button className="btn btn-primary" onClick={signOut}>Sign out</button></section>;
}
