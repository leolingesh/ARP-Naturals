import {ReceiptText,Heart,Sun,Moon} from 'lucide-react';
import {Link} from 'react-router-dom';
import {usePreferences} from '../context/preferences';

export default function ShopTools() {
  const {dark,setDark,tamil,setTamil,t,wishlist}=usePreferences();
  return <div className="shop-tools">
    <Link to="/shop?saved=1"><Heart size={15}/>{t('Wishlist','விருப்பங்கள்')} ({wishlist.length})</Link>
    <Link to="/my-orders"><ReceiptText size={15}/>{t('My Orders','என் ஆர்டர்கள்')}</Link>
    <button onClick={()=>setTamil(!tamil)}>{tamil?'English':'Tamil'}</button>
    <button aria-label={dark?t('Light mode','வெளிச்சம்'):t('Dark mode','இருள்')} onClick={()=>setDark(!dark)}>{dark?<Sun size={17}/>:<Moon size={17}/>}</button>
  </div>;
}
