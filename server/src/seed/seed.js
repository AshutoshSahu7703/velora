import 'dotenv/config';
import dns from 'dns';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { embedText } from '../services/catalog.js';
import { aiEnabled, embedTexts } from '../services/gemini.js';

if (process.env.USE_GOOGLE_DNS === 'true') dns.setServers(['8.8.8.8', '1.1.1.1']);
const PEXELS_KEY = process.env.PEXELS_API_KEY;
const UNSPLASH_KEY = process.env.UNSPLASH_ACCESS_KEY;
const PHOTO_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../client/public/products');

const COLORS = { Black: '#111111', White: '#f5f5f2', Olive: '#556b2f', Navy: '#1f2a44', Beige: '#d8c3a5', Grey: '#8a8d91', Maroon: '#6d1f2c', 'Sky Blue': '#8ec5e8', Mustard: '#d4a017', Charcoal: '#36393f', Brown: '#6b4a35', Sage: '#9caf88' };
const WORD_COLOR = { black: 'Black', white: 'White', grey: 'Grey', gray: 'Grey', navy: 'Navy', blue: 'Navy', denim: 'Navy', green: 'Olive', olive: 'Olive', beige: 'Beige', cream: 'Beige', tan: 'Beige', khaki: 'Beige', brown: 'Brown', red: 'Maroon', maroon: 'Maroon', burgundy: 'Maroon', yellow: 'Mustard', mustard: 'Mustard', charcoal: 'Charcoal' };
const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

// [name, Pexels search keywords]
const CATALOG = {
  'T-Shirts': { type: 'tshirt', fabric: '240 GSM combed cotton', base: 699, step: 100, occ: ['casual', 'college', 'street'], items: [
    ['Oversized Drop-Shoulder Tee', 'oversized t-shirt'], ['Essential Crew Neck Tee', 'crew neck t-shirt'], ['Boxy Heavyweight Tee', 'boxy t-shirt streetwear'], ['Graphic Street Tee', 'graphic t-shirt street style'], ['Polo Knit Tee', 'polo shirt'],
    ['Henley Slub Tee', 'henley shirt'], ['Acid Wash Oversized Tee', 'washed t-shirt'], ['Pocket Everyday Tee', 'plain t-shirt'], ['Ribbed Fitted Tee', 'fitted t-shirt'], ['Longline Curved-Hem Tee', 'long t-shirt'] ] },
  Shirts: { type: 'shirt', fabric: 'breathable linen-cotton blend', base: 1199, step: 150, occ: ['formal', 'office', 'casual', 'party'], items: [
    ['Linen Resort Shirt', 'linen shirt'], ['Oxford Button-Down Shirt', 'oxford shirt'], ['Cuban Collar Shirt', 'camp collar shirt'], ['Flannel Check Shirt', 'checked flannel shirt'], ['Mandarin Collar Shirt', 'mandarin collar shirt'],
    ['Denim Western Shirt', 'denim shirt'], ['Striped Casual Shirt', 'striped shirt'], ['Poplin Formal Shirt', 'white formal shirt'], ['Overdyed Camp Shirt', 'short sleeve shirt'], ['Textured Weave Shirt', 'button up shirt fashion'] ] },
  Hoodies: { type: 'hoodie', fabric: '380 GSM brushed fleece', base: 1699, step: 200, occ: ['winter', 'casual', 'street', 'gym'], items: [
    ['Heavyweight Zip Hoodie', 'zip up hoodie'], ['Oversized Pullover Hoodie', 'oversized hoodie'], ['Cropped Boxy Hoodie', 'boxy hoodie'], ['Fleece Crew Sweatshirt', 'crewneck sweatshirt'], ['Washed Vintage Hoodie', 'vintage hoodie'],
    ['Tech Track Hoodie', 'streetwear hoodie'], ['Quarter-Zip Sweatshirt', 'half zip sweatshirt'], ['Everyday Pullover Hoodie', 'grey hoodie'], ['Contrast Panel Hoodie', 'hooded sweatshirt'], ['Ribbed Knit Hoodie', 'knit sweater hoodie'] ] },
  Pants: { type: 'pants', fabric: 'stretch cotton twill', base: 1299, step: 200, occ: ['casual', 'office', 'street', 'travel'], items: [
    ['Relaxed Cargo Pants', 'cargo pants'], ['Slim Fit Chinos', 'chinos'], ['Wide-Leg Trousers', 'wide leg trousers'], ['Straight Fit Jeans', 'jeans'], ['Jogger Sweatpants', 'jogger pants'],
    ['Pleated Formal Trousers', 'formal trousers'], ['Parachute Pants', 'baggy pants streetwear'], ['Tapered Linen Pants', 'linen pants'], ['Carpenter Denim', 'baggy jeans'], ['Utility Work Pants', 'utility pants'] ] },
  Jackets: { type: 'jacket', fabric: 'water-resistant shell with soft lining', base: 2299, step: 350, occ: ['winter', 'street', 'travel', 'party'], items: [
    ['Bomber Jacket', 'bomber jacket'], ['Denim Trucker Jacket', 'denim jacket'], ['Quilted Puffer Jacket', 'puffer jacket'], ['Varsity Jacket', 'varsity jacket'], ['Coach Windbreaker', 'windbreaker jacket'],
    ['Overshirt Jacket', 'overshirt jacket'], ['Faux Leather Biker Jacket', 'leather jacket'], ['Tailored Blazer', 'blazer'], ['Field Jacket', 'field jacket'], ['Shearling Collar Jacket', 'winter coat jacket'] ] },
};

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const fitOf = (n) => (/oversized|boxy|wide|parachute|relaxed|baggy|longline/i.test(n) ? (/relaxed/i.test(n) ? 'Relaxed' : 'Oversized') : /slim|fitted/i.test(n) ? 'Slim' : 'Regular');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function colorOf(photo) {
  const alt = (photo.alt || '').toLowerCase();
  for (const [w, c] of Object.entries(WORD_COLOR)) if (new RegExp(`\\b${w}\\b`).test(alt)) return c;
  const a = rgb(photo.avg_color || '#808080');
  return Object.entries(COLORS).map(([n, h]) => [n, rgb(h).reduce((s, v, i) => s + (v - a[i]) ** 2, 0)]).sort((x, y) => x[1] - y[1])[0][0];
}

const cache = new Map();
async function search(q) {
  if (cache.has(q)) return cache.get(q);
  const res = await fetch(`https://api.pexels.com/v1/search?query=${encodeURIComponent(q)}&per_page=30&orientation=portrait`, { headers: { Authorization: PEXELS_KEY } });
  if (!res.ok) throw new Error(`Pexels API ${res.status}`);
  const photos = ((await res.json()).photos || []).filter((p) => !/woman|women|girl|female|lady|shirtless|topless|naked|underwear|child|kid|baby/i.test(p.alt || ''));
  photos.sort((a, b) => /\b(man|men|male|guy)\b/i.test(b.alt || '') - /\b(man|men|male|guy)\b/i.test(a.alt || ''));
  cache.set(q, photos); await sleep(250); return photos;
}

// 1) photos you put in client/public/products/<Category>/  2) Pexels API  3) Unsplash API  4) generated illustration
const local = {};
for (const cat of Object.keys(CATALOG)) {
  const dir = path.join(PHOTO_DIR, cat);
  local[cat] = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort() : [];
}
const localColor = (file) => { const f = file.toLowerCase(); for (const [w, c] of Object.entries(WORD_COLOR)) if (new RegExp(`(^|[^a-z])${w}([^a-z]|$)`).test(f)) return c; return null; };

const unsplashCache = new Map();
async function unsplash(q) {
  if (unsplashCache.has(q)) return unsplashCache.get(q);
  const res = await fetch(`https://api.unsplash.com/search/photos?query=${encodeURIComponent(q)}&per_page=30&orientation=portrait&content_filter=high`, { headers: { Authorization: `Client-ID ${UNSPLASH_KEY}` } });
  if (!res.ok) throw new Error(`Unsplash API ${res.status}`);
  const photos = ((await res.json()).results || []).filter((p) => !/woman|women|girl|female|lady|shirtless|topless|naked|underwear|child|kid|baby/i.test(p.alt_description || ''));
  unsplashCache.set(q, photos); await sleep(250); return photos;
}

const used = new Set(); let pexelsOk = !!PEXELS_KEY; let unsplashOk = !!UNSPLASH_KEY;
async function pickPhoto(keywords, category) {
  const file = local[category].shift();
  if (file) return { url: `/products/${category}/${encodeURIComponent(file)}`, color: localColor(file) };
  for (const q of [`man ${keywords}`, `man wearing ${category.toLowerCase().replace(/s$/, '')}`]) {
    if (pexelsOk) {
      try { const hit = (await search(q)).find((p) => !used.has(`px${p.id}`)); if (hit) { used.add(`px${hit.id}`); return { url: hit.src.portrait, color: colorOf(hit) }; } }
      catch (e) { console.log(`Pexels issue (${e.message}).`); pexelsOk = false; }
    }
    if (unsplashOk) {
      try { const hit = (await unsplash(q)).find((p) => !used.has(`us${p.id}`)); if (hit) { used.add(`us${hit.id}`); return { url: `${hit.urls.raw}&w=800&h=1100&fit=crop&crop=entropy&q=80`, color: colorOf({ alt: hit.alt_description, avg_color: hit.color }) }; } }
      catch (e) { console.log(`Unsplash issue (${e.message}).`); unsplashOk = false; }
    }
  }
  return null;
}

const haveLocal = Object.values(local).some((l) => l.length);
if (!haveLocal && !PEXELS_KEY && !UNSPLASH_KEY) console.log('No photos found: using generated illustrations. Put photos in client/public/products/<Category>/ (see README) and run the seed again.');

const products = [];
for (const [category, spec] of Object.entries(CATALOG)) {
  for (const [j, [name, kw]] of spec.items.entries()) {
    const photo = await pickPhoto(kw, category);
    const colorName = (photo && photo.color) || Object.keys(COLORS)[(j * 5 + category.length) % 12];
    const colors = [{ name: colorName, hex: COLORS[colorName] }];
    const price = spec.base + j * spec.step - 1; const fit = fitOf(name);
    products.push({
      name, slug: `${slugify(name)}-${slugify(category)}`, category, price, mrp: j % 2 === 0 ? Math.round((price * 1.35) / 100) * 100 - 1 : undefined,
      colors, images: [photo ? photo.url : `/api/img/${spec.type}/${colors[0].hex.slice(1)}.svg`], sizes: SIZES,
      tags: [category.toLowerCase(), fit.toLowerCase(), ...spec.occ, colorName.toLowerCase()], fit, fabric: spec.fabric,
      stock: 5 + Math.floor(rnd() * 40), rating: +(3.9 + rnd() * 0.9).toFixed(1), numReviews: 12 + Math.floor(rnd() * 300), featured: j < 2,
      description: `${name} cut from ${spec.fabric}. A ${fit.toLowerCase()} fit in ${colorName.toLowerCase()} that sits right for ${spec.occ.slice(0, 2).join(' and ')} wear, with clean finishing and a premium hand feel. Pairs easily with the rest of your wardrobe.`,
    });
    process.stdout.write('.');
  }
}
console.log(`\nPrepared ${products.length} products (${products.filter((p) => !p.images[0].startsWith('/api/')).length} with real photos)`);

await mongoose.connect(process.env.MONGO_URI);
await Product.deleteMany({});
const docs = await Product.insertMany(products);
console.log(`Inserted ${docs.length} products`);

if (aiEnabled()) {
  try {
    const vecs = await embedTexts(docs.map(embedText));
    await Product.bulkWrite(docs.map((d, i) => ({ updateOne: { filter: { _id: d._id }, update: { embedding: vecs[i] } } })));
    console.log('Embeddings saved (semantic search ready)');
  } catch (e) { console.log('Embeddings skipped:', e.message); }
} else console.log('No GEMINI_API_KEY, embeddings skipped (keyword search will be used)');

for (const [name, email, pw, role] of [['Admin', 'admin@velora.com', 'Admin@123', 'admin'], ['Demo User', 'demo@velora.com', 'Demo@123', 'user']]) {
  if (!(await User.findOne({ email }))) await User.create({ name, email, password: await bcrypt.hash(pw, 10), role });
}
console.log('Users ready: admin@velora.com / Admin@123 and demo@velora.com / Demo@123');
await mongoose.disconnect();
