import {useState,useEffect} from 'react';
import {usePreferences} from '../context/preferences';
import {Download} from 'lucide-react';

let pending;
if(import.meta.env.PROD && 'serviceWorker' in navigator){
  navigator.serviceWorker.register('/sw.js').catch(()=>{});
  window.addEventListener('beforeinstallprompt',e=>{
    e.preventDefault();
    pending=e;
    window.dispatchEvent(new Event('arp-install'));
  });
}
export default function Install(){
  const {t}=usePreferences();
  const [ready,setReady]=useState(!!pending);
  const [installed,setInstalled]=useState(()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone);
  const [help,setHelp]=useState(false);
  useEffect(()=>{
    const enable=()=>setReady(true);
    const done=()=>setInstalled(true);
    window.addEventListener('arp-install',enable);
    window.addEventListener('appinstalled',done);
    return ()=>{
      window.removeEventListener('arp-install',enable);
      window.removeEventListener('appinstalled',done);
    };
  },[]);
  if(installed)return null;
  return <li><button style={{display:'flex',alignItems:'center',gap:6,color:'inherit'}} onClick={async()=>{
    if(!ready||!pending)return setHelp(!help);
    const prompt=pending;
    pending=null;
    setReady(false);
    try{await prompt.prompt()}catch{setHelp(true)}
  }}><Download size={16}/>{t('Install app','செயலியை நிறுவு')}</button>
  {help&&<small role="status">{t('In Chrome, open ⋮ → Add to Home screen. On iPhone, use Safari → Share → Add to Home Screen.','Chrome மெனுவில் முகப்புத் திரையில் சேர் என்பதைத் தேர்வு செய்யுங்கள். ஐபோனில் Safari → பகிர் → முகப்புத் திரையில் சேர்.')}</small>}</li>
}
