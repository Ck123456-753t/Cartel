# Production-readiness and delivery report

**Status: NOT PRODUCTION READY.** The workspace began without application source. This delivery creates a working foundation following the phased architecture. Node is installed, but MongoDB was unavailable here, so database-backed end-to-end tests and real database/API workflows could not be run. Do not use this release to accept actual orders or payments until items below are implemented and independently reviewed.

## Implemented

- Express app, MongoDB/Mongoose models, configuration, health/readiness endpoints.
- Customer registration/login, bcrypt hashes, expiring HS256 bearer tokens, owner-only staff role grants, server-side RBAC.
- Product/category catalogue, search/filter/sort/pagination API and responsive storefront.
- Persistent customer carts, server-side coupon validation, Mongo transaction order creation, conditional stock decrement and movements.
- Customer order privacy, staff status operations, payment records and deliberately disabled M-Pesa endpoints.
- Delivery assignment primitives, rider workspace, explicit consent-gated GPS updates/stopping and customer-safe tracking.
- Support, review, workforce attendance/task, notification/settings/audit model/API foundations.
- Database-derived admin metrics and paid-sales CSV; revenue is not described as profit.
- Helmet, restrictive CORS, body limits, rate limits and input validation.
- Documentation and database-independent unit/security tests.

## Checks

Run `npm test` and `npm run check` after dependency installation. Unit tests cover coupon/configuration rules, auth failure, RBAC denial and validation. They are **not** full integration/security/penetration tests. Transaction rollback/oversell concurrency, API/database flows, payment callbacks, upload security and responsive browser QA require external infrastructure and remain unverified here.

## Incomplete or high risk

- No payment provider connected. M-Pesa STK/callback are disabled. Card payments, COD settlement, refunds and reconciliation are not implemented.
- Customer address create/edit/delete API/UI, GPS address selection and usable checkout address entry are incomplete; checkout currently requires an address pre-existing on the account.
- Product uploads/CDN, full category/product editing interface, variants, scheduled promotions, newsletter persistence, referrals and loyalty are incomplete.
- Warehouses, suppliers, purchase orders/transfers, expiry/damage tracking and valuation are incomplete.
- Delivery maps/zones/fees/ETAs, proof photos/PINs, failed attempts, automatic location polling and realtime events are incomplete.
- Workforce lifecycle, shifts/leave, attendance checkout/geofencing and performance reporting are incomplete.
- Profile/avatar, wishlist UI, receipts, customer tracking UI, review moderation, ticket assignment/replies/internal notes and outbound email/SMS/WhatsApp are incomplete.
- Admin UI is an initial workspace, not full CRUD. Reporting is limited to paid daily sales; expenses/profit and detailed product/customer/delivery reports are absent.
- Bearer token is stored in browser localStorage. Secure cookie/refresh-token strategy and browser threat-model review, account verification/recovery, session revocation, MFA and login lockout are needed.
- Automated database integration/concurrency tests, dependency scanning, pen testing, accessibility and browser/device tests remain to be done.

## External credentials/infrastructure

- Mongo replica set and database credentials; TLS, hosting, logging and backup services.
- Safaricom Daraja sandbox/production keys, shortcode, passkey and public callback URL—but only after verified callback integration is implemented.
- Optional map/geocoding, image/object storage, email, SMS, WhatsApp and card provider credentials after those integrations exist.

## Deployment blockers

1. Implement and test provider-verified payments and reconciliation before enabling payment.
2. Complete saved-address management and secure checkout UX.
3. Implement or explicitly scope out omitted operations.
4. Test on a replica set: transaction rollback, oversell concurrency, ownership boundaries, callback replay.
5. Review indexes, retention/privacy, media security, token lifecycle, dependencies and permissions.
6. Complete legal policy, accessibility/mobile QA, monitoring, backup restores and incident response.