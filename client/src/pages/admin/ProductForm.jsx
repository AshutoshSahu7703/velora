import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { Loader2, Plus, Sparkles, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../lib/api';
import { Page } from '../../components/ui';
import { fetchProduct, saveProduct } from '../../features/products/productsSlice';
import { CATEGORIES, SIZES } from '../../lib/format';

const blank = { name: '', category: 'T-Shirts', price: '', mrp: '', stock: 20, fit: 'Regular', fabric: '', description: '', tags: '', sizes: SIZES, colors: [{ name: 'Black', hex: '#111111', image: '' }], featured: false };
const L = ({ t, children }) => <div><label className="mb-1 block text-sm font-medium">{t}</label>{children}</div>;

export default function ProductForm() {
  const { slug } = useParams(); const nav = useNavigate(); const dispatch = useDispatch();
  const current = useSelector((s) => s.products.current);
  const [f, setF] = useState(blank); const [busy, setBusy] = useState(false); const [ai, setAi] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  useEffect(() => { if (slug) dispatch(fetchProduct(slug)); }, [slug, dispatch]);
  useEffect(() => {
    if (slug && current?.slug === slug) setF({ ...current, tags: (current.tags || []).join(', '), mrp: current.mrp || '', colors: current.colors.map((c, i) => ({ ...c, image: current.images[i]?.startsWith('/api/img') ? '' : current.images[i] || '' })) });
  }, [current, slug]);

  const gen = async () => {
    if (!f.name) return toast.error('Enter a product name first');
    setAi(true);
    try { const { data } = await api.post('/ai/describe', { name: f.name, category: f.category, keywords: `${f.fabric} ${f.tags}` }); setF((o) => ({ ...o, description: data.description, fabric: data.fabric || o.fabric, fit: data.fit || o.fit, tags: data.tags.join(', ') })); toast.success('Description generated'); }
    catch (e) { toast.error(errMsg(e)); } finally { setAi(false); }
  };
  const setColor = (i, k, v) => setF({ ...f, colors: f.colors.map((c, j) => (j === i ? { ...c, [k]: v } : c)) });
  const toggleSize = (s) => setF({ ...f, sizes: f.sizes.includes(s) ? f.sizes.filter((x) => x !== s) : [...f.sizes, s] });

  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    const data = { ...f, tags: f.tags.split(',').map((t) => t.trim()).filter(Boolean), images: f.colors.map((c) => c.image) };
    const r = await dispatch(saveProduct({ id: slug ? current._id : null, data }));
    setBusy(false);
    r.error ? toast.error(r.payload) : (toast.success('Saved'), nav('/admin/products'));
  };

  if (slug && current?.slug !== slug) return <Page title="Edit product"><div className="shimmer h-64 rounded" /></Page>;
  return (
    <Page title={slug ? 'Edit product' : 'New product'} narrow>
      <form onSubmit={submit} className="card space-y-5 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <L t="Name"><input className="input" value={f.name} onChange={set('name')} required /></L>
          <L t="Category"><select className="input" value={f.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></L>
          <L t="Price (₹)"><input className="input" type="number" min="0" value={f.price} onChange={set('price')} required /></L>
          <L t="MRP (₹, optional)"><input className="input" type="number" min="0" value={f.mrp} onChange={set('mrp')} /></L>
          <L t="Stock"><input className="input" type="number" min="0" value={f.stock} onChange={set('stock')} /></L>
          <L t="Fit"><select className="input" value={f.fit} onChange={set('fit')}>{['Regular', 'Oversized', 'Slim', 'Relaxed', 'Boxy'].map((c) => <option key={c}>{c}</option>)}</select></L>
        </div>
        <L t="Fabric"><input className="input" value={f.fabric} onChange={set('fabric')} placeholder="e.g. 240 GSM cotton" /></L>
        <div>
          <div className="mb-1 flex items-center justify-between"><label className="text-sm font-medium">Description</label><button type="button" onClick={gen} disabled={ai} className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent">{ai ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}Generate with AI</button></div>
          <textarea className="input min-h-28" value={f.description} onChange={set('description')} />
        </div>
        <L t="Tags (comma separated)"><input className="input" value={f.tags} onChange={set('tags')} placeholder="casual, street, summer" /></L>
        <L t="Sizes"><div className="flex flex-wrap gap-2">{SIZES.map((s) => <button type="button" key={s} onClick={() => toggleSize(s)} className={`h-10 min-w-10 rounded-sm border px-3 text-sm font-semibold ${f.sizes.includes(s) ? 'border-brand bg-brand text-on-brand' : 'border-line'}`}>{s}</button>)}</div></L>
        <div>
          <label className="mb-1 block text-sm font-medium">Colours (image URL optional, a placeholder is generated if empty)</label>
          <div className="space-y-2">{f.colors.map((c, i) => (
            <div key={i} className="flex flex-wrap gap-2"><input className="input w-36" placeholder="Name" value={c.name} onChange={(e) => setColor(i, 'name', e.target.value)} /><input type="color" aria-label="Colour" className="h-10 w-12 cursor-pointer rounded-sm border border-line bg-surface p-1" value={c.hex} onChange={(e) => setColor(i, 'hex', e.target.value)} /><input className="input min-w-0 flex-1 basis-48" placeholder="Image URL" value={c.image} onChange={(e) => setColor(i, 'image', e.target.value)} />{f.colors.length > 1 && <button type="button" onClick={() => setF({ ...f, colors: f.colors.filter((_, j) => j !== i) })} className="text-ink/40 hover:text-red-600" aria-label="Remove colour"><Trash2 size={18} /></button>}</div>
          ))}</div>
          <button type="button" onClick={() => setF({ ...f, colors: [...f.colors, { name: '', hex: '#888888', image: '' }] })} className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-accent"><Plus size={15} />Add colour</button>
        </div>
        <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={f.featured} onChange={set('featured')} />Show in Featured</label>
        <button className="btn-primary w-full py-3" disabled={busy}>{busy && <Loader2 size={16} className="animate-spin" />}Save product</button>
      </form>
    </Page>
  );
}
