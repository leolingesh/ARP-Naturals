import {useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowUpRight,ZoomIn} from 'lucide-react';
import {usePreferences} from '../context/preferences';
import {useCatalog} from '../context/useCatalog';
import {tamilProduct} from '../data/tamil';
import {DEFAULT_FALLBACK_IMAGE} from '../config/images';
import FadeContent from '../components/reactbits/FadeContent';
import TiltedCard from '../components/reactbits/TiltedCard';
import {photoLabel} from '../lib/photoLabel';
import PhotoViewer from '../components/PhotoViewer';

export default function Gallery(){
  const {t,tamil}=usePreferences();
  const {products}=useCatalog();
  const [originals,setOriginals]=useState(false);
  const [open,setOpen]=useState(null);
  const photos=products.flatMap(p=>{
    const src=(p.images?.length?p.images:[p.image]).find(s=>s&&s!==DEFAULT_FALLBACK_IMAGE&&(!originals||!s.includes('/styled/')));
    return src?[{id:p.id,name:tamil?tamilProduct(p).name:p.name,src}]:[];
  });
  return <section className="section-container lookbook">
    <p className="section-kicker">ARP Naturals</p>
    <h1>{t('Product gallery','படத்தொகுப்பு')}</h1>
    <div className="photo-filter">{[false,true].map(flag=><button key={String(flag)} aria-pressed={flag===originals} onClick={()=>setOriginals(flag)}>
      {flag?t('Photos only','அசல் படங்கள்'):t('All products','அனைத்தும்')}</button>)}</div>
    <div className="photo-grid">{photos.map(({id,src,name},i)=>
      <FadeContent key={id+src} delay={(i%3)*60} blur={false}>
        <TiltedCard maxTilt={4}>
          <button className="photo-tile" aria-label={t('Enlarge ','பெரிதாக்கு ')+name} onClick={()=>setOpen(i)}>
            <img loading={i<4?'eager':'lazy'} src={src} alt={name}/>
            <span>{photoLabel(src,t)}</span><ZoomIn size={20}/>
          </button>
        </TiltedCard>
        <Link to={'/product/'+id}>{name}<ArrowUpRight size={19}/></Link>
      </FadeContent>)}</div>
    {open!==null&&photos[open]&&<PhotoViewer photos={photos} start={open} onClose={()=>setOpen(null)}/>}
  </section>
}
