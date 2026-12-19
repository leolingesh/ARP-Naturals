import {tamilProduct} from '../data/tamil';
import DeliveryEstimate from '../components/DeliveryEstimate';
import {usePreferences} from '../context/preferences';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowLeft, ArrowRight, ShoppingBag, ShieldCheck, Sparkles, Heart } from 'lucide-react';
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

        {/* Delivery Policy Banner */}
        <div className="cart-shipping-banner">
          <div className="shipping-text-row">
            <span>
              <Sparkles size={16} /> {t('Delivery ₹50–₹60 per kg, based on packed weight.','பார்சல் எடைக்கு ஏற்ப கிலோவுக்கு ₹50–₹60.')}
            </span>
          </div>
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
                      aria-label={`Remove ${item.name}`}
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
                <span>{t("Continue Shopping Soaps","மேலும் பொருட்களைப் பார்")}</span>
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

              <div className="summary-row">
                <span>{t('Delivery Charge','விநியோகக் கட்டணம்')}</span>
                <span className="summary-val" style={{ color: '#536B50', fontWeight: 600 }}>
                  {t('To be confirmed by shop','கடை உறுதி செய்யும்')}
                </span>
              </div>

              <div className="summary-row">
                <span>{t("Packaging","பொதி")}</span>
                <span className="summary-val free-tag">{t("Complimentary Seed Paper","இலவச விதைக் காகிதம்")}</span>
              </div>

              <DeliveryEstimate items={cartItems}/>
              <div className="summary-divider"></div>

              <div className="summary-row grand-total-row">
                <span>{t('Final Payable Amount','செலுத்த வேண்டிய தொகை')}</span>
                <span className="grand-total-val pending-note">
                  {t('To be confirmed by shop','கடை உறுதி செய்யும்')}
                </span>
              </div>
              <p className="tax-inclusive-note">
                {t("* Check My orders for the confirmed total before paying.","* பணம் செலுத்தும் முன் ‘என் ஆர்டர்கள்’ பகுதியில் இறுதித் தொகையைப் பாருங்கள்.")}
              </p>

              {/* Checkout CTA */}
              <Magnet strength={12} style={{ width: '100%' }}>
                <Link
                  to="/checkout"
                  className="btn btn-primary checkout-btn"
                  style={{ marginTop: 16, width: '100%' }}
                >
                  <span>{t('Proceed to Checkout','ஆர்டர் செய்ய')}</span>
                  <ArrowRight size={16} />
                </Link>
              </Magnet>

              <div className="summary-perks">
                <div className="perk-item">
                  <ShieldCheck size={16} />
                  <span>{t("Plastic-Free Wildflower Seed Paper Wrapping","பிளாஸ்டிக் இல்லாத மலர் விதைக் காகிதப் பொதி")}</span>
                </div>
                <div className="perk-item">
                  <Heart size={16} />
                  <span>{t("Cured for 6 Full Weeks for Extended Bar Life","நீண்ட நாள் பயன்பாட்டிற்காக ஆறு வாரங்கள் உலர்த்தப்பட்டது")}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
