import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { Cart, Coupon, Delivery, InventoryMovement, Notification, Order, Payment, Product, User } from '../models.js';

export const MPESA_PAYMENT_TIMEOUT_MS = 2 * 60 * 1000;

export function getMpesaPaymentDeadline(payment) {
  const explicitExpiry = payment?.expiresAt ? new Date(payment.expiresAt).getTime() : NaN;
  if (Number.isFinite(explicitExpiry)) return explicitExpiry;
  const createdAt = new Date(payment?.createdAt).getTime();
  return Number.isFinite(createdAt) ? createdAt + MPESA_PAYMENT_TIMEOUT_MS : NaN;
}

export function isMpesaPaymentExpired(payment, now = new Date()) {
  const deadline = getMpesaPaymentDeadline(payment);
  return Number.isFinite(deadline) && now.getTime() >= deadline;
}

export function calculateCouponDiscount(coupon, subtotal, now = new Date()) {
  if (!coupon?.active || subtotal < coupon.minSpend || (coupon.maxUses != null && coupon.usedCount >= coupon.maxUses) || (coupon.startsAt && now < coupon.startsAt) || (coupon.endsAt && now > coupon.endsAt)) throw Object.assign(new Error('Coupon is invalid or unavailable'), { status: 400 });
  return Math.min(subtotal, coupon.kind === 'percentage' ? Math.round(subtotal * coupon.value / 100) : coupon.value);
}

export async function createOrderFromCart({ userId, addressId, paymentMethod, couponCode, deliveryLocation, session }) {
  const user = await User.findById(userId).session(session);
  if (!user) throw Object.assign(new Error('Account not found'), { status: 404 });
  const savedAddress = user.addresses.id(addressId);
  if (!savedAddress) throw Object.assign(new Error('Choose one of your saved delivery addresses'), { status: 400 });
  const cart = await Cart.findOne({ user: userId }).populate('items.product').session(session);
  if (!cart?.items.length) throw Object.assign(new Error('Your cart is empty'), { status: 400 });
  const items = [];
  let subtotal = 0;
  for (const item of cart.items) {
    const p = item.product;
    if (!p?.active) throw Object.assign(new Error('A cart item is no longer available'), { status: 409 });
    if (p.stock < item.quantity) throw Object.assign(new Error(`${p.name} has insufficient stock`), { status: 409 });
    const unitPrice = p.salePrice ?? p.price;
    items.push({ product: p._id, name: p.name, sku: p.sku, quantity: item.quantity, unitPrice, total: unitPrice * item.quantity });
    subtotal += unitPrice * item.quantity;
  }
  let discount = 0;
  if (couponCode) {
    const coupon = await Coupon.findOneAndUpdate({ code: couponCode.toUpperCase(), active: true, $or: [{ maxUses: null }, { $expr: { $lt: ['$usedCount', '$maxUses'] } }] }, { $inc: { usedCount: 1 } }, { new: true, session });
    discount = calculateCouponDiscount(coupon ? { ...coupon.toObject(), usedCount: Math.max(0, coupon.usedCount - 1) } : null, subtotal);
  }
  for (const item of items) {
    const changed = await Product.updateOne({ _id: item.product, active: true, stock: { $gte: item.quantity } }, { $inc: { stock: -item.quantity, soldCount: item.quantity } }, { session });
    if (changed.modifiedCount !== 1) throw Object.assign(new Error(`Stock changed for ${item.name}; please retry checkout`), { status: 409 });
    await InventoryMovement.create([{ product: item.product, type: 'stock_out', quantity: -item.quantity, actor: userId, note: 'Customer order' }], { session });
  }
  const number = `SS-${new Date().toISOString().slice(0,10).replaceAll('-','')}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const total = Math.max(0, subtotal - discount);
  const addressSnapshot = savedAddress.toObject();
  if (deliveryLocation) addressSnapshot.location = { type: 'Point', coordinates: [deliveryLocation.longitude, deliveryLocation.latitude] };
  const [order] = await Order.create([{ orderNumber: number, customer: userId, items, address: addressSnapshot, subtotal, discount, total, paymentMethod, status: paymentMethod === 'cash_on_delivery' ? 'confirmed' : 'pending_payment', paymentStatus: paymentMethod === 'cash_on_delivery' ? 'unpaid' : 'pending', statusHistory: [{ status: paymentMethod === 'cash_on_delivery' ? 'confirmed' : 'pending_payment', by: userId }] }], { session });
  await Payment.create([{ order: order._id, provider: paymentMethod, amount: total, status: 'pending', expiresAt: paymentMethod === 'mpesa' ? new Date(Date.now() + MPESA_PAYMENT_TIMEOUT_MS) : undefined, metadata: { orderNumber: number } }], { session });
  await Cart.updateOne({ user: userId }, { $set: { items: [] } }, { session });
  await Notification.updateOne({ user: userId, eventKey: `order:${order._id}:created` }, { $setOnInsert: { title: 'Order received', message: `Order ${number} has been created.` } }, { upsert: true, session });
  return order;
}

export async function applyVerifiedPayment({ provider, reference, checkoutRequestId, merchantRequestId, orderId, amount, session, now = new Date() }) {
  const cutoff = new Date(now.getTime() - MPESA_PAYMENT_TIMEOUT_MS);
  const payment = await Payment.findOne({ order: orderId, provider, status: 'pending', 'metadata.checkoutRequestId': checkoutRequestId, 'metadata.merchantRequestId': merchantRequestId, $or: [{ expiresAt: { $gt: now } }, { expiresAt: null, createdAt: { $gt: cutoff } }] }).session(session);
  if (!payment) {
    const previous = await Payment.findOne({ providerReference: reference }).session(session);
    if (previous?.status === 'succeeded') return { duplicate: true, payment: previous };
    throw Object.assign(new Error('No matching pending payment'), { status: 404 });
  }
  if (Number(payment.amount) !== Number(amount)) throw Object.assign(new Error('Verified amount does not match order'), { status: 400 });
  const claimed = await Payment.updateOne({ _id: payment._id, status: 'pending', 'metadata.checkoutRequestId': checkoutRequestId, 'metadata.merchantRequestId': merchantRequestId, providerReference: payment.providerReference }, { $set: { status: 'succeeded', providerReference: reference, verifiedAt: new Date() } }, { session });
  if (claimed.modifiedCount !== 1) throw Object.assign(new Error('Payment callback was already processed'), { status: 409 });
  payment.status = 'succeeded'; payment.providerReference = reference;
  const order = await Order.findOneAndUpdate({ _id: orderId, paymentStatus: 'pending', status: 'pending_payment', paymentMethod: provider }, { $set: { paymentStatus: 'paid', status: 'paid' }, $push: { statusHistory: { status: 'paid', note: 'Provider-verified callback' } } }, { new: true, session });
  if (!order) throw Object.assign(new Error('Order has already been paid or is unavailable'), { status: 409 });
  return { duplicate: false, payment, order };
}

export async function releaseFailedMpesaOrder({ orderId, reason, session, now = new Date() }) {
  const order = await Order.findOneAndUpdate({ _id: orderId, paymentMethod: 'mpesa', paymentStatus: 'pending' }, { $set: { paymentStatus: 'failed', status: 'cancelled' }, $push: { statusHistory: { status: 'cancelled', note: `M-Pesa payment failed: ${String(reason).slice(0,200)}` } } }, { new: true, session });
  if (!order) return { released: false };
  for (const item of order.items) {
    if (!item.product) continue;
    await Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity, soldCount: -item.quantity } }, { session });
    await InventoryMovement.create([{ product: item.product, type: 'release', quantity: item.quantity, actor: order.customer, reference: order.orderNumber, note: 'Release stock for failed M-Pesa payment' }], { session });
  }
  await Payment.updateOne({ order: order._id, provider: 'mpesa', status: 'pending' }, { $set: { status: 'failed', 'metadata.failureReason': String(reason).slice(0,200) } }, { session });
  await restoreFailedOrderToCart({ orderId: order._id, userId: order.customer, session, now });
  return { released: true, order };
}

export async function restoreFailedOrderToCart({ orderId, userId, session, now = new Date() }) {
  const order = await Order.findOneAndUpdate({ _id: orderId, customer: userId, paymentMethod: 'mpesa', paymentStatus: 'failed', cartRestoredAt: null }, { $set: { cartRestoredAt: now } }, { new: true, session });
  if (!order) {
    const alreadyRestored = await Order.findOne({ _id: orderId, customer: userId, paymentMethod: 'mpesa', paymentStatus: 'failed', cartRestoredAt: { $ne: null } }).session(session);
    if (!alreadyRestored) throw Object.assign(new Error('Failed order not found'), { status: 404 });
    return Cart.findOne({ user: userId }).session(session);
  }
  let cart = await Cart.findOne({ user: userId }).session(session);
  if (!cart) [cart] = await Cart.create([{ user: userId, items: [] }], { session });
  for (const item of order.items) {
    if (!item.product) continue;
    const existing = cart.items.find(row => row.product.toString() === item.product.toString());
    if (existing) existing.quantity = Math.min(99, existing.quantity + item.quantity);
    else cart.items.push({ product: item.product, quantity: Math.min(99, item.quantity) });
  }
  await cart.save({ session });
  return cart;
}

export async function expirePendingMpesaOrder({ orderId, now = new Date() }) {
  const cutoff = new Date(now.getTime() - MPESA_PAYMENT_TIMEOUT_MS);
  const candidate = await Payment.findOne({ order: orderId, provider: 'mpesa', status: 'pending', $or: [{ expiresAt: { $lte: now } }, { expiresAt: null, createdAt: { $lte: cutoff } }] }).select('_id').lean();
  if (!candidate) return false;

  const session = await mongoose.startSession();
  let result;
  try {
    await session.withTransaction(async () => {
      result = await releaseFailedMpesaOrder({ orderId, reason: 'Payment window expired after 2 minutes', session, now });
    });
  } finally {
    await session.endSession();
  }
  return Boolean(result?.released);
}

export async function expireStaleMpesaPayments({ now = new Date(), limit = 100 } = {}) {
  const cutoff = new Date(now.getTime() - MPESA_PAYMENT_TIMEOUT_MS);
  const candidates = await Payment.find({ provider: 'mpesa', status: 'pending', $or: [{ expiresAt: { $lte: now } }, { expiresAt: null, createdAt: { $lte: cutoff } }] }).select('order').limit(limit).lean();
  let released = 0;
  for (const payment of candidates) {
    if (await expirePendingMpesaOrder({ orderId: payment.order, now })) released++;
  }
  return released;
}

export async function recordLateMpesaSuccess({ paymentId, reference, checkoutRequestId, merchantRequestId, amount, phone, session }) {
  const payment = await Payment.findOne({ _id: paymentId, provider: 'mpesa', status: 'failed', 'metadata.checkoutRequestId': checkoutRequestId, 'metadata.merchantRequestId': merchantRequestId }).session(session);
  if (!payment || Number(payment.amount) !== Number(amount) || Number(payment.metadata?.amount) !== Number(amount) || payment.metadata?.phone !== phone) {
    throw Object.assign(new Error('Late payment details do not match the original request'), { status: 400 });
  }
  const updated = await Payment.updateOne({ _id: payment._id, status: 'failed' }, { $set: { status: 'review_required', providerReference: reference, verifiedAt: new Date(), 'metadata.latePaymentReviewRequired': true } }, { session });
  if (updated.modifiedCount !== 1) throw Object.assign(new Error('Late payment callback was already processed'), { status: 409 });
  const order = await Order.findOneAndUpdate({ _id: payment.order, paymentStatus: 'failed', status: 'cancelled' }, { $set: { paymentStatus: 'review_required' }, $push: { statusHistory: { status: 'cancelled', note: 'Late M-Pesa success requires manual review; reservation was already released' } } }, { new: true, session });
  if (!order) throw Object.assign(new Error('Expired order is unavailable for late-payment review'), { status: 409 });

  const recipients = await User.find({ active: true, role: { $in: ['owner', 'admin', 'manager'] } }).select('_id').session(session);
  const notices = [
    { user: order.customer, eventKey: `payment:${payment._id}:late-success:customer`, title: 'M-Pesa payment needs review', message: `A payment for expired order ${order.orderNumber} arrived after its stock reservation was released. Please contact support and do not pay again yet.` },
    ...recipients.map(user => ({ user: user._id, eventKey: `payment:${payment._id}:late-success:${user._id}`, title: 'Late M-Pesa payment needs review', message: `Order ${order.orderNumber} received a successful M-Pesa callback after its reservation expired. Check receipt ${reference} and arrange fulfillment or refund.` }))
  ];
  await Notification.bulkWrite(notices.map(notice => ({ updateOne: { filter: { user: notice.user, eventKey: notice.eventKey }, update: { $setOnInsert: notice }, upsert: true } })), { session });
  return { payment, order };
}

export async function assignDelivery(orderId, riderId, actorId) {
  const rider = await User.findOne({ _id: riderId, role: 'rider', active: true });
  if (!rider) throw Object.assign(new Error('Active rider not found'), { status: 404 });
  const order = await Order.findOneAndUpdate({ _id: orderId, status: { $in: ['paid','confirmed','processing','packed','ready_for_dispatch'] } }, { $set: { rider: riderId, status: 'assigned_to_rider' }, $push: { statusHistory: { status: 'assigned_to_rider', by: actorId } } }, { new: true });
  if (!order) throw Object.assign(new Error('Order cannot be assigned in its current state'), { status: 409 });
  const delivery = await Delivery.findOneAndUpdate({ order: orderId }, { $set: { rider: riderId, status: 'assigned', sharingActive: false } }, { upsert: true, new: true, runValidators: true });
  return { order, delivery };
}