import {useEffect,useState} from 'react';
import {Star, BadgeCheck} from 'lucide-react';
import {Link,useLocation} from 'react-router-dom';
import {useAuth} from '../context/useAuth';
import {usePreferences} from '../context/preferences';
import {supabase,isSupabaseConfigured} from '../lib/supabase';

export default function Reviews({id}) {
  const {user}=useAuth();
  const {hash}=useLocation();
  useEffect(()=>{
    if(hash==='#reviews') document.getElementById('reviews')?.scrollIntoView();
  },[id,hash]);
  return isSupabaseConfigured && <ReviewList key={id+':'+user?.id} id={id} user={user}/>;
}

function ReviewList({id,user}) {
  const {t}=usePreferences();
  const [data,setData]=useState(null);
  const [page,setPage]=useState({offset:0});
  const [rating,setRating]=useState(0);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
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
  async function submit(e){
    e.preventDefault();
    const body=e.currentTarget.elements.body.value.trim();
    if(!body || !rating || busy) return;
    setBusy(true);
    setMessage('');
    try {
      const {error}=await supabase.from('product_reviews').insert({product_id:id,rating,body});
      if(!error || error.code==='23505') load(0);
      else throw error;
    } catch {
      setMessage(t('Review could not be saved. Please try again.','மீண்டும் முயற்சிக்கவும்.'));
    } finally {setBusy(false)}
  }
  return <section className="section-container" id="reviews">
    <div className="buyer-reviews">
      <h2>{t('Customer reviews','வாடிக்கையாளர் கருத்துகள்')}</h2>
      {data===null ? <p role="status">…</p> : !data ?
        <button className="store-action" onClick={()=>load(page.offset)}>{t('Retry loading reviews','மீண்டும் முயற்சிக்கவும்')}</button> :
        <>
          <p>{data.count ? <strong>★ {data.average} / 5 · {data.count} {t(data.count===1?'verified rating':'verified ratings','மதிப்பீடுகள்')}</strong> : t('No reviews yet.','இன்னும் கருத்துகள் இல்லை.')}</p>
          {!user ? <Link to="/account" className="store-action">{t('Sign in to review a purchase','மதிப்பிட உள்நுழைக')}</Link> :
          data.mine ? <p role="status">{t('Thanks for sharing your review.','உங்கள் கருத்துக்கு நன்றி.')}</p> :
          !data.eligible ? <p>{t('You can review this product after delivery.','டெலிவரிக்குப் பிறகு மதிப்பிடலாம்.')}</p> :
          <form onSubmit={submit}>
            <fieldset><legend>{t('Your rating','உங்கள் மதிப்பீடு')}</legend>
              {[1,2,3,4,5].map(n=><button type="button" key={n} aria-label={n+' / 5'} aria-pressed={rating===n} onClick={()=>setRating(n)}>
                <Star size={24} fill={n<=rating?'currentColor':'none'}/>
              </button>)}
            </fieldset>
            <label>{t('Share your experience','உங்கள் அனுபவம்')}
              <textarea name="body" required maxLength={500} rows={3} onInput={e=>e.target.setCustomValidity(e.target.value.trim()?'':'Enter your review')}/>
            </label>
            <small>{t('Public review · Leave out personal details.','தனிப்பட்ட விவரங்களைச் சேர்க்க வேண்டாம்.')}</small>
            <button className="btn btn-primary" disabled={busy||!rating}>{t('Post review','பதிவிடு')}</button>
            <p role="status">{message}</p>
          </form>}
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
