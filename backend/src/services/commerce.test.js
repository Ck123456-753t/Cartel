import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateCouponDiscount } from './commerce.js';
import { loadConfig } from '../config.js';
import { Product } from '../models.js';

test('product schema declares one text index across name, description, and SKU',()=>{
  const textIndexes=Product.schema.indexes().filter(([keys])=>Object.values(keys).includes('text'));
  assert.equal(textIndexes.length,1);
  assert.deepEqual(textIndexes[0][0],{name:'text',description:'text',sku:'text'});
  assert.equal(textIndexes[0][1].name,'product_search_text');
});

test('percentage coupon calculates rounded discount and caps at subtotal',()=>{
  assert.equal(calculateCouponDiscount({active:true,kind:'percentage',value:15,minSpend:0,usedCount:0},999),150);
  assert.equal(calculateCouponDiscount({active:true,kind:'percentage',value:150,minSpend:0,usedCount:0},100),100);
});
test('fixed coupon discount is capped at subtotal',()=>{
  assert.equal(calculateCouponDiscount({active:true,kind:'fixed',value:250,minSpend:0,usedCount:0},100),100);
});
test('invalid, inactive, expired, not-yet-started and exhausted coupons are rejected',()=>{
  const now=new Date('2026-11-14T12:00:00Z');
  for(const c of [null,{active:false,kind:'fixed',value:2},{active:true,kind:'fixed',value:2,endsAt:new Date('2026-11-13')},{active:true,kind:'fixed',value:2,startsAt:new Date('2026-11-15')},{active:true,kind:'fixed',value:2,maxUses:3,usedCount:3}])assert.throws(()=>calculateCouponDiscount(c,500,now),{status:400});
  assert.throws(()=>calculateCouponDiscount({active:true,kind:'fixed',value:2,minSpend:500,usedCount:0},200,now),{status:400});
});
test('development config provides local defaults and production rejects weak secret',()=>{
  assert.equal(loadConfig({NODE_ENV:'development'}).port,5001);
  assert.throws(()=>loadConfig({NODE_ENV:'production',SESSION_SECRET:'too-short'}),/at least 32/);
  assert.throws(()=>loadConfig({NODE_ENV:'production',SESSION_SECRET:'a'.repeat(40),MPESA_CONSUMER_KEY:'key',MPESA_CALLBACK_TOKEN:'weak'}),/MPESA_CALLBACK_TOKEN/);
  assert.equal(loadConfig({NODE_ENV:'production',SESSION_SECRET:'a'.repeat(40)}).nodeEnv,'production');
});
test('Render external URL is available as the API origin for CSP',()=>{
  const config=loadConfig({NODE_ENV:'production',SESSION_SECRET:'a'.repeat(40),RENDER_EXTERNAL_URL:'https://shallom-shops.onrender.com'});
  assert.equal(config.apiUrl,'https://shallom-shops.onrender.com');
  assert.deepEqual(config.allowedOrigins,[]);
});
test('production CORS accepts an explicit comma-separated Vercel origin allowlist',()=>{
  const config=loadConfig({NODE_ENV:'production',SESSION_SECRET:'a'.repeat(40),ALLOWED_ORIGINS:'https://shallom-shops.vercel.app, https://shop.example.com'});
  assert.deepEqual(config.allowedOrigins,['https://shallom-shops.vercel.app','https://shop.example.com']);
});
test('development CORS allows the Vite dev server and local API',()=>{
  assert.deepEqual(loadConfig({NODE_ENV:'development'}).allowedOrigins,['http://localhost:5173','http://localhost:5001']);
});