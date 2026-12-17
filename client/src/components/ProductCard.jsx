import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import { toggleWish } from '../features/wishlist/wishlistSlice';
import { imgUrl, off } from '../lib/format';
import { Price, Rating } from './ui';

export function ProductSkeleton() {
  return <div><div className="shimmer aspect-[3/4] rounded" /><div className="shimmer mt-3 h-4 w-3/4 rounded" /><div className="shimmer mt-2 h-4 w-1/3 rounded" /></div>;
}

export default function ProductCard({ p }) {
  const dispatch = useDispatch(); const [ci, setCi] = useState(0);
  const wished = useSelector((s) => s.wishlist.items.some((x) => x._id === p._id));
  const d = off(p.price, p.mrp);
  return (
    <motion.div className="group relative" initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.55, ease: [0.2, 0.7, 0.2, 1] }}>
      <Link to={`/product/${p.slug}`} className="block overflow-hidden rounded bg-mist">
        <img src={imgUrl(p.images[ci] || p.images[0])} alt={p.name} loading="lazy" className="aspect-[3/4] w-full object-cover transition duration-500 group-hover:scale-105" />
      </Link>
      {d > 0 && <span className="absolute left-2 top-2 rounded-sm bg-red-500 px-2 py-0.5 text-xs font-bold text-white">{d}% OFF</span>}
      {p.stock < 1 && <span className="absolute left-2 top-2 rounded-sm bg-ink px-2 py-0.5 text-xs font-bold text-mist">Sold out</span>}
      <motion.button whileTap={{ scale: 0.8 }} whileHover={{ scale: 1.12 }} onClick={() => dispatch(toggleWish(p))} aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'} className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full bg-surface/90 shadow transition hover:scale-110">
        <Heart size={17} className={wished ? 'fill-red-500 text-red-500' : 'text-ink/70'} />
      </motion.button>
      <div className="mt-3 space-y-1">
        <div className="flex gap-1.5">{p.colors.map((c, i) => <button key={c.name} title={c.name} onMouseEnter={() => setCi(i)} onClick={() => setCi(i)} aria-label={c.name} className={`h-4 w-4 rounded-full border transition ${ci === i ? 'scale-110 border-ink' : 'border-line'}`} style={{ background: c.hex }} />)}</div>
        <Link to={`/product/${p.slug}`} className="block truncate font-semibold hover:underline">{p.name}</Link>
        <div className="flex items-center justify-between gap-2"><Price price={p.price} mrp={p.mrp} /><Rating value={p.rating} /></div>
      </div>
    </motion.div>
  );
}
