# Safaricom Daraja Buy Goods online checkout

The app now contains a gated Daraja STK Push path using `CustomerBuyGoodsOnline`. The server snapshots item prices from the database and calculates the payable amount; the browser cannot set the amount or mark the order as paid. Customers approve the STK request on their phone. Only a callback that passes the shared secret, checkout/merchant request matching, phone/amount/receipt checks, and transaction/idempotency checks changes payment status.

## Required setup

1. Register a Daraja app and obtain the correct sandbox/production consumer key and secret.
2. Configure the correct Buy Goods Till and the Safaricom Daraja STK Push passkey/shortcode for that Till. Do not assume the ordinary Paybill shortcode or Till number is interchangeable; confirm the exact Buy Goods Online credentials and transaction type enabled for your merchant with Safaricom.
3. Deploy the API behind HTTPS at a public URL. Set `MPESA_CALLBACK_URL` to `/api/payments/mpesa/callback` and set `MPESA_CALLBACK_TOKEN` to a cryptographically random secret of at least 32 characters. The app puts this token on the callback URL because Daraja callbacks do not use the custom authorization header used by this app's endpoint. Treat callback URLs and reverse-proxy logs as sensitive; redact query strings containing the token.
4. Set `MPESA_BASE_URL`, `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`, `MPESA_TILL_NUMBER`, `MPESA_SHORTCODE`, `MPESA_PASSKEY`, `MPESA_CALLBACK_URL`, and `MPESA_CALLBACK_TOKEN` in the secret manager/environment (see `.env.example`). Till and shortcode are separately configurable because Daraja account setups differ.
5. Test with Safaricom sandbox credentials and a public HTTPS callback tunnel/domain before production. M-Pesa is advertised as available only when the required configuration exists.

## Flow and safety

- Customer adds products to cart; backend calculates total from current catalogue prices and creates a pending-payment order/stock change in a MongoDB transaction.
- Backend requests STK Push for that exact order total and stores both Daraja request IDs and the normalized phone.
- The STK initiation response only means Safaricom accepted the request. UI polls the authenticated order payment-status endpoint and waits for callback confirmation.
- Successful callback is matched to checkout request, merchant request, exact integer KES amount, and customer phone. Transaction receipt is stored as the payment provider reference. Duplicate callback delivery is handled idempotently.
- Only after payment transaction commits does the app notify the customer, active admins/managers/packers/inventory staff/cashiers, and attempt email.
- A configured Resend API key and verified sender (`RESEND_API_KEY`, `EMAIL_FROM`) are needed for actual email. Without them only in-app notifications are created.

## Known limitations and go-live gate

Daraja callback payloads do not include a cryptographic signature verifiable by this app; the callback token is an application-level shared secret and is not a substitute for provider-side reconciliation. Use a high-entropy token, HTTPS, log redaction, rate limits, and reconcile successful transactions against Safaricom's authoritative transaction query/statement before production. Implement scheduled reconciliation, cancellation/expiry and stock release, refunds/reversals, delivery fee/tax, and independent sandbox/production integration tests. Do not enable real customer payments until Safaricom confirms that the selected Till supports this STK transaction type and a qualified review has checked the merchant setup.