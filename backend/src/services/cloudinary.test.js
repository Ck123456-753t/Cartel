import test from 'node:test';
import assert from 'node:assert/strict';
import { detectImageType, isCloudinaryConfigured } from './cloudinary.js';
import { loadConfig } from '../config.js';

test('image detection accepts JPEG, PNG, and WebP signatures', () => {
  assert.equal(detectImageType(Buffer.from([0xff, 0xd8, 0xff, 0x00])), 'image/jpeg');
  assert.equal(detectImageType(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), 'image/png');
  assert.equal(detectImageType(Buffer.from('RIFF0000WEBP')), 'image/webp');
});

test('image detection rejects files without a supported image signature', () => {
  assert.equal(detectImageType(Buffer.from('<svg/>')), null);
  assert.equal(detectImageType(Buffer.from('not an image')), null);
});

test('Cloudinary is considered configured only with a URL or all credentials', () => {
  assert.equal(isCloudinaryConfigured({ url: 'cloudinary://key:secret@shop', cloudName: '', apiKey: '', apiSecret: '' }), true);
  assert.equal(isCloudinaryConfigured({ url: '', cloudName: 'shop', apiKey: 'key', apiSecret: 'secret' }), true);
  assert.equal(isCloudinaryConfigured({ url: '', cloudName: 'shop', apiKey: 'key', apiSecret: '' }), false);
});

test('Cloudinary configuration reads either a URL or individual credentials', () => {
  assert.deepEqual(loadConfig({ CLOUDINARY_URL: 'cloudinary://key:secret@shop' }).cloudinary, {
    url: 'cloudinary://key:secret@shop', cloudName: '', apiKey: '', apiSecret: ''
  });
  assert.deepEqual(loadConfig({ CLOUDINARY_CLOUD_NAME: 'shop', CLOUDINARY_API_KEY: 'key', CLOUDINARY_API_SECRET: 'secret' }).cloudinary, {
    url: '', cloudName: 'shop', apiKey: 'key', apiSecret: 'secret'
  });
});