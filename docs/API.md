# API and role guide

Base URL `/api`; JSON requests; authenticated routes accept `Authorization: Bearer <token>`. Errors use `{ "error": "…" }`. IDs are MongoDB ObjectIds.

## Roles

`customer`, `support`, `cashier`, `rider`, `packer`, `inventory_manager`, `manager`, `admin`, `owner`. Public registration assigns only `customer`. The owner alone can grant other staff roles, including cashier; owner assignment is excluded from the role-management endpoint. Cashier access is limited to payment-status and operational workflows, not admin settings or role grants. Administrative APIs enforce roles server-side.

## Workflows

1. `POST /auth/register` with `{ "name", "email", "password", "phone?" }` (password at least 10 characters). `POST /auth/login` returns `{ token, user }`.
2. Browse `GET /products?search=&category=&minPrice=&maxPrice=&available=true&sort=newest|price_asc|price_desc|popular|rating&page=1&limit=16`.
3. Add items with `PUT /cart/items` and `{ "productId", "quantity" }`. Manage private saved addresses with `GET/POST /auth/addresses`, `PUT/DELETE /auth/addresses/:id`. Address writes validate required fields and coordinate pairs; users can only modify their own addresses.
4. Check `GET /checkout/options` for enabled methods. `POST /orders` accepts `{ "addressId", "deliveryLocation": { "latitude", "longitude" }, "paymentMethod": "mpesa"|"cash_on_delivery", "phone?", "couponCode?" }`. The server creates the order from current database prices and calls Daraja STK for the computed total. COD requires the owner/admin `cash_on_delivery_enabled` setting. Orders require an address and customer-consented GPS map pin. No browser response can mark payment successful; M-Pesa orders remain pending until the protected callback confirms payment. See [`PAYMENT_INTEGRATION.md`](./PAYMENT_INTEGRATION.md).
5. Staff manage order transitions and delivery assignment. Riders must have an assigned active delivery, explicitly consent to location sharing, and send valid coordinates. Stop-sharing removes the last coordinate.
6. `GET /orders/:id/tracking` is restricted to the customer or staff; recent rider coordinates appear only while sharing is active.
7. If an M-Pesa payment reaches a confirmed failed state, the owning customer can `POST /orders/:id/restore-cart` to merge that order's items back into their cart. The endpoint rejects pending/successful orders and requests by other customers.

## Payment security

M-Pesa Buy Goods Online STK is gated by server-only Daraja Till credentials and a high-entropy callback token. `GET /orders/:id/payment-status` returns status only to the customer who owns the order or authorized operations staff. Callback handling validates the callback token, both Daraja request IDs, phone and amount, and stores the receipt idempotently. Daraja callback authenticity/reconciliation and production merchant setup remain go-live review items; see [`PAYMENT_INTEGRATION.md`](./PAYMENT_INTEGRATION.md).

## Error codes

- `400`: malformed input, coupon failure, invalid transition.
- `401`: missing/expired/invalid token or credentials.
- `403`: permission, ownership or consent boundary violation.
- `404`: missing resource (customer order ownership deliberately appears as not found).
- `409`: stock conflict or invalid current-state operation.
- `503`: unavailable payment integration or database readiness.