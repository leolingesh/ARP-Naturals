import test from 'node:test';
import assert from 'node:assert/strict';
import {saveBill,guestOrders,updateBill} from '../src/lib/guestOrders.js';

test('bill history separates drafts and sent orders and excludes delivery details',()=>{
  const storage={
    getItem(k){return this[k]??null},
    setItem(k,v){this[k]=v},
    removeItem(k){delete this[k]}
  };
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:storage});
  const bill={orderRef:'ARP-1234ABCD',customer:{name:'Private',phone:'Private',address:'Private'}};
  const items=[{id:'soap',name:'Soap',price:40,weight:'100g',quantity:2,extra:'Private'}];
  assert.ok(saveBill(bill,items));
  assert.equal(guestOrders()[0].placed,false);
  assert.ok(!JSON.stringify(storage).includes('Private'));
  assert.ok(updateBill(bill.orderRef));
  assert.ok(saveBill(bill,items));
  assert.equal(guestOrders().length,1);
  assert.equal(guestOrders()[0].placed,true);
  assert.ok(saveBill({orderRef:'ARP-00000002'},items));
  storage['arp:guest-order:v1:broken']='{';
  assert.equal(guestOrders().length,2);
  assert.ok(updateBill(bill.orderRef,true));
  assert.equal(guestOrders().length,1);
  Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw Error('disabled')}});
  assert.equal(saveBill(bill,items),false);
  assert.equal(guestOrders(),null);
  delete globalThis.localStorage;
});

test('launch cleanup removes placed demo bills only',()=>{
  const prefix='arp:guest-order:v1:';
  const storage={
    getItem(k){return this[k]??null},
    removeItem(k){delete this[k]},
    cart:'keep'
  };
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:storage});
  try {
    const cutoff=Date.parse('2026-12-22T06:49:56.824Z');
    for(const [orderRef,created,placed] of [['ARP-5436657A',cutoff+1200000,true],['ARP-194B4D40',cutoff,true],['ARP-00000002',cutoff-100,false],['ARP-265E19BB',cutoff+1,true],['ARP-00000004',cutoff-5,true]]){
      storage[prefix+orderRef]=JSON.stringify({orderRef,created,placed,items:[{id:'soap',name:'Soap',price:40,weight:'100g',quantity:1}]});
    }
    assert.deepEqual(guestOrders().map(x=>x.orderRef),['ARP-265E19BB','ARP-00000004','ARP-00000002']);
    assert.equal(storage[prefix+'ARP-194B4D40'],undefined);
    assert.equal(storage[prefix+'ARP-5436657A'],undefined);
    assert.equal(storage.cart,'keep');
  } finally {delete globalThis.localStorage;}
});
