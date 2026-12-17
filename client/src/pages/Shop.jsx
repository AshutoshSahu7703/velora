import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { SearchX, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import ProductCard, { ProductSkeleton } from '../components/ProductCard';
import { Empty } from '../components/ui';
import { fetchProducts } from '../features/products/productsSlice';
import { CATEGORIES, COLOR_HEX, SIZES } from '../lib/format';

const PRICES = [['Under ₹1,000', '', '999'], ['₹1,000 - ₹2,000', '1000', '2000'], ['₹2,000 - ₹3,500', '2000', '3500'], ['Above ₹3,500', '3500', '']];
const pill = (on) => `rounded-sm border px-3 py-1.5 text-sm font-medium transition ${on ? 'border-brand bg-brand text-on-brand' : 'border-line hover:border-ink/40'}`;
const Block = ({ title, children }) => <div><h4 className="mb-2.5 text-sm font-bold">{title}</h4><div className="flex flex-wrap gap-2">{children}</div></div>;

function Filters({ sp, setMany, clear }) {
  const g = (k) => sp.get(k) || '';
  return (
    <div className="space-y-6">
      <Block title="Category">{['', ...CATEGORIES].map((c) => <button key={c} className={pill(g('category') === c)} onClick={() => setMany({ category: c })}>{c || 'All'}</button>)}</Block>
      <Block title="Price">{PRICES.map(([l, min, max]) => <button key={l} className={pill(g('minPrice') === min && g('maxPrice') === max)} onClick={() => setMany(g('minPrice') === min && g('maxPrice') === max ? { minPrice: '', maxPrice: '' } : { minPrice: min, maxPrice: max })}>{l}</button>)}</Block>
      <Block title="Size">{SIZES.map((s) => <button key={s} className={pill(g('size') === s)} onClick={() => setMany({ size: g('size') === s ? '' : s })}>{s}</button>)}</Block>
      <Block title="Colour">{Object.entries(COLOR_HEX).map(([n, h]) => <button key={n} title={n} aria-label={n} onClick={() => setMany({ color: g('color') === n ? '' : n })} className={`h-8 w-8 rounded-full border-2 transition ${g('color') === n ? 'scale-110 border-accent' : 'border-line'}`} style={{ background: h }} />)}</Block>
      <button onClick={clear} className="text-sm font-semibold text-accent">Clear all filters</button>
    </div>
  );
}

export default function Shop() {
  const dispatch = useDispatch(); const [sp, setSp] = useSearchParams(); const [sheet, setSheet] = useState(false);
  const { items, total, page, pages, loading, error } = useSelector((s) => s.products);
  useEffect(() => { dispatch(fetchProducts({ ...Object.fromEntries(sp), limit: 12 })); }, [sp, dispatch]);

  const setMany = (obj) => { const n = new URLSearchParams(sp); Object.entries(obj).forEach(([k, v]) => (v ? n.set(k, v) : n.delete(k))); n.delete('page'); setSp(n, { replace: true }); };
  const goPage = (n) => { const x = new URLSearchParams(sp); x.set('page', n); setSp(x, { replace: true }); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const clear = () => setSp(sp.get('q') ? { q: sp.get('q') } : {}, { replace: true });
  const q = sp.get('q'); const title = q ? `Results for “${q}”` : sp.get('category') || (sp.get('sort') === 'newest' ? 'New arrivals' : 'All products');

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-3xl font-bold md:text-4xl">{title}</h1><p className="text-sm text-ink/60">{loading ? 'Loading…' : `${total} product${total === 1 ? '' : 's'}`}</p></div>
        <div className="flex items-center gap-2">
          {q && <label className="flex cursor-pointer items-center gap-1.5 text-sm font-medium"><input type="checkbox" checked={sp.get('smart') === '1'} onChange={(e) => setMany({ smart: e.target.checked ? '1' : '' })} /><Sparkles size={14} className="text-accent" />Smart search</label>}
          <button className="btn-ghost lg:hidden" onClick={() => setSheet(true)}><SlidersHorizontal size={16} />Filters</button>
          <select className="input w-auto" value={sp.get('sort') || ''} onChange={(e) => setMany({ sort: e.target.value })} aria-label="Sort">
            <option value="">Featured</option><option value="newest">Newest</option><option value="popular">Top rated</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option>
          </select>
        </div>
      </div>
      <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
        <aside className="hidden lg:block"><div className="card sticky top-24 p-5"><Filters sp={sp} setMany={setMany} clear={clear} /></div></aside>
        <div>
          {error ? <Empty icon={SearchX} title="Could not load products" sub={error} /> : loading ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <ProductSkeleton key={i} />)}</div>
          ) : items.length === 0 ? <Empty icon={SearchX} title="No products found" sub="Try removing a filter or ask the AI stylist."><button onClick={clear} className="btn-primary">Clear filters</button></Empty> : (
            <>
              <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3">{items.map((p) => <ProductCard key={p._id} p={p} />)}</div>
              {pages > 1 && <div className="mt-10 flex justify-center gap-2">{Array.from({ length: pages }, (_, i) => i + 1).map((n) => <button key={n} onClick={() => goPage(n)} className={`h-10 w-10 rounded-sm border text-sm font-semibold ${n === page ? 'border-brand bg-brand text-on-brand' : 'border-line'}`}>{n}</button>)}</div>}
            </>
          )}
        </div>
      </div>
      {sheet && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/50 lg:hidden" onClick={() => setSheet(false)}>
          <div className="fade-up max-h-[85dvh] w-full overflow-y-auto rounded-t-md bg-surface p-5" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between"><h3 className="text-xl font-bold">Filters</h3><button onClick={() => setSheet(false)} aria-label="Close"><X /></button></div>
            <Filters sp={sp} setMany={setMany} clear={clear} />
            <button className="btn-primary mt-6 w-full py-3" onClick={() => setSheet(false)}>Show {total} results</button>
          </div>
        </div>
      )}
    </div>
  );
}
