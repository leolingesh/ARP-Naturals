import test from 'node:test';
import assert from 'node:assert/strict';
import {remainingCart} from '../src/lib/cartOrders.js';

const oil={id:'oil',quantity:2,lineId:'first'};
const soap={id:'soap',quantity:1,lineId:'second'};
test('placing an order consumes all purchased lines, including legacy carts',()=>{
  assert.deepEqual(remainingCart([oil,soap],[soap,oil]),[]);
  assert.deepEqual(remainingCart([{id:'soap',quantity:2}],[{id:'soap',quantity:2}]),[]);
});
test('an older bill leaves unrelated items and re-added products alone',()=>{
  const fresh={...oil,lineId:'new'};
  assert.deepEqual(remainingCart([fresh,soap],[oil]),[fresh,soap]);
  assert.deepEqual(remainingCart([fresh],[{id:'oil',quantity:2}]),[fresh]);
  assert.deepEqual(remainingCart([oil,soap],[oil]),[soap]);
});
test('only billed units are removed and repeat confirmation cannot consume extras',()=>{
  const next=remainingCart([{...oil,quantity:5}],[oil],()=> 'extra');
  assert.deepEqual(next,[{...oil,quantity:3,lineId:'extra'}]);
  assert.deepEqual(remainingCart(next,[oil]),next);
});
