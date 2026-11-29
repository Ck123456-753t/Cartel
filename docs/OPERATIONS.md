# Operations and deployment

## MongoDB

Checkout needs ACID transactions: run MongoDB as a replica set and use a replica-set-aware `MONGODB_URI`. Initialize a single-node replica set for development per your MongoDB distribution documentation; use managed production replica set infrastructure. Use encrypted connections, network restrictions, database authentication, automated backups and restore drills. Review index creation and rollout behavior before deploying against large collections.

## Deployment

1. Deploy Node.js 20+ behind a TLS-terminating reverse proxy.
2. Set `NODE_ENV=production`, a cryptographically random `SESSION_SECRET` of at least 32 characters, exact `ALLOWED_ORIGINS`, secret-managed Mongo credentials, and production replica set URI.
3. Configure proxy trust accurately; do not expose MongoDB publicly. Set resource limits, process supervision and centralized logs.
4. Run tests/security review in CI; plan database rollout and rollback.
5. Run `npm start`, monitor `/api/health` and `/api/ready`, and alert on auth, payment reconciliation, database and stock anomalies.
6. Bootstrap an owner once with `npm run seed:owner -- "Name" owner@example.com "long-unique-passphrase"`; securely deliver and rotate credentials.

## Authentication portals

Customers and operational staff sign in at `/login`; managers, administrators, and owners use the separate `/admin/login` portal. The backend enforces this split with `/api/auth/login` and `/api/auth/admin/login`, so changing the frontend route cannot grant access to the wrong portal. Customer and admin workspaces additionally enforce role-based route guards. Public registration always creates a customer account; staff accounts must be provisioned through authorized administration workflows.

## Media, email, maps and messaging

Product images may be supplied as URLs or uploaded from the staff product catalogue to Cloudinary. Configure either `CLOUDINARY_URL` or all of `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in the backend environment. Uploads require a product-management role and accept up to five JPEG, PNG, or WebP images per request, limited to 5 MB each. The API checks the file signature and stores only Cloudinary HTTPS URLs in product records; credentials must remain server-side. Without credentials, the upload endpoint returns 503 and URL-based product images continue to work. The newsletter form reports that an email provider is unconfigured and does not silently discard a subscription. Maps, SMS, WhatsApp and email senders are not connected; these credentials are not consumed. Review retention/privacy rules for rider GPS and audit logs with applicable counsel.