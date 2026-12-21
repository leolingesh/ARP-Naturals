import { origin as storeOrigin, pages, pagePath } from './data/seo.js';
import {usePreferences} from './context/preferences';
import {tamilProduct} from './data/tamil';
import {CatalogSection, CatalogWarning} from './components/CatalogSection';
import MobileNav from './components/MobileNav';
import './App.css';
import {useCatalog} from './context/useCatalog';
import PreferencesProvider from './context/PreferencesProvider';
import ShopTools from './components/ShopTools';
import { AuthProvider } from './context/AuthContext';
import { CatalogProvider } from './context/Catalog';

import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { lazy, Suspense, useEffect } from 'react';
import { CartProvider } from './context/CartContext';
import SampleNoticeBanner from './components/SampleNoticeBanner';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import {useCart} from './context/useCart';
import Toast from './components/Toast';
import ErrorBoundary from './components/ErrorBoundary';

import Home from './pages/Home';

const CartDrawer = lazy(() => import('./components/CartDrawer'));
const SearchModal = lazy(() => import('./components/SearchModal'));

function Overlays(){
  const {isCartOpen,isSearchOpen}=useCart();
  return <Suspense fallback={null}>
    {isCartOpen && <CartDrawer/>}
    {isSearchOpen && <SearchModal/>}
  </Suspense>;
}

const Account = lazy(() => import('./pages/Account'));
const Shop = lazy(() => import('./pages/Shop'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const MyOrders = lazy(() => import('./pages/MyOrders'));
const Bill = lazy(() => import('./pages/Bill'));
const CartPage = lazy(() => import('./pages/CartPage'));

const Gallery = lazy(() => import('./pages/Gallery'));
const About = lazy(() => import('./pages/About'));

const Contact = lazy(() => import('./pages/Contact'));

const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));

const TermsConditions = lazy(() => import('./pages/TermsConditions'));

const ShippingPolicy = lazy(() => import('./pages/ShippingPolicy'));

const RefundPolicy = lazy(() => import('./pages/RefundPolicy'));

const AdminArea = lazy(() => import('./pages/AdminArea'));

// Scroll to top automatically when route changes
function MissingPage(){
  const {t}=usePreferences();
  return <section className="section-container route-missing"><h1>{t('Page not found','பக்கம் கிடைக்கவில்லை')}</h1><Link className="btn btn-primary" to="/shop">{t('Return to shop','கடைக்குத் திரும்பு')}</Link></section>;
}
function ScrollToTop() {
  const {tamil}=usePreferences();
  const { pathname: route, state, hash } = useLocation();
  const pathname = pagePath(route);
  const {products,ready}=useCatalog();
  useEffect(()=>{
    const initial = document.querySelector('link[rel="canonical"]');
    if (!ready && pathname.startsWith('/product/') && initial?.href === storeOrigin + pathname) return;
    const product=products.find(item=>pathname==='/product/'+item.id);
    const names={'/':'கைவினை சோப்புகள் மற்றும் மூலிகைத் தலை எண்ணெய்','/shop':'விலைப்பட்டியல்','/gallery':'படத்தொகுப்பு','/about':'எங்களைப் பற்றி','/contact':'தொடர்பு','/shipping-policy':'விநியோகம்','/refund-policy':'ரத்து மற்றும் பணத்தைத் திரும்பப் பெறுதல்','/privacy-policy':'தனியுரிமை','/terms':'விதிகள்'};
    const title=tamil?(product?tamilProduct(product).name:names[pathname]):product?.name || pages[pathname];
    document.title=title ? title+" | ARP Naturals" : "ARP Naturals";
    const canonical=initial || document.createElement('link');
    canonical.rel='canonical';
    canonical.href=storeOrigin+pathname;
    const robots=document.createElement('meta');
    robots.name='robots';
    robots.content=title?'index,follow':'noindex,nofollow';
    document.head.append(robots);
    if(title) document.head.append(canonical);
    else canonical.remove();
    return ()=>{robots.remove();canonical.remove();};
  },[pathname,products,tamil,ready]);

  useEffect(() => {
    if (state?.keepScroll || hash==='#reviews' || hash==='#faqs') return;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, state, hash]);

  return null;
}

export default function App() {
  return (
      <PreferencesProvider><AuthProvider><CatalogProvider><CartProvider>
        <Router useTransitions={false}>
          <ScrollToTop />
          <div className="site-wrapper">
            <SampleNoticeBanner />
            <ShopTools/>
            <Navbar />
            <CatalogWarning/>

            <main id="main-content" className="site-main">
              <ErrorBoundary>
                <Suspense fallback={<div role="status" aria-label="Loading page" className="shop-skeleton"><i/><i/><i/></div>}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/shop" element={<CatalogSection><Shop /></CatalogSection>} />
                  <Route path="/product/:id" element={<CatalogSection><ProductDetail /></CatalogSection>} />
                  <Route path="/cart" element={<CatalogSection><CartPage /></CatalogSection>} />
                  <Route path="/account" element={<Account />} />
                  <Route path="/my-orders" element={<MyOrders />} />
                  <Route path="/checkout" element={<CatalogSection><Bill /></CatalogSection>} />
                  <Route path="/gallery" element={<CatalogSection><Gallery /></CatalogSection>} />
                  <Route path="/about" element={<About />} />
                  <Route path="/contact" element={<Contact />} />

                  {/* Trust, Legal & Delivery Policies */}
                  <Route path="/shipping-policy" element={<ShippingPolicy />} />
                  <Route path="/refund-policy" element={<RefundPolicy />} />
                  <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                  <Route path="/terms" element={<TermsConditions />} />
                  <Route path="/terms-and-conditions" element={<TermsConditions />} />

                  <Route path="/admin/*" element={<AdminArea />} />

                  {/* Fallback route */}
                  <Route path="*" element={<MissingPage/>} />
                </Routes>
                </Suspense>
              </ErrorBoundary>
            </main>

            <Footer />
            <MobileNav />

            {/* Overlays & Modals */}
            <Overlays />
            <Toast />
          </div>
        </Router>
      </CartProvider></CatalogProvider></AuthProvider></PreferencesProvider>
  );
}
