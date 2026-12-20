import './Photos.css';
import {useCatalog} from '../context/useCatalog';
import {usePreferences} from '../context/preferences';
import { useState, useEffect, useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ShoppingBag, Search, Menu, X, Sparkles } from 'lucide-react';
import { useCart } from '../context/useCart';
import Magnet from './reactbits/Magnet';

export default function Navbar() {
  const {t}=usePreferences();
  const {ready}=useCatalog();
  const { totalItems, openCart, openSearch } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const menuToggle = useRef(null);
  useEffect(() => {
    if (!mobileMenuOpen) return;
    function dismiss(event) {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        menuToggle.current?.focus();
      }
    }
    window.addEventListener('keydown', dismiss);
    return () => window.removeEventListener('keydown', dismiss);
  }, [mobileMenuOpen]);

  // Track scroll for navbar elevation
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header className={`site-header ${isScrolled ? 'is-scrolled' : ''}`}>
      <div className="nav-container">
        {/* Mobile menu button */}
        <button
          type="button"
          ref={menuToggle}
          aria-controls="mobile-navigation"
          className="mobile-menu-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? t('Close navigation menu','பட்டியை மூடு') : t('Open navigation menu','பட்டியைத் திற')}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        {/* Brand Wordmark & Original Logo */}
        <Link to="/" onClick={closeMobileMenu} className="brand-logo" aria-label={t("ARP Natural's Home","ARP முகப்பு")}>
          <img
            src="/images/brand/emblem-small.webp"
            alt="ARP Natural's Emblem"
            className="brand-logo-img"
          />
          <div className="brand-text-block">
            <span className="brand-title">ARP Natural&apos;s</span>
            <span className="brand-tagline">{t("Homemade Products","வீட்டுத் தயாரிப்புகள்")}</span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="desktop-nav" aria-label={t("Main Navigation","முதன்மைப் பட்டி")}>
          <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
            {t('Home','முகப்பு')}
          </NavLink>
          <NavLink to="/shop" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            {t('Rate Chart & Shop','விலைப்பட்டியல்')}
          </NavLink>
          <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            {t('About','எங்களைப் பற்றி')}
          </NavLink>
          <NavLink to="/gallery" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>{t('Gallery','படங்கள்')}</NavLink>
          <NavLink to="/contact" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            {t('Contact','தொடர்பு')}
          </NavLink>
        </nav>

        {/* Right utility actions */}
        <div className="nav-actions">
          <Magnet strength={8}>
            <button
              type="button"
              className="action-btn search-trigger" disabled={!ready}
              onClick={() => { closeMobileMenu(); openSearch(); }}
              aria-label={t("Search products","பொருட்களைத் தேடு")}
              title={t("Search products","பொருட்களைத் தேடு")}
            >
              <Search size={20} />
            </button>
          </Magnet>

          <Magnet strength={8}>
            <button
              type="button"
              className="action-btn bag-trigger" disabled={!ready}
              onClick={() => { closeMobileMenu(); openCart(); }}
              aria-label={t(`Shopping bag with ${totalItems} items`,`பையில் ${totalItems} பொருட்கள்`)}
              title={t("Open Cart","பையைத் திற")}
            >
              <ShoppingBag size={20} />
              {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
            </button>
          </Magnet>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <div id="mobile-navigation" inert={!mobileMenuOpen} className={`mobile-nav-drawer ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="mobile-nav-inner">
          <div className="mobile-nav-links">
            <NavLink to="/" onClick={closeMobileMenu} className="mobile-nav-link" end>
              {t('Home','முகப்பு')}
            </NavLink>
            <NavLink to="/shop" onClick={closeMobileMenu} className="mobile-nav-link">
              {t('Rate Chart & Shop','விலைப்பட்டியல்')}
            </NavLink>
            <NavLink to="/about" onClick={closeMobileMenu} className="mobile-nav-link">
              {t("About & Philosophy","எங்களைப் பற்றி")}
            </NavLink>
            <NavLink to="/gallery" onClick={closeMobileMenu} className="mobile-nav-link">{t('Gallery','படங்கள்')}</NavLink>
            <NavLink to="/contact" onClick={closeMobileMenu} className="mobile-nav-link">
              {t("Contact & WhatsApp","தொடர்பு மற்றும் வாட்ஸ்அப்")}
            </NavLink>
          </div>

          <div className="mobile-nav-categories">
            <span className="mobile-cat-header">{t("Explore Collections","வகைகளைப் பாருங்கள்")}</span>
            <Link
              to="/shop?category=Herbal+%26+Traditional"
              onClick={closeMobileMenu}
              className="mobile-cat-link"
            >
              {t("Herbal & Traditional (Aavaram poo, Neem, Vettiver)","மூலிகை மற்றும் பாரம்பரியம் (ஆவாரம்பூ, வேம்பு, வெட்டிவேர்)")}
            </Link>
            <Link
              to="/shop?category=Skin+Glow+%26+Brightening"
              onClick={closeMobileMenu}
              className="mobile-cat-link"
            >
              {t("Skin Glow & Brightening (ABC, Athimaduram, Papaya)","சருமப் பொலிவு (ஏபிசி, அதிமதுரம், பப்பாளி)")}
            </Link>
            <Link
              to="/shop?category=Nourishing+%26+Milk+Soaps"
              onClick={closeMobileMenu}
              className="mobile-cat-link"
            >
              {t("Nourishing & Milk Soaps (Goat Milk, Saffron, Shea)","பால் சோப்புகள் (ஆட்டுப்பால், குங்குமப்பூ, ஷியா)")}
            </Link>
            <Link
              to="/shop?category=Herbal+Hair+Care"
              onClick={closeMobileMenu}
              className="mobile-cat-link"
            >
              {t("Herbal Hair Growth Oil (250ml, 500ml, 1000ml)","மூலிகைத் தலை எண்ணெய் (250, 500, 1000 மி.லி.)")}
            </Link>
          </div>

          <div className="mobile-nav-footer">
            <div className="mobile-nav-badge">
              <Sparkles size={16} /> {t("All customized soaps extra Rs. 10","தனிப்பயன் சோப்புக்கு ₹10 கூடுதல்")}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
