import test from 'node:test';
import assert from 'node:assert/strict';
import {billPayload,pageName} from '../src/lib/orderDraft.js';

test('WhatsApp bill share only passes files, with no text, URL or title',()=>{
  const files=[{name:'ARP-TEST.png',type:'image/png'}];
  assert.deepEqual(billPayload(files),{files});
});
test('Single images use the bill reference and longer orders have numbered pages',()=>{
  assert.equal(pageName('ARP-TEST',0,1),'ARP-TEST.png');
  assert.equal(pageName('ARP-TEST',1,5),'ARP-TEST-02.png');
});

import {deliveryDetails} from '../src/lib/delivery.js';
test('Delivery validation supports Tamil, multiline addresses and Indian dial codes',()=>{
  const {customer,invalid}=deliveryDetails({name:'  அருணா ',phone:'+91 90000 00000',address:'1, Main St\nChennai, TN',pincode:'600001',email:'private'});
  assert.deepEqual(invalid,[]);
  assert.deepEqual(customer,{name:'அருணா',phone:'9000000000',address:'1, Main St Chennai, TN',pincode:'600001'});
});
test('Rejects missing details, invalid mobile numbers and malformed PIN codes',()=>{
  assert.deepEqual(deliveryDetails({name:' ',phone:'1234567890',address:' ',pincode:'012345'}).invalid,['name','phone','address','pincode']);
});
