import {tamilCreations,label,searchTamil,tamilProduct} from '../data/tamil';
import {usePreferences} from '../context/preferences';
import { useCatalog } from '../context/useCatalog';
import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Sparkles, X, RotateCcw, MessageCircle } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { CATEGORIES, CUSTOM_CREATIONS } from '../data/products';
import { buildWhatsAppUrl } from '../config/whatsapp.js';
import BlurText from '../components/reactbits/BlurText';
import AnimatedContent from '../components/reactbits/AnimatedContent';
import FadeContent from '../components/reactbits/FadeContent';
import ShinyText from '../components/reactbits/ShinyText';

export default function Shop() {
  const {t,tamil,wishlist}=usePreferences();
  const { products: PRODUCTS } = useCatalog();
  const [searchParams, setSearchParams] = useSearchParams();

  const savedOnly=searchParams.get('saved')==='1';
  const searchInput = searchParams.get('q') || '';
  const categoryParam = searchParams.get('category');
  const selectedCategory = CATEGORIES.includes(categoryParam) ? categoryParam : 'All';
  const sortParam = searchParams.get('sort');
  const sortBy = ['price-low', 'price-high', 'name'].includes(sortParam) ? sortParam : 'featured';

  function updateFilter(key, value) {
    const nextParams = new URLSearchParams(searchParams);
    if (value) nextParams.set(key, value);
    else nextParams.delete(key);
    setSearchParams(nextParams, { replace: true });
  }

  const handleClearFilters = () => setSearchParams({}, { replace: true });

  // Robust, safe product filtering and sorting with complete guardrails
  const filteredProducts = useMemo(() => {
    // Trim leading/trailing whitespace and convert to lowercase for case-insensitive search
    const cleanQuery = (searchInput || '').trim().toLowerCase();

    return PRODUCTS.filter((item) => {
      if (!item || typeof item !== 'object') return false;

      if(savedOnly && !wishlist.includes(item.id)) return false;
      // 1. Category check
      const itemCat = typeof item.category === 'string' ? item.category : '';
      const matchesCategory = selectedCategory === 'All' || itemCat.toLowerCase() === selectedCategory.toLowerCase();
      if (!matchesCategory) return false;

      // 2. If query is empty, product matches the selected category
      if (!cleanQuery) return true;

      // Support multi-word queries (e.g. "three layer", "hair oil", "neem tulsi")
      const queryWords = cleanQuery.split(/\s+/).filter(Boolean);

      // Collect all searchable textual fields from the product safely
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

      // Product matches if EVERY search word appears in at least one searchable field
      const matchesSearch = queryWords.every((word) =>
        searchFields.some((field) => field.includes(word))
      );

      return matchesSearch;
    }).sort((a, b) => {
      if (!a || !b) return 0;
      if (sortBy === 'price-low') return (Number(a.price) || 0) - (Number(b.price) || 0);
      if (sortBy === 'price-high') return (Number(b.price) || 0) - (Number(a.price) || 0);
      if (sortBy === 'name') return tamil?tamilProduct(a).name.localeCompare(tamilProduct(b).name,'ta'):(a.name || '').localeCompare(b.name || '');
      return 0; // Default catalog order
    });
  }, [selectedCategory, searchInput, sortBy, PRODUCTS, savedOnly, wishlist, tamil]);

  const hasActiveFilters = savedOnly || selectedCategory !== 'All' || (searchInput || '').trim() !== '' || sortBy !== 'featured';

  return (
    <div className="shop-page">
      {/* Shop Header Banner */}
      <section className="shop-hero-banner">
        <div className="section-container">
          <div className="shop-banner-content">
            <span className="section-kicker">
              <ShinyText text={t("Original Rate Chart & Catalog","விலைப்பட்டியல் மற்றும் பொருட்கள்")} speed={4} />
            </span>
            <h1 className="shop-banner-title">
              <BlurText text={savedOnly?t('Wishlist','விருப்பங்கள்'):t("ARP Natural's Homemade Products","ARP இயற்கைப் பொருட்கள்")} delay={60} animateBy="words" />
            </h1>
            <FadeContent blur={true} duration={0.7} delay={150}>
              <p className="shop-banner-desc">
                {savedOnly?t('Saved on this device.','இந்தச் சாதனத்தில் சேமிக்கப்பட்டவை.'):t('Handmade soaps and herbal hair oils. Custom soaps cost ₹10 extra.','கைவினை சோப்புகள் மற்றும் மூலிகை எண்ணெய்கள். தனிப்பயன் சோப்புக்கு ₹10 கூடுதல்.')}
              </p>
            </FadeContent>
          </div>
        </div>
      </section>

      {/* Main Shop Interface */}
      <section className="shop-main-section">
        <div className="section-container">
          {/* Controls Bar: Search & Sort */}
          <div className="shop-controls-bar">
            {/* Search Input */}
            <div className="shop-search-field">
              <Search size={18} className="shop-search-icon" />
              <input
                type="text"
                value={searchInput}
                onChange={(event) => updateFilter('q', event.target.value)}
                placeholder={t('Search products or ingredients','பொருட்களைத் தேடுங்கள்')}
                className="shop-search-input"
                aria-label={t("Search soaps","சோப்புகளைத் தேடு")}
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => updateFilter('q', '')}
                  className="shop-clear-input"
                  aria-label={t("Clear search input","தேடலை அழி")}
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Sort Dropdown */}
            <div className="shop-sort-wrap">
              <label htmlFor="shop-sort-select" className="sort-label">
                <SlidersHorizontal size={15} />
                <span>{t('Sort by:','வரிசை')}</span>
              </label>
              <select
                id="shop-sort-select"
                value={sortBy}
                onChange={(event) => updateFilter('sort', event.target.value === 'featured' ? '' : event.target.value)}
                className="shop-sort-select"
              >
                <option value="featured">{t('Featured Collection','சிறப்பு பொருட்கள்')}</option>
                <option value="price-low">{t('Price: Low to High','விலை குறைவிலிருந்து அதிகம்')}</option>
                <option value="price-high">{t('Price: High to Low','விலை அதிகத்திலிருந்து குறைவு')}</option>
                <option value="name">{t('Alphabetical (A-Z)','அகர வரிசை')}</option>
              </select>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="category-tabs-container">
            <div className="category-tabs-scroll">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={selectedCategory === cat}
                  onClick={() => updateFilter('category', cat === 'All' ? '' : cat)}
                  className={`category-tab-btn ${selectedCategory === cat ? 'active' : ''}`}
                >
                  {t(cat,label(cat))}
                </button>
              ))}
            </div>
          </div>

          {/* Active Filters Summary & Count */}
          <div className="shop-status-row">
            <div className="products-count-label">
              {t("Showing","காட்டப்படுபவை")} <strong>{filteredProducts.length}</strong> {t("of","/")} {PRODUCTS.length} {t("botanical products","பொருட்கள்")}
              {selectedCategory !== 'All' && <span> {t("in","வகை")} <em>&quot;{t(selectedCategory,label(selectedCategory))}&quot;</em></span>}
              {searchInput.trim() && <span> {t("matching","தேடல்")} <em>&quot;{searchInput.trim()}&quot;</em></span>}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="reset-filters-btn"
              >
                <RotateCcw size={14} />
                <span>{t("Reset Filters","வடிகட்டிகளை நீக்கு")}</span>
              </button>
            )}
          </div>

          {/* Products Grid or Empty State */}
          {filteredProducts.length > 0 ? (
            <div className="products-grid">
              {filteredProducts.map((product, idx) => (
                <AnimatedContent key={product.id || `prod-${product.sNo}`} distance={20} delay={Math.min(idx * 40, 300)} duration={0.5}>
                  <ProductCard product={product} />
                </AnimatedContent>
              ))}
            </div>
          ) : (
            <FadeContent blur={true} duration={0.5} className="shop-empty-state">
              <div className="empty-icon-wrap">
                <Sparkles size={40} />
              </div>
              <h3 className="empty-title">{savedOnly?t('No matching saved products','பொருத்தமான பொருட்கள் இல்லை'):t('No matching products','பொருட்கள் இல்லை')}</h3>
              <p className="empty-desc">
                {t("We couldn't find any soaps or products matching \"","பொருந்தும் பொருள் இல்லை. தேடல் “")}{searchInput}{t("\" in the \"","” · வகை “")}{t(selectedCategory,label(selectedCategory))}{t("\" collection. Try checking your spelling, using broader keywords, or clearing your filters.","”. வேறு சொல்லை முயலுங்கள் அல்லது வடிகட்டிகளை நீக்குங்கள்.")}
              </p>
              <button
                type="button"
                onClick={handleClearFilters}
                className="btn btn-primary"
              >
                {t("View All","அனைத்தையும் காண்க")} {PRODUCTS.length} {t("Products","பொருட்கள்")}
              </button>
            </FadeContent>
          )}

          {/* Custom & Studio Creations */}
          <div className="shop-custom-creations">
            <div className="shop-custom-header">
              <span className="section-kicker">{t("Specialty & Layered Batches","சிறப்பு மற்றும் அடுக்குச் சோப்புகள்")}</span>
              <h2 className="section-heading">{t("Custom & Studio Creations","தனிப்பயன் சிறப்புத் தயாரிப்புகள்")}</h2>
              <p className="section-subtext">
                {t("Special small-batch herbal, floral, and multi-layer soaps along with herbal powders and facial care crafted on request. Tap below to enquire or order directly on WhatsApp.","மூலிகை, மலர், அடுக்குச் சோப்புகள், மூலிகைப் பொடிகள் மற்றும் முகப் பராமரிப்புப் பொருட்களை வாட்ஸ்அப்பில் கேட்கலாம்.")}
              </p>
            </div>
            <div className="custom-creations-grid">
              {t(CUSTOM_CREATIONS,tamilCreations).map((item) => (
                <article key={item.id} className="creation-card">
                  <div className="creation-img-wrap">
                    <img src={item.image} alt={item.name} loading="lazy" />
                    <span className="creation-tag">{item.tag}</span>
                  </div>
                  <div className="creation-body">
                    <h3 className="creation-title">{item.name}</h3>
                    <p className="creation-subtitle">{item.subtitle}</p>
                    <a
                      href={buildWhatsAppUrl(`Hello R. A. Aruna, I would like to inquire about ${item.name}.`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="creation-enquire-link"
                    >
                      <MessageCircle size={15} />
                      <span>{t("Enquire on WhatsApp","வாட்ஸ்அப்பில் கேளுங்கள்")}</span>
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Sample Catalog Disclaimer Bar */}
          <div className="shop-sample-disclaimer">
            <p>
              * <strong>{t("Catalog Information:","பொருள் விவரங்கள்")}</strong> {t("Check pack sizes and current prices before ordering. For custom soaps, contact the shop on WhatsApp. Customization costs ₹10 extra per bar.","ஆர்டர் செய்யும் முன் அளவையும் விலையையும் சரிபாருங்கள். தனிப்பயன் சோப்புக்கு வாட்ஸ்அப்பில் தொடர்புகொள்ளுங்கள். ஒன்றுக்கு ₹10 கூடுதல்.")}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
