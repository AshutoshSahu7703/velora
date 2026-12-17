import Product from '../models/Product.js';
import { asyncHandler, HttpError } from '../utils/asyncHandler.js';
import { cardOf, dot, embedText, filterFrom, searchProducts, sortOf, textMatch } from '../services/catalog.js';
import { aiEnabled, embedTexts } from '../services/gemini.js';

const TYPE = { 'T-Shirts': 'tshirt', Shirts: 'shirt', Hoodies: 'hoodie', Pants: 'pants', Jackets: 'jacket' };
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const list = asyncHandler(async (req, res) => {
  const { q, sort, page = 1, limit = 12 } = req.query;
  const filter = filterFrom(req.query);
  if (q) Object.assign(filter, textMatch(q));
  const lim = Math.min(48, Number(limit) || 12); const pg = Math.max(1, Number(page) || 1);
  const [items, total] = await Promise.all([Product.find(filter).sort(sortOf(sort)).skip((pg - 1) * lim).limit(lim).lean(), Product.countDocuments(filter)]);
  res.json({ products: items.map(cardOf), total, page: pg, pages: Math.ceil(total / lim) || 1 });
});

export const smart = asyncHandler(async (req, res) => {
  const items = await searchProducts({ ...req.query, query: req.query.q, limit: 24 });
  res.json({ products: items, total: items.length, page: 1, pages: 1 });
});

export const get = asyncHandler(async (req, res) => {
  const p = await Product.findOne({ slug: req.params.slug }).lean();
  if (!p) throw new HttpError(404, 'Product not found');
  res.json({ product: p });
});

export const similar = asyncHandler(async (req, res) => {
  const base = await Product.findById(req.params.id).select('+embedding').lean();
  if (!base) throw new HttpError(404, 'Product not found');
  const others = await Product.find({ _id: { $ne: base._id } }).select('+embedding').lean();
  let ranked;
  if (base.embedding?.length) ranked = others.filter((o) => o.embedding?.length).map((o) => ({ ...o, _s: dot(o.embedding, base.embedding) })).sort((a, b) => b._s - a._s);
  else ranked = others.filter((o) => o.category === base.category);
  res.json({ products: ranked.slice(0, 4).map(cardOf) });
});

async function withEmbedding(data) {
  if (!aiEnabled()) return data;
  try { data.embedding = (await embedTexts([embedText(data)]))[0]; } catch { /* optional */ }
  return data;
}
function clean(b) {
  const colors = (b.colors || []).filter((c) => c.name).map((c) => ({ name: c.name, hex: c.hex || '#111111' }));
  const t = TYPE[b.category] || 'tshirt';
  const images = colors.map((c, i) => (b.images?.[i] || '').trim() || `/api/img/${t}/${(c.hex || '#111111').replace('#', '')}.svg`);
  return { name: b.name, description: b.description, category: b.category, price: Number(b.price), mrp: Number(b.mrp) || undefined, colors, images,
    sizes: b.sizes || [], tags: (b.tags || []).map((x) => String(x).trim()).filter(Boolean), fit: b.fit, fabric: b.fabric, stock: Number(b.stock) || 0, featured: !!b.featured };
}

export const create = asyncHandler(async (req, res) => {
  const data = clean(req.body);
  if (!data.name || !data.category || !(data.price >= 0) || !data.colors.length || !data.sizes.length) throw new HttpError(400, 'Name, category, price, at least one colour and one size are required');
  data.slug = `${slugify(data.name)}-${Math.random().toString(36).slice(2, 6)}`;
  res.status(201).json({ product: await Product.create(await withEmbedding(data)) });
});
export const update = asyncHandler(async (req, res) => {
  const data = await withEmbedding(clean(req.body));
  const p = await Product.findByIdAndUpdate(req.params.id, data, { new: true });
  if (!p) throw new HttpError(404, 'Product not found');
  res.json({ product: p });
});
export const remove = asyncHandler(async (req, res) => {
  const p = await Product.findByIdAndDelete(req.params.id);
  if (!p) throw new HttpError(404, 'Product not found');
  res.json({ id: p._id });
});
