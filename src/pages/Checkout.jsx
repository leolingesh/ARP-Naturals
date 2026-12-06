import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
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

const CHECKOUT_DRAFT_KEY = 'arp_naturals_checkout_draft_v1';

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

function getCartSignature(items) {
  if (!Array.isArray(items)) return '';
  return items.map((item) => `${item.id}:${item.quantity}:${item.price}`).join('|');
}

function readCheckoutDraft() {
  try {
    const raw = sessionStorage.getItem(CHECKOUT_DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeCheckoutDraft(draft) {
  try {
    sessionStorage.setItem(CHECKOUT_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage quota errors
  }
}

function clearCheckoutDraft() {
  try {
    sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
  } catch {
    // Ignore storage errors
  }
}

export default function Checkout() {
  const { cartItems, subtotal, totalItems, clearCart } = useCart();
  const currentCartSignature = useMemo(() => getCartSignature(cartItems), [cartItems]);

  const [initialDraft] = useState(() => readCheckoutDraft());

  // Form State (preserved across Edit Order & cart edits)
  const [formData, setFormData] = useState(() =>
    initialDraft?.formData ? { ...EMPTY_FORM_DATA, ...initialDraft.formData } : EMPTY_FORM_DATA
  );

  const [formErrors, setFormErrors] = useState({});

  const [lastOrderMeta, setLastOrderMeta] = useState(() =>
    initialDraft?.lastOrderSnapshot
      ? {
          orderSnapshot: initialDraft.lastOrderSnapshot,
          cartSignature: initialDraft.lastCartSignature || ''
        }
      : null
  );

  const [completedOrder, setCompletedOrder] = useState(() => {
    if (
      initialDraft?.isViewingReceipt &&
      initialDraft?.lastOrderSnapshot &&
      initialDraft?.lastCartSignature === getCartSignature(cartItems) &&
      cartItems.length > 0
    ) {
      return initialDraft.lastOrderSnapshot;
    }
    return null;
  });

  if (completedOrder && lastOrderMeta?.cartSignature !== currentCartSignature) {
    setCompletedOrder(null);
  }

  useEffect(() => {
    writeCheckoutDraft({
      formData,
      lastOrderSnapshot: lastOrderMeta?.orderSnapshot || null,
      lastCartSignature: lastOrderMeta?.cartSignature || '',
      isViewingReceipt: Boolean(completedOrder)
    });
  }, [formData, lastOrderMeta, completedOrder]);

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
  const handleSubmitOrder = (e) => {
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


    // Keep the exact same order reference when retrying the same cart snapshot
    const isSameCart = Boolean(
      lastOrderMeta?.orderSnapshot?.orderRef &&
      lastOrderMeta?.cartSignature === currentCartSignature
    );
    const currentYear = new Date().getFullYear();
    const randomSuffix = Math.random().toString(36).substring(2, 7).toUpperCase();
    const orderRef = isSameCart
      ? lastOrderMeta.orderSnapshot.orderRef
      : `ARP-${currentYear}-${randomSuffix}`;

    const formattedDate = new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(new Date());

    const orderData = {
      orderRef,
      orderDate: formattedDate,
      customer: {
        name: formData.fullName.trim(),
        phone: localMobileNumber(formData.phone),
        email: formData.email.trim(),
        address: formData.address.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
        pincode: formData.pincode.trim()
      },
      items: cartItems.map((item) => ({ ...item })),
      subtotal
    };

    // Preserve cart so customers can go back, edit quantities, or reopen WhatsApp safely
    setLastOrderMeta({ orderSnapshot: orderData, cartSignature: currentCartSignature });
    setCompletedOrder(orderData);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleEditOrder = () => {
    setCompletedOrder(null);
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  };

  const handleStartNewOrder = () => {
    clearCart();
    clearCheckoutDraft();
    setLastOrderMeta(null);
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
          <ThermalReceipt
            order={completedOrder}
            onEditOrder={handleEditOrder}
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
              <span>Browse Products</span>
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
            <span>Back to Shopping Bag</span>
          </Link>
          <span className="checkout-step-badge">Step 2 of 2: Shipping &amp; Review</span>
        </div>

        <div className="checkout-header-block">
          <span className="section-kicker">Direct Artisan Checkout</span>
          <h1 className="checkout-page-title">Delivery Details &amp; Order Review</h1>
          <p className="checkout-page-subtitle">
            Provide your courier delivery destination. We do not ask for bank credentials or card details. Payment is completed securely via UPI QR through WhatsApp.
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
                    <h2 className="card-section-title">Delivery Address &amp; Contact</h2>
                    <p className="card-section-desc">Enter your accurate postal details for parcel dispatch.</p>
                  </div>
                </div>

                <div className="form-grid">
                  {/* Full Name */}
                  <div className={`form-field-wrap full-width ${formErrors.fullName ? 'has-error' : ''}`}>
                    <label htmlFor="fullName" className="field-label">
                      Full Name <span className="req">*</span>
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
                      Mobile Number (WhatsApp) <span className="req">*</span>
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
                      Email Address <span className="opt">(Optional)</span>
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
                      Delivery Street Address (House / Door / Locality) <span className="req">*</span>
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
                      City / Town <span className="req">*</span>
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
                      State <span className="req">*</span>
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
                      PIN Code <span className="req">*</span>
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

              {/* Payment Workflow Explanation Card */}
              <div className="checkout-card payment-policy-card">
                <div className="card-section-header">
                  <span className="section-num">2</span>
                  <div>
                    <h2 className="card-section-title">Payment on WhatsApp</h2>
                    <p className="card-section-desc">Pay by UPI after the shop confirms your total.</p>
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
                    Review your receipt and send it in WhatsApp. Aruna will confirm availability and the courier charge, then share the UPI QR. The shop dispatches your order after verifying payment.
                  </p>
                </div>
              </div>

              {/* Submit CTA Button */}
              <div className="checkout-submit-bar">
                <button
                  type="submit"
                  className="btn btn-primary btn-lg checkout-generate-btn"
                >
                  <CheckCircle2 size={18} />
                  <span>Review order receipt</span>
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Order Summary */}
          <div className="checkout-summary-column">
            <div className="order-summary-card">
              <div className="summary-header-row">
                <h2 className="summary-title">Order Summary ({totalItems} items)</h2>
                <Link to="/cart" className="edit-bag-inline-link">
                  <Pencil size={13} />
                  <span>Edit Bag</span>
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
                <span>Product Subtotal</span>
                <span className="summary-val bold-text">₹{subtotal}</span>
              </div>

              <div className="summary-row delivery-pending-row">
                <div className="delivery-label-group">
                  <Truck size={15} />
                  <span>Delivery Charge</span>
                </div>
                <span className="summary-val pending-pill">To be confirmed</span>
              </div>

              <div className="summary-divider"></div>

              <div className="summary-row grand-total-row">
                <span>Final Payable Amount</span>
                <span className="grand-total-val pending-note">To be confirmed by shop</span>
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
