import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Chip, Page } from '../../components/ui';
import { deleteProduct, fetchProducts } from '../../features/products/productsSlice';
import { imgUrl, money } from '../../lib/format';

export default function AdminProducts() {
  const dispatch = useDispatch(); const { items, loading, pages, page, total } = useSelector((s) => s.products); const [q, setQ] = useState(''); const [pg, setPg] = useState(1);
  useEffect(() => { const t = setTimeout(() => dispatch(fetchProducts({ q, page: pg, limit: 12, sort: 'newest' })), 250); return () => clearTimeout(t); }, [q, pg, dispatch]);
  const del = async (p) => { if (!confirm(`Delete ${p.name}?`)) return; const r = await dispatch(deleteProduct(p._id)); r.error ? toast.error(r.payload) : toast.success('Deleted'); };
  return (
    <Page title="Products" sub={`${total} in catalogue`} action={<Link to="/admin/products/new" className="btn-primary"><Plus size={16} />Add product</Link>}>
      <input className="input max-w-sm" placeholder="Search products…" value={q} onChange={(e) => { setQ(e.target.value); setPg(1); }} />
      <div className="card divide-y divide-line">
        {loading && !items.length && <div className="shimmer m-4 h-24 rounded-sm" />}
        {items.map((p) => (
          <div key={p._id} className="flex flex-wrap items-center gap-4 p-4">
            <img src={imgUrl(p.images[0])} alt="" className="h-16 w-12 rounded object-cover" />
            <div className="min-w-0 flex-1 basis-40"><p className="truncate font-semibold">{p.name}</p><p className="text-xs text-ink/50">{p.category} · {p.colors.length} colours</p></div>
            <b>{money(p.price)}</b><Chip t={p.stock < 1 ? 'bad' : p.stock < 8 ? 'warn' : 'good'}>{p.stock} in stock</Chip>
            <Link to={`/admin/products/${p.slug}/edit`} className="text-ink/60 hover:text-accent" aria-label="Edit"><Pencil size={18} /></Link>
            <button onClick={() => del(p)} className="text-ink/40 hover:text-red-600" aria-label="Delete"><Trash2 size={18} /></button>
          </div>
        ))}
      </div>
      {pages > 1 && <div className="flex justify-center gap-2">{Array.from({ length: pages }, (_, i) => i + 1).map((n) => <button key={n} onClick={() => setPg(n)} className={`h-9 w-9 rounded-sm border text-sm font-semibold ${n === page ? 'border-brand bg-brand text-on-brand' : 'border-line'}`}>{n}</button>)}</div>}
    </Page>
  );
}
