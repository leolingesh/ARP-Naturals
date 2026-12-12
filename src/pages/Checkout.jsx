import {usePreferences} from '../context/preferences';
import {online} from '../lib/upi';
import {useAuth} from '../context/useAuth';
import {supabase} from '../lib/supabase';
import {receipt} from '../lib/orders';
import { useState, useEffect, useRef } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  ShoppingBag,
  Sparkles,
  ArrowLeft,
  QrCode,
  AlertCircle,
  Truck,
  CheckCircle2,
  Pencil
} from 'lucide-react';
import { useCart } from '../context/useCart';
import ThermalReceipt from '../components/ThermalReceipt';

const draftKey = id => 'arp_checkout_v2_' + id;

const EMPTY_FORM_DATA = {
  fullName: '',
  phone: '',
  email: '',
  address: '',
  city: '',
  state: '',
  pincode: ''
};

function localMobileNumber(value) {
  return value.trim().replace(/[\s()-]/g, '').replace(/^\+?91(?=[6-9]\d{9}$)/, '');
}

function readCheckoutDraft(userId) {
  try {
    const raw = sessionStorage.getItem(draftKey(userId));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeCheckoutDraft(userId,draft) {
  try {
    sessionStorage.setItem(draftKey(userId), JSON.stringify(draft));
  } catch {
    // Ignore storage quota errors
  }
}

function clearCheckoutDraft(userId, suffix = '') {
  try {
    sessionStorage.removeItem(draftKey(userId) + suffix);
  } catch {
    // Ignore storage errors
  }
}

export default function Checkout() {
  const {user,loading}=useAuth();
  if(loading) return <p className="route-loading">Loading account…</p>;
  if(!user) return <Navigate to="/account?next=checkout" replace />;
  return <OrderForm key={user.id} userId={user.id} saved={user.user_metadata?.deliveryAddress}/>;
}
function OrderForm({userId,saved}) {
  const {t}=usePreferences();
  const [saveAddress,setSaveAddress]=useState(false);
  const lock=useRef(false);
  const [busy,setBusy]=useState(false);
  const [saveError,setSaveError]=useState('');
  const { cartItems, subtotal, totalItems, clearCart } = useCart();


  const [initialDraft] = useState(() => readCheckoutDraft(userId));

  // Form State (preserved across Edit Order & cart edits)
  const [formData, setFormData] = useState(() =>
    initialDraft?.formData ? { ...EMPTY_FORM_DATA, ...initialDraft.formData } : { ...EMPTY_FORM_DATA,...saved }
  );

  const [formErrors, setFormErrors] = useState({});

  const [completedOrder,setCompletedOrder]=useState(() => cartItems.length===0 ? initialDraft?.completedOrder : null);
  useEffect(() => {
    writeCheckoutDraft(userId,{formData,completedOrder});
  }, [userId,formData,completedOrder]);

  const completedId=completedOrder?.orderRef?.replace(/^ARP-/, '');
  useEffect(()=>{
    if(!completedId) return;
    let active=true;
    async function syncReceipt(){
      const {data}=await supabase.from('store_orders').select('*').eq('id',completedId).eq('user_id',userId).maybeSingle();
      if(active && data) setCompletedOrder(receipt(data));
    }
    void syncReceipt();
    const timer=setInterval(syncReceipt,30000);
    return ()=>{active=false;clearInterval(timer);};
  },[completedId,userId]);

  // Field change handler
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear specific error on edit
    if (formErrors[name]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  // Form Validation
  const validateForm = () => {
    const errors = {};

    if (!formData.fullName.trim()) {
      errors.fullName = 'Full name is required';
    }

    const cleanPhone = localMobileNumber(formData.phone);
    if (!cleanPhone) {
      errors.phone = 'Mobile number is required';
    } else if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      errors.phone = 'Please enter a valid 10-digit Indian mobile number (e.g. 9876543210)';
    }

    if (formData.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errors.email = 'Please enter a valid email address';
    }

    if (!formData.address.trim()) {
      errors.address = 'Full street delivery address is required';
    }

    if (!formData.city.trim()) {
      errors.city = 'City / Town is required';
    }

    if (!formData.state.trim()) {
      errors.state = 'State is required';
    }

    const cleanPin = formData.pincode.trim();
    if (!cleanPin) {
      errors.pincode = 'PIN code is required';
    } else if (!/^\d{6}$/.test(cleanPin)) {
      errors.pincode = 'Please enter a valid 6-digit PIN code';
    }

    return errors;
  };

  // Handle Order Generation
  const handleSubmitOrder = async (e) => {
    e.preventDefault();

    if (completedOrder) {
      return;
    }

    if (cartItems.length === 0) {
      alert('Your shopping bag is empty. Please add items before checking out.');
      return;
    }

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      e.currentTarget.elements.namedItem(Object.keys(errors)[0])?.focus();
      return;
    }


    if(lock.current) return;
    lock.current=true;
    setBusy(true); setSaveError('');
    try {
      const delivery={name:formData.fullName.trim(),phone:localMobileNumber(formData.phone),email:formData.email.trim(),address:formData.address.trim(),city:formData.city.trim(),state:formData.state.trim(),pincode:formData.pincode.trim()};
      const basket=cartItems.map(({id,quantity,price})=>({id,quantity,price}));
      const fingerprint=JSON.stringify([delivery,basket]);
      const key=draftKey(userId)+'_attempt';
      let previous;
      try {
        previous = JSON.parse(sessionStorage.getItem(key) || 'null');
      } catch {
        previous = null;
      }
      const requestKey=previous?.fingerprint===fingerprint ? previous.id : crypto.randomUUID();
      try {
        sessionStorage.setItem(key, JSON.stringify({id:requestKey,fingerprint}));
      } catch {
        throw new Error('Allow browser storage and try again. Your order has not been submitted.');
      }
      const {data,error}=await supabase.rpc('place_store_order',{request_key:requestKey,delivery,basket}).single();
      if(error) throw error;
      const orderData=receipt(data);
      if(saveAddress) {
        supabase.auth.updateUser({data:{deliveryAddress:formData}}).then(({error})=>{
          if(error) window.alert('Order saved. Your address could not be saved for next time.');
        });
      }
      writeCheckoutDraft(userId,{formData,completedOrder:orderData});
      clearCart();
      clearCheckoutDraft(userId, '_attempt');
      setCompletedOrder(orderData);
      window.scrollTo({top:0,behavior:'instant'});
    } catch(err) {setSaveError(err.message);}
    finally { lock.current=false; setBusy(false); }
  };

  const handleStartNewOrder = () => {
    clearCheckoutDraft(userId, '_attempt');
    clearCart();
    clearCheckoutDraft(userId);

    setCompletedOrder(null);
    setFormData(EMPTY_FORM_DATA);
    setFormErrors({});
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  };

  // If order has been placed, show Thermal Receipt view
  if (completedOrder) {
    return (
      <div className="checkout-page receipt-mode">
        <div className="section-container">
          <Link className="store-action" to="/account">My orders · Payment &amp; tracking</Link>
          <ThermalReceipt
            order={completedOrder}
            onStartNewOrder={handleStartNewOrder}
          />
        </div>
      </div>
    );
  }

  // Empty cart fallback
  if (cartItems.length === 0) {
    return (
      <div className="checkout-page empty-checkout-mode">
        <div className="section-container">
          <div className="empty-cart-card">
            <div className="empty-cart-icon">
              <ShoppingBag size={56} strokeWidth={1.2} />
            </div>
            <h1 className="empty-page-title">Your Shopping Bag is Empty</h1>
            <p className="empty-page-subtitle">
              You must have at least one botanical soap or hair oil in your bag to proceed to checkout.
            </p>
            <Link to="/shop" className="btn btn-primary">
              <ArrowLeft size={16} />
              <span>{t('Browse Products','பொருட்களைப் பார்க்க')}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="section-container">
        {/* Navigation Breadcrumb */}
        <div className="checkout-top-nav">
          <Link to="/cart" className="checkout-back-link">
            <ArrowLeft size={16} />
            <span>{t('Back to Shopping Bag','பைக்குத் திரும்பு')}</span>
          </Link>
          <span className="checkout-step-badge">Step 2 of 2: Shipping &amp; Review</span>
        </div>

        <div className="checkout-header-block">
          <span className="section-kicker">Direct Artisan Checkout</span>
          <h1 className="checkout-page-title">{t('Delivery Details & Order Review','முகவரி மற்றும் ஆர்டர் விவரம்')}</h1>
          <p className="checkout-page-subtitle">
            Enter your delivery address. The shop will confirm the courier charge before payment.
          </p>
        </div>

        <div className="checkout-layout-grid">
          {/* Left Column: Customer Form & Payment Information */}
          <div className="checkout-form-column">
            <form onSubmit={handleSubmitOrder} noValidate>
              {/* Customer Information Card */}
              <div className="checkout-card">
                <div className="card-section-header">
                  <span className="section-num">1</span>
                  <div>
                    <h2 className="card-section-title">{t('Delivery Address & Contact','முகவரி மற்றும் தொடர்பு')}</h2>
                    <p className="card-section-desc">Enter your accurate postal details for parcel dispatch.</p>
                  </div>
                </div>

                <div className="form-grid">
                  {/* Full Name */}
                  <div className={`form-field-wrap full-width ${formErrors.fullName ? 'has-error' : ''}`}>
                    <label htmlFor="fullName" className="field-label">
                      {t('Full Name','முழுப் பெயர்')} <span className="req">*</span>
                    </label>
                    <input
                      id="fullName"
                      name="fullName"
                      autoComplete="name"
                      aria-invalid={Boolean(formErrors.fullName)}
                      aria-describedby={formErrors.fullName ? 'fullName-error' : undefined}
                      type="text"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      placeholder="e.g. Priya Sundaram"
                      required
                      className="checkout-input"
                    />
                    {formErrors.fullName && <span id="fullName-error" className="field-error-msg">{formErrors.fullName}</span>}
                  </div>

                  {/* Mobile Number */}
                  <div className={`form-field-wrap half-width ${formErrors.phone ? 'has-error' : ''}`}>
                    <label htmlFor="phone" className="field-label">
                      {t('Mobile Number (WhatsApp)','கைபேசி எண் (WhatsApp)')} <span className="req">*</span>
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      autoComplete="tel"
                      aria-invalid={Boolean(formErrors.phone)}
                      aria-describedby={formErrors.phone ? 'phone-error' : undefined}
                      type="tel"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="10-digit mobile number"
                      required
                      className="checkout-input"
                    />
                    {formErrors.phone && <span id="phone-error" className="field-error-msg">{formErrors.phone}</span>}
                  </div>

                  {/* Email */}
                  <div className={`form-field-wrap half-width ${formErrors.email ? 'has-error' : ''}`}>
                    <label htmlFor="email" className="field-label">
                      {t('Email Address','மின்னஞ்சல்')} <span className="opt">(Optional)</span>
                    </label>
                    <input
                      id="email"
                      name="email"
                      autoComplete="email"
                      aria-invalid={Boolean(formErrors.email)}
                      aria-describedby={formErrors.email ? 'email-error' : undefined}
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="name@example.com"
                      className="checkout-input"
                    />
                    {formErrors.email && <span id="email-error" className="field-error-msg">{formErrors.email}</span>}
                  </div>

                  {/* Full Street Address */}
                  <div className={`form-field-wrap full-width ${formErrors.address ? 'has-error' : ''}`}>
                    <label htmlFor="address" className="field-label">
                      {t('Delivery Street Address (House / Door / Locality)','வீட்டு எண், தெரு, பகுதி')} <span className="req">*</span>
                    </label>
                    <textarea
                      id="address"
                      name="address"
                      autoComplete="street-address"
                      aria-invalid={Boolean(formErrors.address)}
                      aria-describedby={formErrors.address ? 'address-error' : undefined}
                      rows={3}
                      value={formData.address}
                      onChange={handleInputChange}
                      placeholder="Door / Flat No., Apartment / Street Name, Landmark"
                      required
                      className="checkout-textarea"
                    />
                    {formErrors.address && <span id="address-error" className="field-error-msg">{formErrors.address}</span>}
                  </div>

                  {/* City */}
                  <div className={`form-field-wrap third-width ${formErrors.city ? 'has-error' : ''}`}>
                    <label htmlFor="city" className="field-label">
                      {t('City / Town','நகரம்')} <span className="req">*</span>
                    </label>
                    <input
                      id="city"
                      name="city"
                      autoComplete="address-level2"
                      aria-invalid={Boolean(formErrors.city)}
                      aria-describedby={formErrors.city ? 'city-error' : undefined}
                      type="text"
                      value={formData.city}
                      onChange={handleInputChange}
                      placeholder="e.g. Coimbatore"
                      required
                      className="checkout-input"
                    />
                    {formErrors.city && <span id="city-error" className="field-error-msg">{formErrors.city}</span>}
                  </div>

                  {/* State */}
                  <div className={`form-field-wrap third-width ${formErrors.state ? 'has-error' : ''}`}>
                    <label htmlFor="state" className="field-label">
                      {t('State','மாநிலம்')} <span className="req">*</span>
                    </label>
                    <input
                      id="state"
                      name="state"
                      autoComplete="address-level1"
                      aria-invalid={Boolean(formErrors.state)}
                      aria-describedby={formErrors.state ? 'state-error' : undefined}
                      type="text"
                      value={formData.state}
                      onChange={handleInputChange}
                      placeholder="e.g. Tamil Nadu"
                      required
                      className="checkout-input"
                    />
                    {formErrors.state && <span id="state-error" className="field-error-msg">{formErrors.state}</span>}
                  </div>

                  {/* PIN Code */}
                  <div className={`form-field-wrap third-width ${formErrors.pincode ? 'has-error' : ''}`}>
                    <label htmlFor="pincode" className="field-label">
                      {t('PIN Code','அஞ்சல் குறியீடு')} <span className="req">*</span>
                    </label>
                    <input
                      id="pincode"
                      inputMode="numeric"
                      name="pincode"
                      autoComplete="postal-code"
                      aria-invalid={Boolean(formErrors.pincode)}
                      aria-describedby={formErrors.pincode ? 'pincode-error' : undefined}
                      type="text"
                      value={formData.pincode}
                      onChange={handleInputChange}
                      placeholder="6-digit PIN"
                      maxLength={6}
                      required
                      className="checkout-input"
                    />
                    {formErrors.pincode && <span id="pincode-error" className="field-error-msg">{formErrors.pincode}</span>}
                  </div>
                </div>
              </div>

              <label className="remember-address"><input type="checkbox" checked={saveAddress} onChange={e=>setSaveAddress(e.target.checked)}/> Save this address to my account for next time</label>
              <div className="checkout-card payment-policy-card">
                <div className="card-section-header">
                  <span className="section-num">2</span>
                  <div>
                    <h2 className="card-section-title">{t('Payment after confirmation','உறுதிப்படுத்திய பின் பணம் செலுத்தவும்')}</h2>
                    <p className="card-section-desc">{t('Pay by UPI after the shop confirms your total.','கடை தொகையை உறுதிசெய்த பின் UPI மூலம் செலுத்தவும்.')}</p>
                  </div>
                </div>

                <div className="payment-method-box selected">
                  <div className="method-radio-row">
                    <div className="radio-circle checked"></div>
                    <div className="method-label-group">
                      <div className="method-icon-title">
                        <QrCode size={20} color="#536B50" />
                        <strong>UPI QR Payment through ARP Natural&apos;s</strong>
                      </div>
                      <span className="method-tag">Direct Verification</span>
                    </div>
                  </div>
                  <p className="method-subtext">
                    {online?'After the shop adds the courier charge, open My orders to pay by UPI.':'Send your receipt on WhatsApp. The shop will confirm the total and share the UPI QR.'} The shop dispatches after verifying payment.
                  </p>
                </div>
              </div>

              {/* Submit CTA Button */}
              {saveError && <p role="alert">{saveError}</p>}
              <div className="checkout-submit-bar">
                <button
                  type="submit" disabled={busy}
                  className="btn btn-primary btn-lg checkout-generate-btn"
                >
                  <CheckCircle2 size={18} />
                  <span>{busy ? 'Placing order…' : t('Place order and view bill','ஆர்டர் செய்து ரசீதைப் பார்க்க')}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Order Summary */}
          <div className="checkout-summary-column">
            <div className="order-summary-card">
              <div className="summary-header-row">
                <div>
                  <h2 className="summary-title">{t('Order Summary','ஆர்டர் விவரம்')}</h2>
                  <span className="summary-count">{totalItems} {totalItems === 1 ? 'item' : 'items'}</span>
                </div>
                <Link to="/cart" className="edit-bag-inline-link">
                  <Pencil size={13} />
                  <span>{t('Edit Bag','மாற்று')}</span>
                </Link>
              </div>

              {/* Mini Item List */}
              <div className="checkout-items-preview">
                {cartItems.map((item) => (
                  <div key={item.id} className="preview-item-row">
                    <img
                      src={item.image || '/images/products/soap-fallback.svg'}
                      alt={item.name}
                      className="preview-item-thumb"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/images/products/soap-fallback.svg';
                      }}
                    />
                    <div className="preview-item-info">
                      <span className="preview-item-name">{item.name}</span>
                      <span className="preview-item-qty">
                        Qty: {item.quantity} × ₹{item.price}
                      </span>
                    </div>
                    <span className="preview-item-total">₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="summary-divider"></div>

              {/* Pricing Breakdown */}
              <div className="summary-row">
                <span>{t('Product Subtotal','பொருட்களின் விலை')}</span>
                <span className="summary-val bold-text">₹{subtotal}</span>
              </div>

              <div className="summary-row delivery-pending-row">
                <div className="delivery-label-group">
                  <Truck size={15} />
                  <span>{t('Delivery Charge','விநியோகக் கட்டணம்')}</span>
                </div>
                <span className="summary-val pending-pill">{t('To be confirmed','உறுதிப்படுத்தப்படும்')}</span>
              </div>

              <div className="summary-divider"></div>

              <div className="summary-row grand-total-row">
                <span>{t('Final Payable Amount','செலுத்த வேண்டிய தொகை')}</span>
                <span className="grand-total-val pending-note">{t('To be confirmed by shop','கடை உறுதி செய்யும்')}</span>
              </div>

              {/* Delivery Charge Clarification Note */}
              <div className="delivery-policy-note">
                <AlertCircle size={16} className="note-icon" />
                <p>
                  <strong>Delivery Charge Policy:</strong> Courier charges depend on your delivery PIN code and package weight. ARP Natural&apos;s will calculate the exact charge and confirm your final payable total directly on WhatsApp.
                </p>
              </div>

              {/* Customization Note */}
              <div className="customization-reminder">
                <Sparkles size={14} color="#B99B73" />
                <span>Note: All customized soaps extra Rs. 10</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
