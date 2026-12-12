import {useCatalog} from '../context/useCatalog';
import {usePreferences} from '../context/preferences';

function Retry(){
  const {refresh}=useCatalog();
  const {t}=usePreferences();
  return <div className="catalog-notice" role="status">
    {t('Live prices and stock are unavailable.','விலை மற்றும் இருப்பு விவரங்கள் கிடைக்கவில்லை.')}
    <button className="store-action" onClick={refresh}>{t('Try again','மீண்டும் முயற்சிக்கவும்')}</button>
  </div>;
}

export function CatalogWarning(){
  const {ready,error}=useCatalog();
  return ready && error ? <Retry/> : null;
}

export function CatalogSection({children}){
  const {ready,error}=useCatalog();
  const {t}=usePreferences();
  if (ready) return children;
  if (error) return <Retry/>;
  return <div className="shop-skeleton" role="status" aria-label={t('Loading products','பொருட்கள் ஏற்றப்படுகின்றன')}>
    <i/><i/><i/>
  </div>;
}
