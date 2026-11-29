import { v2 as cloudinary } from 'cloudinary';
import { config } from '../config.js';

const signatures = [
  { type: 'image/jpeg', matches: buffer => buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff },
  { type: 'image/png', matches: buffer => buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { type: 'image/webp', matches: buffer => buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP' }
];

export function detectImageType(buffer) {
  return signatures.find(signature => signature.matches(buffer))?.type || null;
}

export function isCloudinaryConfigured(settings = config.cloudinary) {
  return Boolean(settings.url || (settings.cloudName && settings.apiKey && settings.apiSecret));
}

export async function uploadProductImages(files) {
  if (!isCloudinaryConfigured()) {
    const error = new Error('Cloudinary is not configured. Add Cloudinary credentials to the backend environment.');
    error.status = 503;
    throw error;
  }

  if (config.cloudinary.url) {
    const credentials = new URL(config.cloudinary.url);
    if (credentials.protocol !== 'cloudinary:' || !credentials.hostname || !credentials.username || !credentials.password) {
      const error = new Error('CLOUDINARY_URL must use cloudinary://<api_key>:<api_secret>@<cloud_name> format');
      error.status = 503;
      throw error;
    }
    cloudinary.config({ cloud_name: credentials.hostname, api_key: credentials.username, api_secret: credentials.password });
  } else {
    cloudinary.config({ cloud_name: config.cloudinary.cloudName, api_key: config.cloudinary.apiKey, api_secret: config.cloudinary.apiSecret });
  }

  return Promise.all(files.map(file => new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({
      folder: 'shallom-shops/products',
      resource_type: 'image',
      allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
      transformation: [{ width: 1600, height: 1600, crop: 'limit', quality: 'auto', fetch_format: 'auto' }]
    }, (error, result) => {
      if (error) return reject(error);
      resolve(result.secure_url);
    });
    stream.end(file.buffer);
  })));
}