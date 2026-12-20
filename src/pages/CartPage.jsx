import {tamilProduct} from '../data/tamil';
import DeliveryEstimate from '../components/DeliveryEstimate';
import {usePreferences} from '../context/preferences';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowLeft, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/useCart';
import BlurText from '../components/reactbits/BlurText';
import ShinyText from '../components/reactbits/ShinyText';
import Magnet from '../components/reactbits/Magnet';

export default function CartPage() {
  const {t}=usePreferences();
  const { cartItems, updateQuantity, removeFromCart, clearCart, subtotal, totalItems } = useCart();

  if (cartItems.length === 0) {
    return (
      <div className="cart-empty-page">
        <div className="section-container">
          <div className="empty-cart-card">
            <div className="empty-cart-icon">
              <ShoppingBag size={56} strokeWidth={1.2} />
            </div>
            <h1 className="empty-page-title">{t('Your Shopping Bag is Currently Empty','உங்கள் பை காலியாக உள்ளது')}</h1>
            <p className="empty-page-subtitle">
              {t("You haven't added any natural soaps to your bag yet. Explore our cold-processed bars formulated with raw unrefined butters and plant essences.","உங்கள் பையில் இன்னும் பொருட்கள் இல்லை.")}
            </p>
            <div className="empty-page-actions">
              <Magnet strength={12}>
                <Link to="/shop" className="btn btn-primary">
                  <span>{t('Browse All Products','அனைத்தையும் காண்க')}</span>
                  <ArrowRight size={16} />
                </Link>
              </Magnet>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="section-container">
        {/* Header */}
        <div className="cart-page-header">
          <div>
            <ShinyText
              text={t("Your Selection","நீங்கள் தேர்ந்தெடுத்தவை")}
              className="section-kicker"
              speed={4.5}
            />
            <BlurText
              text={t(`Shopping Bag (${totalItems} items)`,`பை (${totalItems} பொருட்கள்)`)}
              delay={35}
              className="cart-page-title"
            />
          </div>
          <button
            type="button"
            onClick={clearCart}
            className="clear-cart-link"
            aria-label={t("Clear all items from bag","பையை காலி செய்")}
          >
            <Trash2 size={15} />
            <span>{t('Clear Bag','பையை காலி செய்க')}</span>
          </button>
        </div>

        {/* Cart Layout: Left Table & Right Summary */}
        <div className="cart-layout-grid">
          {/* Items Table */}
          <div className="cart-items-column">
            <div className="cart-items-table-header">
              <span className="col-product">{t('Product','பொருள்')}</span>
              <span className="col-price">{t('Price','விலை')}</span>
              <span className="col-qty">{t('Quantity','அளவு')}</span>
              <span className="col-total">{t('Total','மொத்தம்')}</span>
            </div>

            <div className="cart-items-list">
              {cartItems.map((item) => (
                <div key={item.id} className="cart-item-row">
                  <div className="cart-item-info">
                    <Link to={`/product/${item.id}`} className="item-thumbnail-link">
                      <img
                        src={t(item.image || '/images/products/soap-fallback.svg',tamilProduct(item).image || '/images/products/soap-fallback-ta.svg')}
                        alt={t(item.name,tamilProduct(item).name)}
                        className="cart-item-img"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = t('/images/products/soap-fallback.svg','/images/products/soap-fallback-ta.svg');
                        }}
                      />
                    </Link>
                    <div className="item-details-block">
                      <span className="cart-item-category">{t(item.category,tamilProduct(item).category)}</span>
                      <h3 className="cart-item-name">
                        <Link to={`/product/${item.id}`}>{t(item.name,tamilProduct(item).name)}</Link>
                      </h3>
                      <span className="cart-item-weight">{t(item.weight,tamilProduct(item).weight)}</span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="mobile-remove-link"
                      >
                        <Trash2 size={13} /> {t("Remove","நீக்கு")}
                      </button>
                    </div>
                  </div>

                  <div className="cart-item-unit-price">
                    ₹{item.price}
                  </div>

                  <div className="cart-item-quantity">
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
                  </div>

                  <div className="cart-item-subtotal">
                    <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="desktop-remove-btn"
                      title={t("Remove item","பொருளை நீக்கு")}
                      aria-label={t(`Remove ${item.name}`,tamilProduct(item).name+" நீக்கு")}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="continue-shopping-row">
              <Link to="/shop" className="continue-link">
                <ArrowLeft size={16} />
                <span>{t("Continue shopping","மேலும் பொருட்களைப் பார்")}</span>
              </Link>
            </div>
          </div>

          {/* Order Summary Column */}
          <div className="cart-summary-column">
            <div className="order-summary-card">
              <h2 className="summary-title">{t('Order Summary','ஆர்டர் விவரம்')}</h2>

              <div className="summary-row">
                <span>{t('Bag Subtotal','பொருட்களின் விலை')}</span>
                <span className="summary-val bold-text">₹{subtotal}</span>
              </div>

              <p className="tax-inclusive-note">{t('The shop confirms stock and delivery on WhatsApp.','இருப்பையும் விநியோகக் கட்டணத்தையும் கடை வாட்ஸ்அப்பில் உறுதி செய்யும்.')}</p>
              <Link to="/checkout" className="btn btn-primary checkout-btn">
                  {t('View bill & order on WhatsApp','பில் பார்த்து வாட்ஸ்அப்பில் அனுப்புக')}
                </Link>
              <DeliveryEstimate items={cartItems}/>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
