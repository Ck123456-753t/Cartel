import test from 'node:test';
import assert from 'node:assert/strict';
import { buildStkPayload, callbackUrlFor, normalizeKenyanPhone, parseStkCallback, safeEqualToken } from './mpesa.js';

const config = { till:'123456', shortcode:'174379', passkey:'passkey-secret', callbackUrl:'https://shop.example/api/payments/mpesa/callback', callbackToken:'x'.repeat(40) };

test('normalizes Kenyan mobile numbers and rejects invalid numbers', () => {
  assert.equal(normalizeKenyanPhone('0712345678'),'254712345678');
  assert.equal(normalizeKenyanPhone('+254 712 345 678'),'254712345678');
  assert.throws(()=>normalizeKenyanPhone('07123'),{status:400});
});

test('builds a Till Buy Goods Online STK payload using server amount', () => {
  const payload=buildStkPayload({config,phone:'0712345678',amount:123.6,accountReference:'SS-ORDER-1234',description:'Shop order',date:new Date('2026-01-02T00:04:05Z')});
  assert.equal(payload.TransactionType,'CustomerBuyGoodsOnline');
  assert.equal(payload.PartyB,'123456');
  assert.equal(payload.BusinessShortCode,'174379');
  assert.equal(payload.Amount,124);
  assert.equal(payload.PhoneNumber,'254712345678');
  assert.equal(payload.Timestamp,'20260102030405');
  assert.equal(new URL(payload.CallBackURL).searchParams.get('token'),config.callbackToken);
  assert.throws(()=>buildStkPayload({config:{...config,callbackToken:''},phone:'0712345678',amount:1,accountReference:'x',description:'x'}),{status:503});
});

test('callback token comparison is constant-time safe and callback parser extracts receipt details', () => {
  assert.equal(safeEqualToken('secret-token','secret-token'),true);
  assert.equal(safeEqualToken('secret-token','different-token'),false);
  const callback=parseStkCallback({Body:{stkCallback:{CheckoutRequestID:'ws_CO_1',MerchantRequestID:'mr_1',ResultCode:0,ResultDesc:'Success',CallbackMetadata:{Item:[{Name:'Amount',Value:124},{Name:'MpesaReceiptNumber',Value:'QAB123'},{Name:'PhoneNumber',Value:254712345678}]}}}});
  assert.deepEqual(callback,{checkoutRequestId:'ws_CO_1',merchantRequestId:'mr_1',resultCode:0,resultDescription:'Success',receipt:'QAB123',amount:124,phone:'254712345678'});
  assert.equal(callbackUrlFor(config.callbackUrl,'token').endsWith('?token=token'),true);
});