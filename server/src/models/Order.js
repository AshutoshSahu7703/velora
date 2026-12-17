import mongoose from 'mongoose';
const item = new mongoose.Schema({ product: mongoose.Schema.Types.ObjectId, slug: String, name: String, image: String, price: Number, size: String, color: String, qty: Number }, { _id: false });
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, required: true },
  items: [item],
  address: { name: String, phone: String, line1: String, city: String, state: String, pincode: String },
  paymentMethod: { type: String, enum: ['cod', 'razorpay'], default: 'cod' },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
  razorpay: { orderId: String, paymentId: String },
  itemsTotal: Number, shipping: Number, total: Number,
  status: { type: String, enum: ['placed', 'packed', 'shipped', 'delivered', 'cancelled'], default: 'placed' },
}, { timestamps: true });
export default mongoose.model('Order', schema);
