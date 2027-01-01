import {jsPDF} from 'jspdf';
import {DISPLAY_WHATSAPP_NUMBER} from '../config/whatsapp';

// Keep Latin text searchable. Shape Tamil and other Unicode runs with the browser.
export function saveInvoice(data){
  createInvoice(data).save(data.pdfFilename);
}

export function createInvoice({orderRef,orderDate,customer,fullAddress,items,subtotal,fee,total,payment,status,guest=false}){
  const doc=new jsPDF({format:'a4',unit:'mm',compress:true});
  const ink='#203e30', muted='#51685c', pale='#edf3ea';
  const money=value=>'Rs. '+Number(value).toFixed(2);
  const charge=value=>value.startsWith('₹')?money(value.slice(1)):value;
  let y;
  function text(value,x,top,size=10,bold=false,color=ink,align='left'){
    doc.setFont('helvetica',bold?'bold':'normal').setFontSize(size).setTextColor(color);
    doc.text(String(value),x,top,{align});
  }
  function header(){
    doc.setFillColor(ink).rect(0,0,210,32,'F');
    doc.setFont('times','bold').setFontSize(23).setTextColor('#ffffff').text('ARP Naturals',17,16);
    text('Handmade products   /   '+DISPLAY_WHATSAPP_NUMBER,17,24,9,false,'#eef4e8');
    text(guest?'ORDER BILL':'INVOICE',193,16,16,true,'#ffffff','right');
    text(orderDate,193,24,9,false,'#eef4e8','right');
    text(orderRef,17,42,10,true);
    text('Order   /   '+status,193,42,10,true,ink,'right');
    y=54;
  }
  function room(h,table=false){
    if(y+h<=270)return;
    doc.addPage();header();
    if(table) columns();
  }
  function lines(value,width,table=false){
    const str=String(value||'').replace(/\s+/g,' ').trim();
    if(!str)return;
    if(/^[ -~]+$/.test(str)){
      doc.setFont('helvetica','normal').setFontSize(10);
      for(const line of doc.splitTextToSize(str,width)){
        room(6,table);text(line,17,y);y+=6;
      }
      return;
    }
    const canvas=document.createElement('canvas');
    canvas.width=width*10; canvas.height=60;
    const ctx=canvas.getContext('2d');
    ctx.font='34px "Noto Sans Tamil", "Nirmala UI", sans-serif';ctx.fillStyle=ink;
    function draw(line){
      room(7,table);
      ctx.clearRect(0,0,canvas.width,60);
      ctx.fillText(line,0,42,canvas.width);
      doc.addImage(canvas,'PNG',17,y-4.2,width,6);
      y+=7;
    }
    let line='';
    for(const {segment} of new Intl.Segmenter().segment(str)){
      if(line && ctx.measureText(line+segment).width>canvas.width){draw(line);line=''}
      line+=segment;
    }
    if(line)draw(line);
  }
  function columns(){
    doc.setFillColor(pale).roundedRect(14,y-6,182,10,2,2,'F');
    text('PRODUCT',17,y,9,true);
    for(const [label,x] of [['QTY',117],['UNIT PRICE',153],['AMOUNT',193]])text(label,x,y,9,true,ink,'right');
    y+=12;
  }
  header();
  if(guest){
    text(customer.name?'DELIVER TO':'ORDER RECEIPT',17,y,9,true,muted);
    y+=8;
    for(const value of [customer.name,customer.phone,[customer.address,customer.pincode].filter(Boolean).join(' - ')])lines(value,175);
    room(12);y+=3;
    text(payment?'Payment status: '+payment:'Delivery and payment to be confirmed with the shop on WhatsApp.',17,y,10,false,muted);
  } else {
  text('DELIVER TO',17,y,9,true,muted);
  text('PAYMENT  /  UPI',193,y,9,true,muted,'right');
  text(payment,193,y+8,13,true,ink,'right');
  y+=8;
  for(const value of [customer.name,customer.phone,customer.email,fullAddress])lines(value,122);
  }
  y+=9;room(22);columns();
  for(const item of items){
    room(13,true);
    text(item.quantity,117,y,10,false,ink,'right');
    text(money(item.price),153,y,10,false,ink,'right');
    text(money(item.quantity*item.price),193,y,10,true,ink,'right');
    const pack=item.weight && !item.name.includes(item.weight)?' ('+item.weight+')':'';
    lines(item.name+pack,91,true);
    doc.setDrawColor('#dbe4d8').line(17,y,193,y);y+=8;
  }
  room(40);
  text('Subtotal ('+items.reduce((sum,item)=>sum+Number(item.quantity),0)+' units)',17,y);text(money(subtotal),193,y,10,true,ink,'right');y+=9;
  text('Delivery charge',17,y);text(charge(fee),193,y,10,false,ink,'right');y+=13;
  doc.setFillColor(ink).roundedRect(14,y-9,182,14,2,2,'F');
  text('Order total',17,y,12,true,'#ffffff');
  text(charge(total),193,y,12,true,'#ffffff','right');
  const pages=doc.getNumberOfPages();
  for(let page=1;page<=pages;page++){
    doc.setPage(page);
    doc.setDrawColor('#c5d5c2').line(17,276,193,276);
    text('Thank you for shopping with ARP Naturals.',17,283,10,true);
    text('Order summary only. Not a GST tax invoice.',17,289,8,false,muted);
    text(page+' / '+pages,193,286,9,false,muted,'right');
  }
  return doc;
}
