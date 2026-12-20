import test from 'node:test';
import assert from 'node:assert/strict';
import {orderDraft} from '../src/lib/orderDraft.js';
import {buildWhatsAppUrl} from '../src/config/whatsapp.js';

test('Orders use catalog details, integer paise and a single encoded chat message',()=>{
  const draft=orderDraft([{name:'A&B\nSoap',weight:'100g',quantity:3,price:50.1,email:'private',address:'private'},{name:'Oil',weight:'250ml',quantity:1,price:200}]);
  const url=new URL(buildWhatsAppUrl(draft));
  assert.equal(url.origin,'https://wa.me');
  assert.equal(url.searchParams.get('text'),draft);
  assert.match(draft,/A&B Soap 100g ₹50.10 × 3 = ₹150.30/);
  assert.match(draft,/₹350.30/);
  assert.doesNotMatch(draft,/private/);
});
test('Tamil draft asks the shop to confirm the total',()=>{
  assert.match(orderDraft([{name:'சோப்பு',quantity:1,price:10}],true),/மொத்தம்/);
});

import {deliveryDetails} from '../src/lib/delivery.js';
test('Delivery validation supports Tamil, multiline addresses and Indian dial codes',()=>{
  const {customer,invalid}=deliveryDetails({name:'  அருணா ',phone:'+91 90000 00000',address:'1, Main St\nChennai, TN',pincode:'600001',email:'private'});
  assert.deepEqual(invalid,[]);
  const draft=orderDraft([],true,'ARP-TEST',customer);
  assert.match(draft,/அருணா/);
  assert.match(draft,/9000000000/);
  assert.match(draft,/Main St Chennai, TN - 600001/);
  assert.doesNotMatch(draft,/private/);
});
test('Rejects missing details, invalid mobile numbers and malformed PIN codes',()=>{
  assert.deepEqual(deliveryDetails({name:' ',phone:'1234567890',address:' ',pincode:'012345'}).invalid,['name','phone','address','pincode']);
});
