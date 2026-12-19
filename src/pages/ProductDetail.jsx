import Reviews from '../components/Reviews';
import {usePreferences} from '../context/preferences';
import { useCatalog } from '../context/useCatalog';
import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ShoppingBag,
  Sparkles,
  Check,
  Plus,
  Minus,
  AlertCircle
} from 'lucide-react';

import { useCart } from '../context/useCart';
import ProductCard from '../components/ProductCard';
import { buildWhatsAppUrl, LOCAL_WHATSAPP_NUMBER } from '../config/whatsapp.js';
import { DEFAULT_FALLBACK_IMAGE } from '../config/images.js';
import BlurText from '../components/reactbits/BlurText';
import AnimatedContent from '../components/reactbits/AnimatedContent';
import FadeContent from '../components/reactbits/FadeContent';
import Magnet from '../components/reactbits/Magnet';

function formatPackSize(weight) {
  return String(weight || '').replace(/(\d+)(ml|g)$/i, '$1 $2');
}

export default function ProductDetail() {
  const {t}=usePreferences();
  const { products: PRODUCTS } = useCatalog();
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  // Key per-product interactive state by `id` so switching sizes/products resets synchronously
  const [qtyState, setQtyState] = useState({ productId: id, value: 1 });
  const [tabState, setTabState] = useState({ productId: id, value: 'ingredients' });
  const [imageState, setImageState] = useState({ productId: id, index: 0 });
  const [justAdded, setJustAdded] = useState(false);
  const addedTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current) {
        clearTimeout(addedTimerRef.current);
      }
    };
  }, []);

  const product = PRODUCTS.find((p) => p.id === id);

  if (!product) {
    return (
      <div className="product-not-found-section">
        <div className="section-container">
          <div className="not-found-box">
            <h2>Product Not Found</h2>
            <p>The requested product does not exist in our catalog.</p>
            <Link to="/shop" className="btn btn-primary">
              Return to Shop
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isHairOil = product.productType === 'oil';
  const sizeVariants = product.variantGroup
    ? PRODUCTS.filter((p) => p.variantGroup === product.variantGroup)
    : [];

  const quantity = Math.min(qtyState.productId === id ? qtyState.value : 1, Math.max(1, product.stock ?? 99));
  const selectedImageIdx = imageState.productId === id ? imageState.index : 0;
  const rawTab = tabState.productId === id ? tabState.value : 'ingredients';
  const activeTab = isHairOil && rawTab === 'care' ? 'ingredients' : rawTab;

  const setQuantity = (updater) => {
    setQtyState((prev) => {
      const base = prev.productId === id ? prev.value : 1;
      const nextVal = typeof updater === 'function' ? updater(base) : updater;
      return { productId: id, value: Math.max(1, Math.min(99, product.stock ?? 99, nextVal)) };
    });
  };

  const setActiveTab = (tab) => {
    setTabState({ productId: id, value: tab });
  };

  const setSelectedImageIdx = (idx) => {
    setImageState({ productId: id, index: idx });
  };

  const otherProducts = PRODUCTS.filter((item) =>
    item.id !== product.id && (!product.variantGroup || item.variantGroup !== product.variantGroup)
  );
  const relatedProducts = [
    ...otherProducts.filter((item) => item.category === product.category),
    ...otherProducts.filter((item) => item.category !== product.category)
  ].slice(0, 4);

  const handleAddToCart = () => {
    const result = addToCart(product, quantity);
    if (result?.added > 0) {
      if (addedTimerRef.current) {
        clearTimeout(addedTimerRef.current);
      }
      setJustAdded(true);
      addedTimerRef.current = setTimeout(() => setJustAdded(false), 1500);
    }
  };

  const galleryImages =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : [product.image || DEFAULT_FALLBACK_IMAGE];
  const activeSrc = galleryImages[selectedImageIdx] || galleryImages[0] || DEFAULT_FALLBACK_IMAGE;

  return (
    <div className="product-detail-page">
      {/* Breadcrumb Bar */}
      <div className="detail-breadcrumb-bar">
        <div className="section-container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span className="crumb-sep">/</span>
            <Link to="/shop">Shop</Link>
            <span className="crumb-sep">/</span>
            <Link to={`/shop?category=${encodeURIComponent(product.category)}`}>
              {product.category}
            </Link>
            <span className="crumb-sep">/</span>
            <span className="crumb-current">{product.name}</span>
          </nav>
        </div>
      </div>

      {/* Main Product Section */}
      <section className="product-main-section">
        <div className="section-container">
          <div className="product-detail-layout">
            {/* Left: Product Image Showcase */}
            <div className="product-gallery-column">
              <AnimatedContent distance={20} duration={0.65}>
                <div className="product-main-image-wrap">
                  <img
                    src={activeSrc}
                    alt={product.name}
                    width={1000}
                    height={1000}
                    className="product-hero-image"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = DEFAULT_FALLBACK_IMAGE;
                    }}
                  />
                  {product.badge && (
                    <span className="detail-badge">
                      <Sparkles size={13} />
                      {product.badge}
                    </span>
                  )}
                </div>

                {galleryImages.length > 1 && (
                  <div className="product-thumbnail-strip" role="group" aria-label="Product photo gallery">
                    {galleryImages.map((imgSrc, idx) => (
                      <button
                        key={`${product.id}-${imgSrc}-${idx}`}
                        type="button"
                        onClick={() => setSelectedImageIdx(idx)}
                        className={`gallery-thumb-btn ${selectedImageIdx === idx ? 'active' : ''}`}
                        aria-label={`View photo ${idx + 1} of ${product.name}`}
                        aria-pressed={selectedImageIdx === idx}
                      >
                        <img
                          src={imgSrc}
                          alt={`${product.name} view ${idx + 1}`}
                          width={160}
                          height={160}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = DEFAULT_FALLBACK_IMAGE;
                          }}
                        />
                      </button>
                    ))}
                  </div>
                )}
              </AnimatedContent>

            </div>

            {/* Right: Product Details & Purchase Form */}
            <div className="product-info-column">
              <div className="product-header-meta">
                <span className="detail-category">{product.category}</span>
                <span className="detail-artisan-chip">Handmade by R. A. Aruna</span>
              </div>

              <h1 className="detail-product-title">
                <BlurText text={product.name} delay={50} animateBy="words" />
              </h1>
              {product.subtitle && (
                <FadeContent blur={true} duration={0.5} delay={100}>
                  <p className="detail-product-subtitle">{product.subtitle}</p>
                </FadeContent>
              )}

              {/* Size, Price, Quantity & Add to Cart Grouped Together */}
              <div className="detail-buy-box">
                <div className="detail-price-box">
                  <div className="detail-price-value">
                    <span className="currency">₹</span>
                    <span className="amount">{product.price}</span>
                  </div>
                  <span className="detail-weight-badge">{formatPackSize(product.weight)}</span>
                  <span className="tax-inclusive">Delivery confirmed on WhatsApp</span>
                </div>

                {sizeVariants.length > 1 && (
                  <div className="detail-size-selector">
                    <span className="size-selector-label" id="pack-size-label">
                      Select Size:
                    </span>
                    <div className="size-options-group" role="radiogroup" aria-labelledby="pack-size-label">
                      {sizeVariants.map((variant, index) => {
                        const isSelected = variant.id === product.id;
                        return (
                          <button
                            key={variant.id}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            tabIndex={isSelected ? 0 : -1}
                            onKeyDown={(event) => {
                              const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
                              if (!step) return;
                              event.preventDefault();
                              const next = (index + step + sizeVariants.length) % sizeVariants.length;
                              const button = event.currentTarget.parentElement.children[next];
                              button.focus();
                              button.click();
                            }}
                            onClick={() => {
                              if (!isSelected) {
                                setJustAdded(false);
                                navigate(`/product/${variant.id}`, { state: { keepScroll: true } });
                              }
                            }}
                            className={`size-option-btn ${isSelected ? 'active' : ''}`}
                          >
                            <span className="size-option-weight">{formatPackSize(variant.weight)}</span>
                            <span className="size-option-price">₹{variant.price}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {product.stock===0 && <div className="availability-note">
                  <p>{t('Currently out of stock. Ask the shop when this item will be available.','தற்போது இருப்பு இல்லை. மீண்டும் எப்போது கிடைக்கும் எனக் கடையிடம் கேட்கலாம்.')}</p>
                  <a className="store-action" target="_blank" rel="noopener noreferrer" href={buildWhatsAppUrl(
                    t('Hello, when will '+product.name+' ('+product.weight+') be available?',
                      'வணக்கம், '+product.name+' ('+product.weight+') எப்போது கிடைக்கும்?')
                  )}>{t('Ask on WhatsApp','WhatsApp மூலம் கேட்கவும்')}</a>
                </div>}
                <div className="purchase-action-area">
                  <div className="quantity-control-group" hidden={product.stock===0}>
                    <span className="quantity-label">{t('Quantity','அளவு')}</span>
                    <div className="quantity-stepper">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        disabled={quantity <= 1}
                        aria-label="Decrease quantity"
                        className="qty-btn"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="qty-value">{quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                        disabled={quantity >= Math.min(99, product.stock ?? 99)}
                        aria-label="Increase quantity"
                        className="qty-btn"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>

                  <Magnet magnetStrength={0.18} activeRadius={60}>
                    <button
                      type="button"
                      className={`btn btn-primary add-to-bag-btn ${justAdded ? 'btn-added-state' : ''}`}
                      disabled={product.stock === 0} onClick={handleAddToCart}
                    >
                      {justAdded ? <Check size={18} /> : <ShoppingBag size={18} />}
                      <span>{product.stock === 0 ? t('Out of stock','இருப்பு இல்லை') : justAdded ? t('Added to Bag!','சேர்க்கப்பட்டது') : `${t('Add to Cart','பையில் சேர்')} – ₹${(product.price * quantity).toFixed(2)}`}</span>
                    </button>
                  </Magnet>
                </div>
              </div>

              {/* Description */}
              <FadeContent blur={false} duration={0.6}>
                {product.stock != null && <p>{product.stock} units available</p>}
                <p className="detail-description">{product.description}</p>
              </FadeContent>

              {/* Quick Characteristics (Product-type specific) */}
              <div className="specs-card">
                {isHairOil ? (
                  <>
                    <div className="spec-row">
                      <span className="spec-label">Formulation:</span>
                      <span className="spec-value">Traditional native herbal hair oil infusion</span>
                    </div>
                    <div className="spec-row">
                      <span className="spec-label">Use Focus:</span>
                      <span className="spec-value">Scalp conditioning &amp; hair root nourishment</span>
                    </div>
                    <div className="spec-row">
                      <span className="spec-label">Artisan Batch:</span>
                      <span className="spec-value">Handcrafted by R. A. Aruna</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="spec-row">
                      <span className="spec-label">Suitability:</span>
                      <span className="spec-value">Suitable for daily family cleansing (patch-test advised)</span>
                    </div>
                    <div className="spec-row">
                      <span className="spec-label">Scent Profile:</span>
                      <span className="spec-value">Pure native herbs &amp; botanical oil infusions</span>
                    </div>
                    <div className="spec-row">
                      <span className="spec-label">Artisan Batch:</span>
                      <span className="spec-value">Handcrafted by R. A. Aruna</span>
                    </div>
                  </>
                )}
              </div>

              {/* Custom Soap Formulations Notice (Only shown for soaps) */}
              {!isHairOil && (
                <div className="detail-sample-notice">
                  <p>
                    <strong>Custom Soap Formulations:</strong> All customized soaps available for an extra <strong>Rs. 10</strong>. Chat directly with R. A. Aruna at{' '}
                    <a
                      href={buildWhatsAppUrl('Hello R. A. Aruna, I would like to inquire about a customized soap.')}
                      target="_blank"
                      rel="noreferrer"
                      style={{ textDecoration: 'underline', fontWeight: 600 }}
                    >
                      {LOCAL_WHATSAPP_NUMBER}
                    </a>
                    .
                  </p>
                </div>
              )}

              {/* Precaution Warning */}
              <div className="detail-precaution-callout">
                <AlertCircle size={16} className="callout-icon" />
                {isHairOil ? (
                  <p>
                    <strong>Patch Test Advised:</strong> Handcrafted herbal hair oil formulated with native botanicals. Test on a small area before full use. Not intended to diagnose, treat, or cure medical scalp conditions.
                  </p>
                ) : (
                  <p>
                    <strong>Skin Precaution:</strong> Handcrafted cosmetic cleansing product. As with all herbal formulations, test on a small area of the inner arm before full use. Not intended to diagnose, treat, or cure medical skin conditions.
                  </p>
                )}
              </div>

              {/* Accordion / Tabs: Ingredients, Benefits, and (for soaps only) Soap Care Guide */}
              <div className="detail-tabs-section">
                <div className="tabs-header">
                  <button
                    type="button"
                    className={`tab-btn ${activeTab === 'ingredients' ? 'active' : ''}`}
                    onClick={() => setActiveTab('ingredients')}
                  >
                    Natural Ingredients
                  </button>
                  <button
                    type="button"
                    className={`tab-btn ${activeTab === 'benefits' ? 'active' : ''}`}
                    onClick={() => setActiveTab('benefits')}
                  >
                    Key Benefits
                  </button>
                  {!isHairOil && (
                    <button
                      type="button"
                      className={`tab-btn ${activeTab === 'care' ? 'active' : ''}`}
                      onClick={() => setActiveTab('care')}
                    >
                      Soap Care Guide
                    </button>
                  )}
                </div>

                <div className="tab-content-panel">
                  {activeTab === 'ingredients' && (
                    <FadeContent blur={true} duration={0.4} className="ingredients-tab">
                      <p className="tab-intro">
                        {isHairOil
                          ? 'Handcrafted in small batches using traditional native herb infusions and pure cold-pressed base oils:'
                          : 'Handcrafted in small batches using traditional soap-making methods and pure plant oils:'}
                      </p>
                      <ul className="ingredients-list">
                        {product.ingredients.map((ing, idx) => (
                          <li key={idx} className="ingredient-item">
                            <span className="bullet-leaf">🌿</span>
                            <span>{ing}</span>
                          </li>
                        ))}
                      </ul>
                      <p className="tab-note">
                        {isHairOil
                          ? '* 100% natural and handmade without mineral oils or synthetic fragrances.'
                          : '* Free from harsh synthetic petrochemical detergents, parabens, and artificial fragrances.'}
                      </p>
                    </FadeContent>
                  )}

                  {activeTab === 'benefits' && (
                    <FadeContent blur={true} duration={0.4} className="benefits-tab">
                      <ul className="benefits-list">
                        {product.benefits.map((b, idx) => (
                          <li key={idx} className="benefit-item">
                            <Check size={18} className="check-icon" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </FadeContent>
                  )}

                  {!isHairOil && activeTab === 'care' && (
                    <FadeContent blur={true} duration={0.4} className="care-tab">
                      <p className="care-tip">
                        <strong>To make your handcrafted bar last longer:</strong>
                      </p>
                      <ul className="care-points">
                        <li>
                          Store on a free-draining soap dish between washes so excess moisture can drain away.
                        </li>
                        <li>
                          Keep the bar away from standing water or continuous shower spray.
                        </li>
                        <li>
                          Allowing natural air circulation around the bar keeps it firm and extends its life.
                        </li>
                      </ul>
                    </FadeContent>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Reviews id={id}/>
      {/* Related Products Section */}
      <section className="related-products-section">
        <div className="section-container">
          <AnimatedContent distance={20} duration={0.6}>
            <div className="section-header-centered">
              <h2 className="section-heading">You might also like</h2>
            </div>
          </AnimatedContent>

          <div className="products-grid">
            {relatedProducts.map((p, idx) => (
              <AnimatedContent key={p.id} distance={20} delay={idx * 80} duration={0.5}>
                <ProductCard product={p} />
              </AnimatedContent>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
