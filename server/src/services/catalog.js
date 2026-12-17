import Product from '../models/Product.js';
import { aiEnabled, embedTexts } from './gemini.js';

const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);

export const cardOf = (p) => ({ _id: p._id, slug: p.slug, name: p.name, category: p.category, price: p.price, mrp: p.mrp, images: p.images, colors: p.colors, sizes: p.sizes, rating: p.rating, stock: p.stock, fit: p.fit });

export const embedText = (p) => `${p.name}. ${p.category}. ${p.fit || ''} fit. ${p.fabric || ''}. Colors: ${(p.colors || []).map((c) => c.name).join(', ')}. ${(p.tags || []).join(', ')}. ${p.description || ''}`;

export function filterFrom({ category, minPrice, maxPrice, color, size, featured }) {
  const f = {};
  if (category) f.category = new RegExp(`^${esc(category)}$`, 'i');
  if (minPrice || maxPrice) f.price = { ...(minPrice ? { $gte: +minPrice } : {}), ...(maxPrice ? { $lte: +maxPrice } : {}) };
  if (color) f['colors.name'] = new RegExp(`^${esc(color)}$`, 'i');
  if (size) f.sizes = String(size).toUpperCase();
  if (featured) f.featured = true;
  return f;
}

export const textMatch = (q) => {
  const rx = new RegExp(String(q).split(/\s+/).filter((t) => t.length > 1).map(esc).join('|') || esc(q), 'i');
  return { $or: [{ name: rx }, { tags: rx }, { category: rx }, { description: rx }] };
};

const SORTS = { price_asc: { price: 1 }, price_desc: { price: -1 }, newest: { createdAt: -1 }, popular: { rating: -1, numReviews: -1 } };
export const sortOf = (s) => SORTS[s] || { featured: -1, createdAt: -1 };

// Semantic search: filters in Mongo first, then rank by embedding similarity. Falls back to keyword search.
export async function searchProducts({ query, sort = 'relevance', limit = 24, inStockOnly = false, ...filters }) {
  const filter = filterFrom(filters);
  if (inStockOnly) filter.stock = { $gt: 0 };
  let items = null;
  if (query && aiEnabled()) {
    try {
      const cands = await Product.find(filter).select('+embedding').lean();
      const withEmb = cands.filter((c) => c.embedding?.length);
      if (withEmb.length) {
        const [qv] = await embedTexts([query], 'RETRIEVAL_QUERY');
        items = withEmb.map((c) => ({ ...c, _s: dot(c.embedding, qv) })).sort((a, b) => b._s - a._s);
      }
    } catch { /* fall back to keyword */ }
  }
  if (!items) items = await Product.find(query ? { ...filter, ...textMatch(query) } : filter).sort(sortOf(sort)).lean();
  items = items.slice(0, limit);
  if (SORTS[sort] && query) { const k = Object.keys(SORTS[sort])[0]; const d = SORTS[sort][k]; items.sort((a, b) => (a[k] - b[k]) * d); }
  return items.map(cardOf);
}
