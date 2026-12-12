import {useCatalog} from '../context/useCatalog';
import {usePreferences} from '../context/preferences';
import { useState, useEffect, useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ShoppingBag, Search, Menu, X, UserRound, Sparkles } from 'lucide-react';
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
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        {/* Brand Wordmark & Original Logo */}
        <Link to="/" onClick={closeMobileMenu} className="brand-logo" aria-label="ARP Natural's Home">
          <img
            src="/images/brand/emblem-small.webp"
            alt="ARP Natural's Emblem"
            className="brand-logo-img"
          />
          <div className="brand-text-block">
            <span className="brand-title">ARP Natural&apos;s</span>
            <span className="brand-tagline">Homemade Products</span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="desktop-nav" aria-label="Main Navigation">
          <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
            {t('Home','முகப்பு')}
          </NavLink>
          <NavLink to="/shop" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            {t('Rate Chart & Shop','விலைப்பட்டியல்')}
          </NavLink>
          <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            {t('About','எங்களைப் பற்றி')}
          </NavLink>
          <NavLink to="/contact" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            {t('Contact','தொடர்பு')}
          </NavLink>
        </nav>

        {/* Right utility actions */}
        <div className="nav-actions">
          <Link to="/account" className="action-btn" onClick={closeMobileMenu} aria-label="Account" title="Account">
            <UserRound size={20} />
          </Link>
          <Magnet strength={8}>
            <button
              type="button"
              className="action-btn search-trigger" disabled={!ready}
              onClick={() => { closeMobileMenu(); openSearch(); }}
              aria-label="Search products"
              title="Search products"
            >
              <Search size={20} />
            </button>
          </Magnet>

          <Magnet strength={8}>
            <button
              type="button"
              className="action-btn bag-trigger" disabled={!ready}
              onClick={() => { closeMobileMenu(); openCart(); }}
              aria-label={`Shopping bag with ${totalItems} items`}
              title="Open Cart"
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
              About & Philosophy
            </NavLink>
            <NavLink to="/contact" onClick={closeMobileMenu} className="mobile-nav-link">
              Contact & WhatsApp
            </NavLink>
          </div>

          <div className="mobile-nav-categories">
            <span className="mobile-cat-header">Explore Collections</span>
            <Link
              to="/shop?category=Herbal+%26+Traditional"
              onClick={closeMobileMenu}
              className="mobile-cat-link"
            >
              Herbal & Traditional (Aavaram poo, Neem, Vettiver)
            </Link>
            <Link
              to="/shop?category=Skin+Glow+%26+Brightening"
              onClick={closeMobileMenu}
              className="mobile-cat-link"
            >
              Skin Glow & Brightening (ABC, Athimaduram, Papaya)
            </Link>
            <Link
              to="/shop?category=Nourishing+%26+Milk+Soaps"
              onClick={closeMobileMenu}
              className="mobile-cat-link"
            >
              Nourishing & Milk Soaps (Goat Milk, Saffron, Shea)
            </Link>
            <Link
              to="/shop?category=Herbal+Hair+Care"
              onClick={closeMobileMenu}
              className="mobile-cat-link"
            >
              Herbal Hair Growth Oil (250ml, 500ml, 1000ml)
            </Link>
          </div>

          <div className="mobile-nav-footer">
            <div className="mobile-nav-badge">
              <Sparkles size={16} /> All customized soaps extra Rs. 10
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
