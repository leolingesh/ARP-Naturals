import {useEffect,useRef,useState} from 'react';
import {ChevronLeft,ChevronRight,X,ZoomIn,ZoomOut} from 'lucide-react';
import {usePreferences} from '../context/preferences';
import {photoLabel} from '../lib/photoLabel';


export default function PhotoViewer({photos,start,onClose}){
  const {t}=usePreferences();
  const dialog=useRef(null),touch=useRef(null);
  const [index,setIndex]=useState(start);
  const [zoom,setZoom]=useState(false);
  const current=photos[index];
  useEffect(()=>{
    const el=dialog.current,old=document.body.style.overflow;
    el.showModal();
    document.body.style.overflow='hidden';
    return ()=>{el.close();document.body.style.overflow=old};
  },[]);
  function step(delta){
    setZoom(false);
    setIndex(i=>(i+delta+photos.length)%photos.length);
  }
  const label=zoom?t('Zoom out','சிறிதாக்கு'):t('Zoom in','பெரிதாக்கு');
  return <dialog ref={dialog} className="photo-dialog" aria-label={current.name} onCancel={onClose}
    onKeyDown={e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)}}>
    <header><span aria-live="polite">{index+1} / {photos.length} · {photoLabel(current.src,t)}</span>
      <button onClick={()=>setZoom(!zoom)} aria-label={label}>{zoom?<ZoomOut/>:<ZoomIn/>}</button>
      <button onClick={onClose} aria-label={t('Close','மூடு')}><X/></button></header>
    <div key={index} className={'photo-pan'+(zoom?' enlarged':'')}
      onTouchStart={e=>{touch.current=e.touches.length===1?e.touches[0]:null}}
      onTouchEnd={e=>{
        const a=touch.current,b=e.changedTouches[0];
        if(!a||zoom)return;
        const dx=a.clientX-b.clientX;
        if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(a.clientY-b.clientY))step(Math.sign(dx));
      }}>
      <button aria-label={label} onClick={e=>{
        const pane=e.currentTarget.parentElement,rect=pane.getBoundingClientRect();
        const x=e.detail?e.clientX-rect.left:rect.width/2,y=e.detail?e.clientY-rect.top:rect.height/2;
        setZoom(!zoom);
        requestAnimationFrame(()=>pane.scrollTo(zoom?0:x,zoom?0:y));
      }}><img src={current.src} alt={current.name} draggable="false"/></button>
    </div>
    <footer>
      {photos.length>1&&<button onClick={()=>step(-1)} aria-label={t('Previous','முந்தைய படம்')}><ChevronLeft/></button>}
      <strong>{current.name}</strong>
      {photos.length>1&&<button onClick={()=>step(1)} aria-label={t('Next','அடுத்த படம்')}><ChevronRight/></button>}
    </footer>
  </dialog>
}
