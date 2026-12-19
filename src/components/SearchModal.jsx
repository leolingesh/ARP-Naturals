import {usePreferences} from '../context/preferences';
import {label,searchTamil,tamilProduct} from '../data/tamil';
import { useCatalog } from '../context/useCatalog';
import useModalFocus from './useModalFocus';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight, Sparkles } from 'lucide-react';
import { useCart } from '../context/useCart';
import { CATEGORIES } from '../data/products';

const POPULAR_SEARCHES = [
  'Rice Water',
  'Aavaram Poo',
  'Athimaduram',
  'Goat Milk',
  'Papaya',
  'Neem',
  'Hair Growth Oil'
];

export default function SearchModal() {
  const {t}=usePreferences();
  const { products: PRODUCTS } = useCatalog();
  const { isSearchOpen, closeSearch } = useCart();
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();
  const handleClose = () => {
    setSearchTerm('');
    closeSearch();
  };
  const dialogRef = useModalFocus(isSearchOpen, handleClose);

  if (!isSearchOpen) return null;

  const cleanQuery = searchTerm.trim().toLowerCase();
  const results = cleanQuery
    ? PRODUCTS.filter((item) => {
        if (!item || typeof item !== 'object') return false;
        const queryWords = cleanQuery.split(/\s+/).filter(Boolean);

        const searchFields = [
          ...searchTamil(item),
          item.name,
          item.subtitle,
          item.description,
          item.category,
          item.weight,
          item.sNo !== undefined ? String(item.sNo) : '',
          ...(Array.isArray(item.ingredients) ? item.ingredients : []),
          ...(Array.isArray(item.benefits) ? item.benefits : [])
        ]
          .filter((field) => typeof field === 'string' && field.length > 0)
          .map((field) => field.toLowerCase());

        return queryWords.every((word) =>
          searchFields.some((field) => field.includes(word))
        );
      }).slice(0, 8)
    : [];

  const handleSelectProduct = (productId) => {
    handleClose();
    navigate(`/product/${productId}`);
  };

  const handleCategorySearch = (catName) => {
    handleClose();
    navigate(`/shop?category=${encodeURIComponent(catName)}`);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    if (q) {
      handleClose();
      navigate(`/shop?q=${encodeURIComponent(q)}`);
    }
  };

  return (
    <div className="search-modal-backdrop" onClick={() => handleClose()}>
      <div
        className="search-modal"
        ref={dialogRef}
        role="dialog"
        aria-label={t("Search ARP Natural's products","பொருட்களைத் தேடு")}
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="search-modal-header">
          <form onSubmit={handleSearchSubmit} className="search-form">
            <Search className="search-icon" size={20} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t("Search soaps, herbs, or hair oil (e.g. rice water, neem)...","சோப்பு, மூலிகை, தலை எண்ணெய் தேடுங்கள்")}
              className="search-input"
              aria-label={t("Search query","தேடல்")}
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="search-clear-btn"
                aria-label={t("Clear search query","தேடலை அழி")}
              >
                <X size={18} />
              </button>
            )}
          </form>
          <button
            type="button"
            onClick={() => handleClose()}
            className="search-close-btn"
            aria-label={t("Close search","தேடலை மூடு")}
          >
            <X size={22} />
          </button>
        </div>

        {/* Quick Suggestion Tags */}
        <div className="quick-tags-container">
          <span className="quick-tags-title">{t("Popular searches:","பிரபலமான தேடல்கள்")}</span>
          {POPULAR_SEARCHES.map((tag) => (
            <button
              key={tag}
              type="button"
              className="quick-tag-chip"
              onClick={() => setSearchTerm(t(tag,label(tag)))}
            >
              {t(tag,label(tag))}
            </button>
          ))}
        </div>

        {/* Search Results */}
        <div className="search-results-area">
          {cleanQuery ? (
            results.length > 0 ? (
              <div className="search-results-grid">
                {results.map(p=>t(p,tamilProduct(p))).map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    className="search-result-item"
                    onClick={() => handleSelectProduct(product.id)}
                  >
                    <img
                      src={product.image || '/images/products/soap-fallback.svg'}
                      alt={product.name}
                      width={120}
                      height={120}
                      className="search-result-thumb"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/images/products/soap-fallback.svg';
                      }}
                    />
                    <div className="search-result-info">
                      <div className="search-result-cat">{product.category}</div>
                      <h4 className="search-result-title">{product.name}</h4>
                      <p className="search-result-subtitle">{product.subtitle}</p>
                      <span className="search-result-price">₹{product.price} • {product.weight}</span>
                    </div>
                    <ArrowRight size={18} className="search-arrow-icon" />
                  </button>
                ))}

                <button
                  type="button"
                  className="view-all-results-btn"
                  onClick={handleSearchSubmit}
                >
                  <span>{t("View all results for \"","எல்லா முடிவுகளையும் காண்க “")}{searchTerm.trim()}{t("\" in Shop","”")}</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            ) : (
              <div className="search-no-results">
                <p>{t("No products found matching \"","பொருந்தும் பொருள் இல்லை “")}<strong>{searchTerm.trim()}</strong>{t("\".","”.")}</p>
                <p className="no-results-hint">
                  {t("Try searching for ingredients like","இவற்றைத் தேடுங்கள்")} <em>{t("rice water","அரிசி நீர்")}</em>, <em>{t("aavaram poo","ஆவாரம்பூ")}</em>, <em>{t("papaya","பப்பாளி")}</em>{t(", or","அல்லது")} <em>{t("hair oil","தலை எண்ணெய்")}</em>.
                </p>
              </div>
            )
          ) : (
            <div className="search-categories-prompt">
              <span className="prompt-label">{t("Or explore by collection:","வகைப்படி தேடுங்கள்")}</span>
              <div className="category-chips">
                {CATEGORIES.filter((cat) => cat !== 'All').map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className="category-chip-btn"
                    onClick={() => handleCategorySearch(cat)}
                  >
                    <Sparkles size={14} />
                    <span>{t(cat,label(cat))}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
