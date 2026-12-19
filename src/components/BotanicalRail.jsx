import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SITE_ASSETS } from '../config/images';
import { usePreferences } from '../context/preferences';
import './BotanicalRail.css';

const covers = [
  [SITE_ASSETS.heroShowcase, 'Handmade essentials', 'கைவினைப் பொருட்கள்'],
  [SITE_ASSETS.heroRose, 'Floral soaps', 'மலர் சோப்புகள்'],
  [SITE_ASSETS.heroHerbal, 'Herbal hair oil', 'மூலிகைத் தலை எண்ணெய்'],
];

export default function BotanicalRail() {
  const { t } = usePreferences();
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const start = useRef(null);
  const dragged = useRef(false);
  const sleeves = useRef([]);

  function select(index, focus = false) {
    const next = (index + covers.length) % covers.length;
    setOpen(false);
    setActive(next);
    if (focus) sleeves.current[next].focus({ preventScroll: true });
  }

  return (
    <section className="botanical-rail" aria-label={t('Collection artwork', 'தொகுப்பின் விளக்கப்படங்கள்')}
      onKeyDown={event => {
        if (event.key === 'Escape') setOpen(false);
        if (['ArrowRight', 'ArrowLeft'].includes(event.key)) {
          event.preventDefault();
          select(active + (event.key === 'ArrowRight' ? 1 : -1), true);
        }
      }}>
      <div className="botanical-stage"
        onPointerDown={event => {
          dragged.current = false;
          start.current = event.clientX;
          event.target.setPointerCapture(event.pointerId);
        }}
        onPointerCancel={() => { start.current = null; }}
        onPointerUp={event => {
          if (start.current === null) return;
          const delta = event.clientX - start.current;
          start.current = null;
          if (Math.abs(delta) > 32) {
            dragged.current = true;
            select(active + (delta < 0 ? 1 : -1));
          }
        }}>
        {covers.map(([src, en, ta], index) => {
          const current = index === active;
          const side = current ? 'front' : index === (active + 1) % covers.length ? 'right' : 'left';
          return (
            <button key={src} className="botanical-sleeve" data-side={side}
              ref={node => { sleeves.current[index] = node; }}
              tabIndex={current ? 0 : -1}
              aria-expanded={current ? open : undefined}
              aria-label={t(en, ta) + (current ? t(' · Toggle record', ' · இசைத்தட்டைக் காட்டு அல்லது மறை') : '')}
              onClick={event => {
                if (event.detail && dragged.current) return;
                if (current) setOpen(!open);
                else select(index);
              }}>
              <span className="botanical-disc" aria-hidden="true">
                <img src={src} alt="" srcSet={index === 0 ? SITE_ASSETS.heroSmall + ' 768w, ' + src + ' 1536w' : undefined}
                  sizes="96px" />
              </span>
              <span className="botanical-art">
                <img src={src} alt="" fetchPriority={index === 0 ? 'high' : 'auto'}
                  srcSet={index === 0 ? SITE_ASSETS.heroSmall + ' 768w, ' + src + ' 1536w' : undefined}
                  sizes="(max-width: 700px) 82vw, 420px" />
              </span>
            </button>
          );
        })}
      </div>
      <div className="botanical-controls">
        <button aria-label={t('Previous cover', 'முந்தைய படம்')} onClick={() => select(active - 1)}><ChevronLeft size={19} /></button>
        <span aria-live="polite" aria-atomic="true">{t(covers[active][1], covers[active][2])}</span>
        <button aria-label={t('Next cover', 'அடுத்த படம்')} onClick={() => select(active + 1)}><ChevronRight size={19} /></button>
      </div>
    </section>
  );
}
