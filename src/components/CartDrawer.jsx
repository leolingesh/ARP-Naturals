import {tamilProduct} from '../data/tamil';
import {usePreferences} from '../context/preferences';
import useModalFocus from './useModalFocus';
import { Link } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { useCart } from '../context/useCart';
import Magnet from './reactbits/Magnet';

export default function CartDrawer() {
  const {t}=usePreferences();
  const {
    isCartOpen,
    closeCart,
    cartItems,
    updateQuantity,
    removeFromCart,
    subtotal,
    totalItems
  } = useCart();

  const dialogRef = useModalFocus(isCartOpen, closeCart);
  if (!isCartOpen) return null;

  return (
    <div className="cart-drawer-backdrop" onClick={closeCart}>
      <aside
        className="cart-drawer"
        ref={dialogRef}
        role="dialog"
        aria-label={t("Shopping Bag","பொருட்கள் பை")}
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="drawer-header">
          <div className="drawer-title-row">
            <div className="drawer-title-flex">
              <ShoppingBag size={20} />
              <h2 className="drawer-title">{t('Shopping Bag','பொருள் பை')}</h2>
              <span className="drawer-count">({totalItems})</span>
            </div>
            <button
              type="button"
              className="drawer-close-btn"
              onClick={closeCart}
              aria-label={t("Close bag","பையை மூடு")}
            >
              <X size={20} />
            </button>
          </div>

          {/* Delivery Policy Note */}
          <div className="shipping-progress-box">
            <div className="progress-labels" style={{ justifyContent: 'center' }}>
              <span style={{ fontSize: '0.82rem', color: '#536B50', textAlign: 'center' }}>
                <Sparkles size={13} style={{ display: 'inline', marginRight: 4 }} />
                {t('Delivery ₹50–₹60/kg','விநியோகம் கிலோவுக்கு ₹50–₹60')}
              </span>
            </div>
          </div>
        </div>

        {/* Drawer Content */}
        <div className="drawer-body">
          {cartItems.length === 0 ? (
            <div className="empty-cart-state">
              <div className="empty-cart-icon-wrap">
                <ShoppingBag size={48} strokeWidth={1.2} />
              </div>
              <h3 className="empty-cart-title">{t('Your shopping bag is empty','உங்கள் பை காலியாக உள்ளது')}</h3>
              <p className="empty-cart-desc">
                {t("Discover our gentle botanical cold-process soaps, crafted with raw unrefined butters and soothing plant extracts.","எங்கள் கைவினைச் சோப்புகள் மற்றும் மூலிகைத் தலை எண்ணெயைப் பாருங்கள்.")}
              </p>
              <Link to="/shop" className="btn btn-primary" onClick={closeCart}>
                {t("Explore All Products","அனைத்தையும் காண்க")}
              </Link>
            </div>
          ) : (
            <div className="drawer-item-list">
              {cartItems.map((item) => (
                <div key={item.id} className="drawer-item">
                  <Link
                    to={`/product/${item.id}`}
                    onClick={closeCart}
                    className="drawer-item-thumb"
                  >
                    <img
                      src={t(item.image || '/images/products/soap-fallback.svg',tamilProduct(item).image || '/images/products/soap-fallback-ta.svg')}
                      alt={t(item.name,tamilProduct(item).name)}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = t('/images/products/soap-fallback.svg','/images/products/soap-fallback-ta.svg');
                      }}
                    />
                  </Link>

                  <div className="drawer-item-details">
                    <div className="item-title-row">
                      <Link
                        to={`/product/${item.id}`}
                        onClick={closeCart}
                        className="item-name"
                      >
                        {t(item.name,tamilProduct(item).name)}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="item-remove-btn"
                        aria-label={`Remove ${item.name} from bag`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <span className="item-meta">{t(item.category,tamilProduct(item).category)} • {t(item.weight,tamilProduct(item).weight)}</span>

                    <div className="item-qty-price-row">
                      <div className="quantity-stepper mini">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          aria-label={t("Decrease quantity","எண்ணிக்கையைக் குறை")}
                          className="qty-btn"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="qty-value">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= Math.min(99, item.stock ?? 99)}
                          aria-label={t("Increase quantity","எண்ணிக்கையைக் கூட்டு")}
                          className="qty-btn"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <div className="item-price-total">
                        ₹{(item.price * item.quantity).toFixed(2)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        {cartItems.length > 0 && (
          <div className="drawer-footer">
            <div className="subtotal-row">
              <span className="subtotal-label">{t('Product Subtotal','பொருட்களின் விலை')}</span>
              <span className="subtotal-amount">₹{subtotal}</span>
            </div>
            <div className="subtotal-row" style={{ marginTop: 4, marginBottom: 8 }}>
              <span style={{ fontSize: '0.85rem', color: '#5F6659' }}>{t('Delivery Charge','விநியோகக் கட்டணம்')}</span>
              <span style={{ fontSize: '0.85rem', color: '#536B50', fontWeight: 600 }}>{t('To be confirmed','உறுதிப்படுத்தப்படும்')}</span>
            </div>
            <p className="subtotal-note">
              {t("The shop confirms the final charge after weighing the parcel.","பார்சலை எடை பார்த்த பிறகு கடை இறுதிக் கட்டணத்தை உறுதி செய்யும்.")}
            </p>

            <div className="drawer-cta-group">
              <Magnet strength={10} style={{ width: '100%' }}>
                <Link
                  to="/checkout"
                  onClick={closeCart}
                  className="btn btn-primary drawer-btn"
                  style={{ width: '100%' }}
                >
                  <span>{t('Proceed to Checkout','ஆர்டர் செய்ய')}</span>
                  <ArrowRight size={16} />
                </Link>
              </Magnet>

              <Link
                to="/cart"
                onClick={closeCart}
                className="btn btn-secondary drawer-btn"
              >
                <span>{t('View Full Bag','பையைப் பார்க்க')}</span>
              </Link>
            </div>

            <div className="drawer-trust-note">
              <ShieldCheck size={14} />
              <span>{t("100% Biodegradable seeded paper wrapping included","மக்கும் விதைக் காகிதப் பொதி இலவசம்")}</span>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
