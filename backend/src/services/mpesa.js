import crypto from 'node:crypto';

export function normalizeKenyanPhone(value) {
  const digits = String(value || '').replace(/\D/g, '');
  const normalized = digits.startsWith('0') ? `254${digits.slice(1)}` : digits.startsWith('254') ? digits : `254${digits}`;
  if (!/^254[17]\d{8}$/.test(normalized)) throw Object.assign(new Error('Enter a valid Kenyan Safaricom mobile number'), { status: 400, definitive: true });
  return normalized;
}

export function darajaTimestamp(date = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone:'Africa/Nairobi', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', second:'2-digit', hourCycle:'h23' }).formatToParts(date).map(part => [part.type, part.value]));
  return `${parts.year}${parts.month}${parts.day}${parts.hour}${parts.minute}${parts.second}`;
}

export function buildStkPayload({ config, phone, amount, accountReference, description, date = new Date() }) {
  const timestamp = darajaTimestamp(date);
  const businessShortCode = String(config.shortcode || '');
  if (!businessShortCode || !config.till || !config.passkey) throw Object.assign(new Error('M-Pesa Buy Goods shortcode, Till number and passkey are not configured'), { status: 503, definitive: true });
  if (!config.callbackUrl || !config.callbackToken) throw Object.assign(new Error('M-Pesa callback URL and callback token must be configured'), { status: 503, definitive: true });
  const password = Buffer.from(`${businessShortCode}${config.passkey}${timestamp}`).toString('base64');
  return {
    BusinessShortCode: businessShortCode,
    Password: password,
    Timestamp: timestamp,
    TransactionType: 'CustomerBuyGoodsOnline',
    Amount: Math.max(1, Math.round(Number(amount))),
    PartyA: normalizeKenyanPhone(phone),
    PartyB: String(config.till),
    PhoneNumber: normalizeKenyanPhone(phone),
    CallBackURL: callbackUrlFor(config.callbackUrl, config.callbackToken),
    AccountReference: String(accountReference).slice(0, 12),
    TransactionDesc: String(description).slice(0, 13)
  };
}

export async function requestStkPush({ config, phone, amount, accountReference, description, fetchImpl = fetch }) {
  const baseUrl = String(config.baseUrl || '').replace(/\/$/, '');
  if (!baseUrl || !config.consumerKey || !config.consumerSecret) throw Object.assign(new Error('Daraja API credentials are not configured'), { status: 503 });
  const credentials = Buffer.from(`${config.consumerKey}:${config.consumerSecret}`).toString('base64');
  const tokenResponse = await fetchImpl(`${baseUrl}/oauth/v1/generate?grant_type=client_credentials`, { headers: { Authorization: `Basic ${credentials}` } });
  const tokenBody = await tokenResponse.json().catch(() => ({}));
  if (!tokenResponse.ok || !tokenBody.access_token) throw Object.assign(new Error('Could not authenticate with Safaricom Daraja'), { status: 502 });
  const payload = buildStkPayload({ config, phone, amount, accountReference, description });
  const response = await fetchImpl(`${baseUrl}/mpesa/stkpush/v1/processrequest`, { method: 'POST', headers: { Authorization: `Bearer ${tokenBody.access_token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || body.ResponseCode !== '0' || !body.CheckoutRequestID || !body.MerchantRequestID) throw Object.assign(new Error(body.errorMessage || body.ResponseDescription || 'Safaricom did not accept the STK request'), { status: 502, definitive: true });
  return { ...body, phone: payload.PhoneNumber, amount: payload.Amount };
}

export function safeEqualToken(expected, provided) {
  if (typeof expected !== 'string' || typeof provided !== 'string') return false;
  const a = Buffer.from(expected); const b = Buffer.from(provided);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function callbackUrlFor(baseUrl, token) {
  const callback = new URL(baseUrl);
  callback.searchParams.set('token', token);
  return callback.toString();
}

export function parseStkCallback(body) {
  const callback = body?.Body?.stkCallback;
  if (!callback?.CheckoutRequestID || !callback?.MerchantRequestID || !Number.isInteger(Number(callback.ResultCode))) throw Object.assign(new Error('Malformed M-Pesa callback'), { status: 400 });
  const metadata = callback.CallbackMetadata?.Item || [];
  const value = name => metadata.find(item => item.Name === name)?.Value;
  return {
    checkoutRequestId: String(callback.CheckoutRequestID), merchantRequestId: String(callback.MerchantRequestID),
    resultCode: Number(callback.ResultCode), resultDescription: String(callback.ResultDesc || ''),
    receipt: value('MpesaReceiptNumber') ? String(value('MpesaReceiptNumber')) : null,
    amount: value('Amount') == null ? null : Number(value('Amount')),
    phone: value('PhoneNumber') == null ? null : String(value('PhoneNumber'))
  };
}