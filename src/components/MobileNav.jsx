import {House,Store,Heart,ShoppingBag,UserRound} from 'lucide-react';
import {Link,useLocation} from 'react-router-dom';
import {useCart} from '../context/useCart';
import {usePreferences} from '../context/preferences';

export default function MobileNav(){
  const {pathname,search}=useLocation();
  const {totalItems}=useCart();
  const {t,wishlist}=usePreferences();
  if(pathname.startsWith('/admin') || pathname==='/checkout') return null;
  const active=pathname.startsWith('/product/')?'/shop':
    pathname==='/shop' && new URLSearchParams(search).get('saved')==='1'?'/shop?saved=1':pathname;
  const links=[
    ['/',House,t('Home','முகப்பு')],
    ['/shop',Store,t('Shop','கடை')],
    ['/shop?saved=1',Heart,t('Saved','விருப்பம்'),wishlist.length],
    ['/cart',ShoppingBag,t('Bag','பை'),totalItems],
    ['/account',UserRound,t('Account','கணக்கு')]
  ];
  return <nav className="mobile-dock" aria-label={t('Shopping','ஷாப்பிங்')}>
    {links.map(([url,Icon,label,count])=><Link key={url} to={url} aria-current={active===url?'page':undefined}>
      <span><Icon size={21}/>{count>0 && <b>{count>99?'99+':count}</b>}</span>{label}
    </Link>)}
  </nav>;
}
