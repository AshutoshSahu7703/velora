import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Heart, Loader2, Sparkles, Truck } from 'lucide-react';
import toast from 'react-hot-toast';
import ProductCard from '../components/ProductCard';
import { Chip, Empty, Price, Qty, Rating } from '../components/ui';
import { addItem } from '../features/cart/cartSlice';
import { fetchProduct, fetchSimilar } from '../features/products/productsSlice';
import { setCart, askAssistant } from '../features/ui/uiSlice';
import { toggleWish } from '../features/wishlist/wishlistSlice';
import { imgUrl } from '../lib/format';

export default function ProductDetail() {
  const { slug } = useParams(); const dispatch = useDispatch(); const nav = useNavigate();
  const { current: p, currentLoading, currentError, similar } = useSelector((s) => s.products);
  const wished = useSelector((s) => s.wishlist.items.some((x) => x._id === p?._id));
  const [ci, setCi] = useState(0); const [size, setSize] = useState(''); const [qty, setQty] = useState(1);

  useEffect(() => { setCi(0); setSize(''); setQty(1); dispatch(fetchProduct(slug)).then((r) => r.payload?._id && dispatch(fetchSimilar(r.payload._id))); }, [slug, dispatch]);

  if (currentError) return <Empty icon={Heart} title="Product not found" sub={currentError}><Link to="/shop" className="btn-primary">Back to shop</Link></Empty>;
  if (currentLoading || p?.slug !== slug) return <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-2"><div className="shimmer aspect-[3/4] rounded" /><div className="space-y-4"><div className="shimmer h-10 w-3/4 rounded" /><div className="shimmer h-6 w-1/3 rounded" /><div className="shimmer h-32 rounded" /></div></div>;

  const color = p.colors[ci]; const out = p.stock < 1;
  const add = (go) => {
    if (!size) return toast.error('Please select a size');
    dispatch(addItem({ productId: p._id, slug: p.slug, name: p.name, price: p.price, image: p.images[ci] || p.images[0], size, color: color.name, qty, stock: p.stock }));
    if (go) nav('/checkout'); else { dispatch(setCart(true)); toast.success('Added to bag'); }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-8">
      <p className="mb-4 text-sm text-ink/60"><Link to="/" className="hover:text-ink">Home</Link> / <Link to={`/shop?category=${p.category}`} className="hover:text-ink">{p.category}</Link> / {p.name}</p>
      <div className="grid gap-8 md:grid-cols-2 lg:gap-14">
        <div>
          <div className="overflow-hidden rounded bg-mist"><img key={ci} src={imgUrl(p.images[ci] || p.images[0])} alt={`${p.name} in ${color.name}`} className="fade-up aspect-[3/4] w-full object-cover" /></div>
          {p.colors.length > 1 && <div className="mt-3 grid grid-cols-4 gap-3">{p.images.map((im, i) => <button key={i} onClick={() => setCi(i)} aria-label={p.colors[i]?.name} className={`overflow-hidden rounded-sm border-2 ${ci === i ? 'border-accent' : 'border-transparent'}`}><img src={imgUrl(im)} alt="" className="aspect-[3/4] w-full object-cover" /></button>)}</div>}
        </div>
        <div className="space-y-6">
          <div><Chip>{p.category}</Chip><h1 className="mt-3 text-3xl font-extrabold md:text-4xl">{p.name}</h1><div className="mt-2"><Rating value={p.rating} count={p.numReviews} /></div></div>
          <Price price={p.price} mrp={p.mrp} big />
          <div><p className="mb-2 text-sm font-semibold">Colour: <span className="font-normal text-ink/70">{color.name}</span></p><div className="flex gap-2.5">{p.colors.map((c, i) => <button key={c.name} onClick={() => setCi(i)} aria-label={c.name} title={c.name} className={`h-9 w-9 rounded-full border-2 transition ${ci === i ? 'scale-110 border-accent' : 'border-line'}`} style={{ background: c.hex }} />)}</div></div>
          <div><p className="mb-2 text-sm font-semibold">Size</p><div className="flex flex-wrap gap-2">{p.sizes.map((s) => <button key={s} onClick={() => setSize(s)} className={`h-11 min-w-11 rounded-sm border px-3 text-sm font-semibold transition ${size === s ? 'border-brand bg-brand text-on-brand' : 'border-line hover:border-ink/40'}`}>{s}</button>)}</div></div>
          {p.stock > 0 && p.stock <= 8 && <p className="text-sm font-semibold text-amber-600 dark:text-amber-400">Only {p.stock} left in stock</p>}
          <div className="flex flex-wrap items-center gap-3">
            <Qty value={qty} onChange={setQty} max={Math.min(10, p.stock || 1)} />
            <button className="btn-primary flex-1 py-3" disabled={out} onClick={() => add(false)}>{out ? 'Sold out' : 'Add to bag'}</button>
            <button className="btn-ghost h-12 w-12 p-0!" onClick={() => dispatch(toggleWish(p))} aria-label="Wishlist"><Heart size={19} className={wished ? 'fill-red-500 text-red-500' : ''} /></button>
          </div>
          <button className="btn-ghost w-full py-3" disabled={out} onClick={() => add(true)}>Buy now</button>
          <button onClick={() => dispatch(askAssistant(`How should I style the ${p.name} in ${color.name}? Suggest 2 matching pieces from the store.`))} className="btn-ai w-full py-3"><Sparkles size={16} />Ask the AI stylist how to wear this</button>
          <div className="card divide-y divide-line">
            <details open className="p-4"><summary className="cursor-pointer font-semibold">Description</summary><p className="mt-2 text-sm leading-relaxed text-ink/70">{p.description}</p></details>
            <details className="p-4"><summary className="cursor-pointer font-semibold">Fabric and fit</summary><p className="mt-2 text-sm text-ink/70">{p.fabric} · {p.fit} fit</p></details>
            <details className="p-4"><summary className="flex cursor-pointer items-center gap-2 font-semibold"><Truck size={16} />Delivery and returns</summary><p className="mt-2 text-sm text-ink/70">Delivery in 3-6 days. Free shipping above ₹1,999. 7-day easy returns.</p></details>
          </div>
        </div>
      </div>
      {similar.length > 0 && <section className="mt-16"><h2 className="mb-6 text-2xl font-bold">You may also like</h2><div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">{similar.map((s) => <ProductCard key={s._id} p={s} />)}</div></section>}
    </div>
  );
}
