import test from 'node:test';
import assert from 'node:assert/strict';
import {PRODUCTS} from '../src/data/products.js';
import {tamilProduct,searchTamil,tamilCreations} from '../src/data/tamil.js';

test('Tamil display leaves the store catalogue and prices intact',()=>{
  const before=JSON.stringify(PRODUCTS);
  for(const source of PRODUCTS){
    const p=tamilProduct(source);
    assert.equal(source.id,p.id);
    assert.equal(source.price,p.price);
    for(const text of [p.name,p.category,p.weight,p.description,p.subtitle,...p.ingredients,...p.benefits,p.badge].filter(Boolean)){
      assert.match(text,/[அ-ஹ]/);
      assert.doesNotMatch(text,/[a-z]/i);
    }
  }
  assert.equal(JSON.stringify(PRODUCTS),before);
  for(const c of tamilCreations)assert.doesNotMatch(c.name+c.subtitle+c.tag,/[a-z]/i);
});
test('Search and merchant overrides',()=>{
  const neem=PRODUCTS.find(p=>p.id==='soap-24');
  assert.ok(searchTamil(neem).join(' ').includes('வேம்பு'));
  assert.equal(tamilProduct({...neem,description:'Custom'}).description,'Custom');
  assert.equal(tamilProduct({...neem,name:'Renamed'}).name,'Renamed');
});
