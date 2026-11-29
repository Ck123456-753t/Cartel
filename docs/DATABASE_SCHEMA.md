# Database schema

Mongoose schemas are defined in `backend/src/models.js`. Current collections/models: User (embedded private addresses and wishlist refs), Category, Product, Cart, Order (price snapshots and status history), Payment, InventoryMovement, Delivery (consent/time/location), AuditLog, Coupon, SupportTicket, Notification, SystemSetting, Review, Attendance, Shift and Task. Models use validation, timestamps and uniqueness/index constraints where appropriate. Mongo replica set transactions are required for checkout.

Warehouses, suppliers, purchase orders, refunds, leave, delivery zones, newsletter subscriptions and custom permission records are not modeled yet. Do not infer these features from the proposed folder structure.