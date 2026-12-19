import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { PRODUCTS, CUSTOM_CREATIONS } from '../src/data/products.js';
import { PRODUCT_IMAGE_REGISTRY } from '../src/config/images.js';

test('Each styled cover has its own asset and the original photos remain accessible', () => {
  const covers = new Set();
  for (const item of [...PRODUCTS, ...CUSTOM_CREATIONS]) {
    assert.match(item.image, /^\/images\/products\/styled\/.+\.webp$/);
    assert.ok(existsSync('public' + item.image), item.id);
    assert.ok(!covers.has(item.image), item.id);
    covers.add(item.image);
  }
  for (const product of PRODUCTS) {
    assert.equal(product.images[0], product.image);
    assert.equal(product.images[1], PRODUCT_IMAGE_REGISTRY[product.id].src);
    for (const path of product.images) assert.ok(existsSync('public' + path), path);
  }
});
