import Product, { CATEGORIES } from '../models/Product.js';
import { callGemini } from './gemini.js';
import { searchProducts, cardOf } from './catalog.js';

const SYSTEM = `You are Velora's personal AI stylist for an Indian premium clothing brand. Prices are in INR (₹).
- You understand English and Hinglish. "2000 ke andar" means maxPrice 2000.
- To find clothes ALWAYS call search_products. Never invent products, prices or availability.
- The app shows product cards automatically, so do not list every product's details. Reply in 2-3 short friendly sentences that point out why the picks fit.
- If nothing matches, say so and suggest relaxing one filter (budget, colour or size).
- Call add_to_cart only when the customer clearly asks to add an item, and only with a size and colour they chose or agreed to.
- You may suggest outfit combinations by searching more than once (for example a shirt and matching pants).
- Politely decline topics that are not about shopping or styling.`;

const tools = [{
  functionDeclarations: [
    { name: 'search_products', description: 'Search the store catalogue. Use for any request to find, show, suggest or recommend clothes.',
      parameters: { type: 'OBJECT', properties: {
        query: { type: 'STRING', description: 'style, fit or occasion keywords, e.g. "oversized black shirt for college"' },
        category: { type: 'STRING', enum: CATEGORIES }, maxPrice: { type: 'NUMBER' }, minPrice: { type: 'NUMBER' },
        color: { type: 'STRING', description: 'a single colour name like Black, Olive, Navy' }, size: { type: 'STRING', enum: ['S', 'M', 'L', 'XL', 'XXL'] },
        sort: { type: 'STRING', enum: ['relevance', 'price_asc', 'price_desc', 'newest'] } } } },
    { name: 'get_product', description: 'Get full details of one product by its id.', parameters: { type: 'OBJECT', properties: { productId: { type: 'STRING' } }, required: ['productId'] } },
    { name: 'add_to_cart', description: 'Add a product to the customer cart.',
      parameters: { type: 'OBJECT', properties: { productId: { type: 'STRING' }, size: { type: 'STRING' }, color: { type: 'STRING' }, quantity: { type: 'NUMBER' } }, required: ['productId', 'size'] } },
  ],
}];

const brief = (p) => ({ id: String(p._id), name: p.name, category: p.category, price: p.price, colors: p.colors?.map((c) => c.name), sizes: p.sizes, fit: p.fit, inStock: p.stock > 0 });

async function exec(name, a) {
  if (name === 'search_products') {
    const items = await searchProducts({ query: a.query, category: a.category, minPrice: a.minPrice, maxPrice: a.maxPrice, color: a.color, size: a.size, sort: a.sort || 'relevance', limit: 5, inStockOnly: true });
    return { forModel: items.length ? items.map(brief) : 'No products matched these filters.', products: items };
  }
  if (name === 'get_product') {
    const p = await Product.findById(a.productId).lean().catch(() => null);
    return p ? { forModel: { ...brief(p), description: p.description, fabric: p.fabric }, products: [cardOf(p)] } : { forModel: 'Product not found.' };
  }
  if (name === 'add_to_cart') {
    const p = await Product.findById(a.productId).lean().catch(() => null);
    if (!p) return { forModel: 'Product not found.' };
    const size = String(a.size).toUpperCase();
    if (!p.sizes.includes(size)) return { forModel: `Size ${size} is not available. Available sizes: ${p.sizes.join(', ')}` };
    if (p.stock < 1) return { forModel: 'This product is out of stock.' };
    let ci = p.colors.findIndex((c) => c.name.toLowerCase() === String(a.color || '').toLowerCase()); if (ci < 0) ci = 0;
    const qty = Math.min(Math.max(1, Math.round(a.quantity || 1)), 5);
    const item = { productId: String(p._id), slug: p.slug, name: p.name, price: p.price, image: p.images[ci] || p.images[0], size, color: p.colors[ci]?.name, qty, stock: p.stock };
    return { forModel: `Added ${qty} x ${p.name} (${size}, ${item.color}) to the cart.`, actions: [{ type: 'add_to_cart', item }] };
  }
  return { forModel: 'Unknown tool.' };
}

export async function runAssistant(messages) {
  const contents = messages.slice(-12).map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: String(m.content).slice(0, 1500) }] }));
  const products = []; const actions = [];
  for (let i = 0; i < 5; i++) {
    const data = await callGemini({ system: SYSTEM, contents, tools, temperature: 0.4 });
    const content = data.candidates?.[0]?.content;
    const parts = content?.parts || [];
    const calls = parts.filter((p) => p.functionCall);
    if (!calls.length) {
      const seen = new Set();
      const uniq = products.filter((p) => !seen.has(String(p._id)) && seen.add(String(p._id))).slice(0, 6);
      return { reply: parts.map((p) => p.text || '').join('').trim() || 'I could not find a good match. Try changing the budget or colour?', products: uniq, actions };
    }
    contents.push(content);
    const responses = [];
    for (const c of calls) {
      const out = await exec(c.functionCall.name, c.functionCall.args || {});
      products.push(...(out.products || [])); actions.push(...(out.actions || []));
      responses.push({ functionResponse: { name: c.functionCall.name, response: { result: out.forModel } } });
    }
    contents.push({ role: 'user', parts: responses });
  }
  return { reply: 'Here is what I found.', products: products.slice(0, 6), actions };
}
