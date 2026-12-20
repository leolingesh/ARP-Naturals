import {pageName} from './orderDraft.js';
import {DISPLAY_WHATSAPP_NUMBER} from '../config/whatsapp.js';

const green='#183f31', gold='#edce94', muted='#476555', paper='#fffdf6';
const font='"Noto Sans Tamil", "Nirmala UI", "Tamil Sangam MN", Arial, sans-serif';
const money=n=>'₹'+Number(n).toFixed(2);

// Lay out the bill at export resolution, independently of screen size and theme.
export async function billImages({bill,customer,items,subtotal,tamil}){
  const t=(en,ta)=>tamil?ta:en;
  const canvas=document.createElement('canvas');
  canvas.width=1080;
  const ctx=canvas.getContext('2d');
  const emblem=new Image();
  emblem.src='/images/brand/emblem-small.webp';
  await emblem.decode().catch(()=>{});
  const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter():null;
  function wrap(value,width,size,bold=false){
    ctx.font=(bold?'700 ':'400 ')+size+'px '+font;
    const rows=[];
    let line='';
    for(const word of value.trim().split(/\s+/)){
      const next=line?line+' '+word:word;
      if(ctx.measureText(next).width<=width){line=next;continue}
      if(line)rows.push(line);
      line='';
      const parts=segmenter?Array.from(segmenter.segment(word),s=>s.segment):Array.from(word);
      for(const part of parts){
        if(line && ctx.measureText(line+part).width>width){rows.push(line);line=''}
        line+=part;
      }
    }
    return [...rows,line];
  }
  const name=wrap(customer.name,880,40,true);
  const address=wrap(customer.address+' – '+customer.pincode,880,34);
  const start=510+name.length*56+address.length*52;
  const pages=[[]];
  let used=0;
  // Only use same-origin thumbnails. A broken photo must never prevent billing.
  async function thumbnail(item){
    if(!item.image?.startsWith('/images/'))return null;
    try{
      const image=new Image();
      image.crossOrigin='anonymous';
      image.src=item.image;
      await image.decode();
      const tile=document.createElement('canvas');
      tile.width=tile.height=112;
      const side=Math.min(image.width,image.height);
      tile.getContext('2d').drawImage(image,(image.width-side)/2,(image.height-side)/2,side,side,0,0,112,112);
      return tile;
    }catch{return null}
  }
  const tiles=[];
  const deadline=Date.now()+2400;
  for(let i=0;i<items.length&&Date.now()<deadline;i+=5){
    tiles.push(...await Promise.race([
      Promise.all(items.slice(i,i+5).map(thumbnail)),
      new Promise(resolve=>setTimeout(()=>resolve(Array(5).fill(null)),deadline-Date.now()))
    ]));
  }
  for(const [i,item] of items.entries()){
    const title=wrap(item.name,526,37,true);
    const info=wrap([item.weight,money(item.price)+' × '+item.quantity].filter(Boolean).join('   ·   '),535,33);
    const height=title.length*55+info.length*50+54;
    if(used && used+height>Math.max(1000,2200-start)){
      pages.push([]);used=0;
    }
    pages.at(-1).push({tile:tiles[i],i,title,info,height,amount:money(Math.round(item.price*100)*item.quantity/100)});
    used+=height;
  }
  const files=[];
  function label(value,x,y,size,weight=400,color=green,right=false,max=910){
    ctx.font=weight+' '+size+'px '+font;
    ctx.fillStyle=color;ctx.textAlign=right?'right':'left';
    ctx.fillText(value,x,y,max);
  }
  function box(color,x,y,w,h){
    ctx.fillStyle=color;ctx.fillRect(x,y,w,h);
  }
  for(const [index,rows] of pages.entries()){
    const last=index===pages.length-1;
    canvas.height=start+rows.reduce((sum,r)=>sum+r.height,0)+(last?302:166);
    const h=canvas.height;
    box('#f1e9d8',0,0,1080,h);
    box(paper,30,30,1020,h-60);
    box(green,30,30,1020,206);
    box(gold,30,236,1020,6);
    if(emblem.naturalWidth){
      ctx.save();
      ctx.beginPath();ctx.arc(155,132,79,0,Math.PI*2);ctx.clip();
      box(paper,75,52,160,160);ctx.drawImage(emblem,75,52,160,160);
      ctx.restore();
    }
    const left=emblem.naturalWidth?268:94;
    ctx.font='bold 67px Georgia, serif';ctx.fillStyle=paper;ctx.textAlign='left';
    ctx.fillText('ARP Naturals',left,132,485);
    label(t('ORDER BILL','ஆர்டர் பில்'),left,188,32,700,gold);
    label(bill.orderRef,986,116,34,700,paper,true,260);
    label(bill.orderDate,986,174,32,400,gold,true);
    label(t('DELIVER TO','பெறுநர்'),94,318,31,700,muted);
    label(customer.phone,986,318,36,700,green,true);
    let y=388;
    for(const line of name){label(line,94,y,40,700);y+=56}
    for(const line of address){label(line,94,y,34,400,muted);y+=52}
    box('#e6eee4',70,start-98,940,82);
    label(t('PRODUCT   /   QTY','பொருள்   /   அளவு')+'   ·   '+items.reduce((n,it)=>n+Number(it.quantity),0),94,start-45,30,700);
    label(t('AMOUNT','தொகை'),986,start-45,30,700,green,true);
    y=start;
    for(const row of rows){
      let top=y+54;
      ctx.save();
      ctx.beginPath();
      if(ctx.roundRect)ctx.roundRect(94,y+18,112,112,18);
      else ctx.rect(94,y+18,112,112);
      ctx.clip();
      box('#e6eee4',94,y+18,112,112);
      if(row.tile)ctx.drawImage(row.tile,94,y+18);
      else label(String(row.i+1).padStart(2,'0'),126,y+89,38,700);
      ctx.restore();
      label(row.amount,986,top,38,700,green,true,220);
      for(const line of row.title){label(line,228,top,37,700);top+=55}
      for(const line of row.info){label(line,228,top,33,400,muted);top+=50}
      y+=row.height;
      box('#dadfd2',94,y-8,892,2);
    }
    if(last){
      box(green,70,y+12,940,106);
      label(t('Subtotal','பொருட்களின் விலை'),98,y+80,39,700,paper,false,590);
      label(money(subtotal),980,y+80,48,700,gold,true,280);
      label(t('Delivery extra. Total and payment to be confirmed.','விநியோகக் கட்டணம் தனி. கடை உறுதி செய்ய வேண்டும்.'),94,y+186,31,400,muted);
    }else label(t('Continued on next page','அடுத்த பக்கத்தில் தொடரும்'),94,y+55,32,400,muted);
    label('arpnaturals.online   ·   '+DISPLAY_WHATSAPP_NUMBER,94,h-63,30,700);
    label((index+1)+' / '+pages.length,986,h-63,30,700,muted,true);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    if(!blob)throw new Error('PNG export failed');
    files.push(new File([blob],pageName(bill.orderRef,index,pages.length),{type:'image/png'}));
  }
  canvas.width=0;
  return files;
}
