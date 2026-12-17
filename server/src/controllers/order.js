import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { asyncHandler, HttpError } from '../utils/asyncHandler.js';
import { createRzpOrder, razorpayEnabled, verifySignature } from '../services/razorpay.js';

export const config = (_q, res) => res.json({ razorpayKey: razorpayEnabled() ? process.env.RAZORPAY_KEY_ID : null, freeShippingAbove: 1999, shippingFee: 99 });

export const create = asyncHandler(async (req, res) => {
  const { items = [], address = {}, paymentMethod = 'cod' } = req.body;
  if (!items.length) throw new HttpError(400, 'Your cart is empty');
  for (const k of ['name', 'phone', 'line1', 'city', 'state', 'pincode']) if (!String(address[k] || '').trim()) throw new HttpError(400, `Address: ${k} is required`);
  if (paymentMethod === 'razorpay' && !razorpayEnabled()) throw new HttpError(400, 'Online payment is not enabled');

  const lines = []; let itemsTotal = 0;
  for (const it of items) {
    const p = await Product.findById(it.productId);
    const qty = Math.min(10, Math.max(1, Number(it.qty) || 1));
    if (!p) throw new HttpError(400, 'A product in your cart no longer exists');
    if (!p.sizes.includes(it.size)) throw new HttpError(400, `${p.name}: size ${it.size} not available`);
    if (p.stock < qty) throw new HttpError(409, `${p.name} has only ${p.stock} left`);
    let ci = p.colors.findIndex((c) => c.name === it.color); if (ci < 0) ci = 0;
    lines.push({ product: p._id, slug: p.slug, name: p.name, image: p.images[ci] || p.images[0], price: p.price, size: it.size, color: p.colors[ci]?.name, qty });
    itemsTotal += p.price * qty;
  }
  const shipping = itemsTotal >= 1999 ? 0 : 99;
  const order = await Order.create({ user: req.userId, items: lines, address, paymentMethod, itemsTotal, shipping, total: itemsTotal + shipping });
  for (const l of lines) await Product.updateOne({ _id: l.product }, { $inc: { stock: -l.qty } });

  if (paymentMethod === 'razorpay') {
    const r = await createRzpOrder(order.total, String(order._id));
    order.razorpay = { orderId: r.id }; await order.save();
    return res.status(201).json({ order, razorpay: { keyId: process.env.RAZORPAY_KEY_ID, orderId: r.id, amount: r.amount, currency: r.currency } });
  }
  res.status(201).json({ order });
});

export const verifyPayment = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.userId });
  if (!order) throw new HttpError(404, 'Order not found');
  const { razorpay_order_id: oid, razorpay_payment_id: pid, razorpay_signature: sig } = req.body;
  if (oid !== order.razorpay?.orderId || !verifySignature(oid, pid, sig)) { order.paymentStatus = 'failed'; await order.save(); throw new HttpError(400, 'Payment verification failed'); }
  order.paymentStatus = 'paid'; order.razorpay.paymentId = pid; await order.save();
  res.json({ order });
});

export const mine = asyncHandler(async (req, res) => res.json({ orders: await Order.find({ user: req.userId }).sort('-createdAt') }));
export const get = asyncHandler(async (req, res) => {
  const o = await Order.findOne({ _id: req.params.id, ...(req.role === 'admin' ? {} : { user: req.userId }) }).populate('user', 'name email');
  if (!o) throw new HttpError(404, 'Order not found');
  res.json({ order: o });
});

export const adminAll = asyncHandler(async (_req, res) => res.json({ orders: await Order.find().populate('user', 'name email').sort('-createdAt').limit(200) }));
export const setStatus = asyncHandler(async (req, res) => {
  const o = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
  if (!o) throw new HttpError(404, 'Order not found');
  res.json({ order: o });
});

export const stats = asyncHandler(async (_req, res) => {
  const [orders, products, users, recent] = await Promise.all([Order.find({ status: { $ne: 'cancelled' } }).select('total createdAt'), Product.countDocuments(), User.countDocuments(), Order.find().populate('user', 'name').sort('-createdAt').limit(6)]);
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (6 - i)); return d; });
  const last7 = days.map((d) => ({ date: d.toISOString().slice(0, 10), total: orders.filter((o) => o.createdAt >= d && o.createdAt < new Date(d.getTime() + 864e5)).reduce((s, o) => s + o.total, 0) }));
  res.json({ revenue: orders.reduce((s, o) => s + o.total, 0), orders: orders.length, products, users, recent, last7 });
});
