import {useEffect,useState} from 'react';
import {BadgeCheck} from 'lucide-react';
import {useLocation} from 'react-router-dom';
import {usePreferences} from '../context/preferences';
import {supabase,isSupabaseConfigured} from '../lib/supabase';

export default function Reviews({id}) {
  const {hash}=useLocation();
  useEffect(()=>{
    if(hash==='#reviews') document.getElementById('reviews')?.scrollIntoView();
  },[id,hash]);
  return isSupabaseConfigured && <ReviewList key={id} id={id}/>;
}

function ReviewList({id}) {
  const {t}=usePreferences();
  const [data,setData]=useState(null);
  const [page,setPage]=useState({offset:0});
  useEffect(()=>{
    let active=true;
    supabase.rpc('read_reviews',{pid:id,start_at:page.offset}).then(({data,error})=>{
      if(active) setData(error || !Array.isArray(data?.rows) ? false : data);
    });
    return ()=>{active=false};
  },[id,page]);
  function load(offset){
    setData(null);
    setPage({offset});
  }
  return <section className="section-container" id="reviews">
    <div className="buyer-reviews">
      <h2>{t('Customer reviews','வாடிக்கையாளர் கருத்துகள்')}</h2>
      {data===null ? <p role="status">…</p> : !data ?
        <button className="store-action" onClick={()=>load(page.offset)}>{t('Retry loading reviews','மீண்டும் முயற்சிக்கவும்')}</button> :
        <>
          <p>{data.count ? <strong>★ {data.average} / 5 · {data.count} {t(data.count===1?'verified rating':'verified ratings','மதிப்பீடுகள்')}</strong> : t('No reviews yet.','இன்னும் கருத்துகள் இல்லை.')}</p>
          {data.rows.map((r,i)=><article key={r.created_at+i}>
            <header><strong aria-label={r.rating+' / 5'}>{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</strong>
              <span><BadgeCheck size={16}/> {t('Verified buyer','வாங்கியவர்')}</span>
              <time>{new Date(r.created_at).toLocaleDateString('en-IN')}</time>
            </header>
            <p>{r.body}</p>
          </article>)}
          {page.offset>0 && <button className="store-action" onClick={()=>load(page.offset-5)}>{t('Previous','முந்தைய')}</button>}
          {page.offset+5<data.count && <button className="store-action" onClick={()=>load(page.offset+5)}>{t('Next','அடுத்தது')}</button>}
        </>}
    </div>
  </section>;
}
