import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { authenticate, authorize, validate } from './middleware.js';
import { ADMIN_PORTAL_ROLES, STANDARD_LOGIN_ROLES, canAccessLoginPortal } from './auth-roles.js';

function response(){return {statusCode:200,body:null,status(n){this.statusCode=n;return this},json(v){this.body=v;return this}}}
test('authentication rejects missing and invalid bearer tokens',()=>{
  for(const authorization of [undefined,'Bearer not-a-jwt']){const req={get:()=>authorization},res=response();authenticate(req,res,()=>assert.fail('must not authenticate'));assert.equal(res.statusCode,401)}
});
test('authorization denies a customer from admin-only operations',()=>{
  const req={user:{role:'customer'}},res=response();authorize('admin','owner')(req,res,()=>assert.fail('must be denied'));assert.equal(res.statusCode,403);
});
test('validation middleware reports invalid body without continuing',()=>{
  const req={body:{quantity:0}},res=response();validate(r=>r.body.quantity<1?['invalid quantity']:[])(req,res,()=>assert.fail('must reject'));assert.equal(res.statusCode,400);assert.deepEqual(res.body.details,['invalid quantity']);
});
test('signed tokens use configured HS256 secret and expired tokens fail',()=>{
  const key='test-signing-secret';const token=jwt.sign({_id:'abc',role:'customer'},key,{algorithm:'HS256',expiresIn:-1});assert.throws(()=>jwt.verify(token,key,{algorithms:['HS256']}));
});
test('customer/worker and administration login portals allow only their own account roles',()=>{
  assert.deepEqual(ADMIN_PORTAL_ROLES, ['manager','admin','owner']);
  assert.deepEqual(STANDARD_LOGIN_ROLES, ['customer','support','cashier','rider','packer','inventory_manager']);
  for (const role of ADMIN_PORTAL_ROLES) {
    assert.equal(canAccessLoginPortal(role, 'admin'), true);
    assert.equal(canAccessLoginPortal(role, 'standard'), false);
  }
  for (const role of STANDARD_LOGIN_ROLES) {
    assert.equal(canAccessLoginPortal(role, 'standard'), true);
    assert.equal(canAccessLoginPortal(role, 'admin'), false);
  }
  assert.equal(canAccessLoginPortal('unknown', 'admin'), false);
});