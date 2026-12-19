import {useEffect,useState} from 'react';
import {Volume2,Languages} from 'lucide-react';

// Only fixed instructions. Never pass a form value or account data to speech.
export default function OwnerHelp({language,guide}){
  const {ta,change,t}=language;
  const [failed,setFailed]=useState(false);
  useEffect(()=>{
    return ()=>window.speechSynthesis?.cancel();
  },[guide,ta]);
  function play(){
    try{
      const synth=window.speechSynthesis;
      synth.cancel();
      const speech=new SpeechSynthesisUtterance(guide);
      speech.lang=ta?'ta-IN':'en-IN';
      const voices=synth.getVoices();
      const voice=voices.find(v=>v.lang===speech.lang)||voices.find(v=>v.lang.startsWith(ta?'ta':'en'));
      if(!voice && voices.length) return setFailed(true);
      if(voice) speech.voice=voice;
      speech.rate=.85;
      speech.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))setFailed(true);};
      setFailed(false);
      synth.speak(speech);
    }catch{setFailed(true);}
  }
  return <div className="owner-help">
    <button type="button" onClick={play}><Volume2 size={21}/>{t('Listen','கேளுங்கள்')}</button>
    <button type="button" onClick={()=>{setFailed(false);change();}}><Languages size={19}/>{ta?'English':'தமிழ்'}</button>
    {failed && <p role="status">{t('Voice unavailable here. Follow the steps below.','இந்தச் சாதனத்தில் குரல் வசதி இல்லை. கீழே உள்ள படிகளைப் பாருங்கள்.')}</p>}
  </div>;
}
