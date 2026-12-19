import {tamilProduct} from '../data/tamil';
import {usePreferences} from '../context/preferences';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Sparkles, Check, Heart } from 'lucide-react';
import { useCart } from '../context/useCart';
import TiltedCard from './reactbits/TiltedCard';
import Magnet from './reactbits/Magnet';

export default function ProductCard({ product: source }) {
  const {t,tamil,wishlist,toggle}=usePreferences();
  const { addToCart } = useCart();
  const [addedAnim, setAddedAnim] = useState(false);

  const product=tamil && source?tamilProduct(source):source;
  if (!product || typeof product !== 'object') {
    return null;
  }

  const id = product.id || `prod-${product.sNo || 'item'}`;
  const name = product.name || 'Handmade Natural Soap';
  const category = product.category || 'Natural Soap';
  const image = product.image || '/images/products/soap-fallback.svg';
  const price = typeof product.price === 'number' ? product.price : 0;
  const weight = product.weight || '100g';
  const subtitle = product.subtitle || '';
  const badge = product.badge;

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!addToCart(source, 1).added) return;
    setAddedAnim(true);
    setTimeout(() => setAddedAnim(false), 1400);
  };

  return (
    <TiltedCard maxTilt={5} perspective={1000} scale={1.01} showGlare={true} className="product-card-tilt-container">
      <article className={`product-card ${addedAnim ? 'is-just-added' : ''}`} data-category={category}>
        <div className="product-image-wrapper">
          <Link to={`/product/${id}`} className="product-photo-link">
          <img
            src={image}
            alt={name}
            width={1000}
            height={1000}
            className="product-image"
            loading="lazy"
            decoding="async"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/images/products/soap-fallback.svg';
            }}
          />
          </Link>
          <button className="save-product" type="button" onClick={()=>toggle(id)} aria-pressed={wishlist.includes(id)} aria-label={t('Save ','சேமி ')+name}>
            <Heart size={18} fill={wishlist.includes(id)?'currentColor':'none'}/>
          </button>
          {badge && (
            <span className="product-badge">
              <Sparkles size={12} className="badge-icon" />
              {badge}
            </span>
          )}
          <div className="product-overlay-actions">
            <Magnet magnetStrength={0.2} activeRadius={50}>
              <button
                type="button"
                className={`quick-add-btn ${addedAnim ? 'btn-added-state' : ''}`}
                disabled={product.stock === 0} onClick={handleQuickAdd}
                aria-label={t(`Quick add ${name} to shopping bag`,name+' பையில் சேர்')}
              >
                {addedAnim ? <Check size={16} /> : <ShoppingBag size={16} />}
                <span>{product.stock === 0 ? t('Out of stock','இருப்பு இல்லை') : addedAnim ? t('Added!','சேர்த்தோம்') : t('Add to Bag','சேர்க்க')}</span>
              </button>
            </Magnet>
          </div>
        </div>

        <div className="product-info">
          <div className="product-meta-row">
            <span className="product-category">{category}</span>
            <span className="product-artisan-chip">{weight}</span>
          </div>

          <h3 className="product-title">
            <Link to={`/product/${id}`}>{name}</Link>
          </h3>

          {subtitle && <p className="product-subtitle">{subtitle}</p>}

          <div className="product-footer-row">
            <div className="product-price-block">
              <span className="product-currency">₹</span>
              <span className="product-price">{price}</span>
              <span className="product-weight">/ {weight}</span>
            </div>

            <button
              type="button"
              className={`mobile-quick-add-btn ${addedAnim ? 'btn-added-state' : ''}`}
              disabled={product.stock === 0} onClick={handleQuickAdd}
              aria-label={`Add ${name} to cart`}
            >
              {addedAnim ? <Check size={15} /> : <ShoppingBag size={15} />}
              <span>{product.stock === 0 ? t('Out of stock','இருப்பு இல்லை') : addedAnim ? t('Added','சேர்த்தோம்') : t('Add to Cart','சேர்க்க')}</span>
            </button>
          </div>
        </div>
      </article>
    </TiltedCard>
  );
}
