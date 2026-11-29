import 'dotenv/config';

export function loadConfig(env = process.env) {
  const production = env.NODE_ENV === 'production';
  const secret = env.SESSION_SECRET ?? '';
  if (production && secret.length < 32) throw new Error('SESSION_SECRET must contain at least 32 characters in production');
  if (production && env.MPESA_CONSUMER_KEY && String(env.MPESA_CALLBACK_TOKEN || '').length < 32) throw new Error('MPESA_CALLBACK_TOKEN must contain at least 32 characters when M-Pesa is enabled in production');
  if (env.NODE_ENV && !['development', 'test', 'production'].includes(env.NODE_ENV)) throw new Error('NODE_ENV must be development, test, or production');
  return {
    nodeEnv: env.NODE_ENV || 'development', port: Number(env.PORT) || 5001,
    mongoUri: env.MONGODB_URI || 'mongodb://127.0.0.1:27017/shallom_shops',
    sessionSecret: secret || (production ? '' : 'local-development-secret-change-before-deploying'),
    apiUrl: env.RENDER_EXTERNAL_URL || '', tokenTtl: env.TOKEN_TTL || '12h',
    mpesa: { baseUrl: env.MPESA_BASE_URL || 'https://sandbox.safaricom.co.ke', consumerKey: env.MPESA_CONSUMER_KEY, consumerSecret: env.MPESA_CONSUMER_SECRET, shortcode: env.MPESA_SHORTCODE, till: env.MPESA_TILL_NUMBER, passkey: env.MPESA_PASSKEY, callbackUrl: env.MPESA_CALLBACK_URL, callbackToken: env.MPESA_CALLBACK_TOKEN },
    email: { resendApiKey: env.RESEND_API_KEY || '', from: env.EMAIL_FROM || '' },
    cloudinary: {
      url: env.CLOUDINARY_URL || '',
      cloudName: env.CLOUDINARY_CLOUD_NAME || '',
      apiKey: env.CLOUDINARY_API_KEY || '',
      apiSecret: env.CLOUDINARY_API_SECRET || ''
    },
    mapsApiKey: env.MAPS_API_KEY || '', uploadDir: env.UPLOAD_DIR || 'backend/uploads',
    allowedOrigins: (env.ALLOWED_ORIGINS || (production ? '' : 'http://localhost:5173,http://localhost:5001')).split(',').map(v => v.trim()).filter(Boolean)
  };
}
export const config = loadConfig();