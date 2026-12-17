import mongoose from 'mongoose';
export const CATEGORIES = ['T-Shirts', 'Shirts', 'Hoodies', 'Pants', 'Jackets'];
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, unique: true, index: true },
  description: { type: String, default: '' },
  category: { type: String, enum: CATEGORIES, required: true, index: true },
  price: { type: Number, required: true, min: 0, index: true },
  mrp: Number,
  colors: [{ _id: false, name: String, hex: String }],
  sizes: [String],
  images: [String], // images[i] belongs to colors[i]
  tags: [String], fit: String, fabric: String,
  stock: { type: Number, default: 0 },
  rating: { type: Number, default: 4.3 }, numReviews: { type: Number, default: 0 },
  featured: { type: Boolean, default: false },
  embedding: { type: [Number], select: false },
}, { timestamps: true });
export default mongoose.model('Product', schema);
