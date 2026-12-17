import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { Empty, Page } from '../components/ui';

export default function Wishlist() {
  const items = useSelector((s) => s.wishlist.items);
  if (!items.length) return <Empty icon={Heart} title="Your wishlist is empty" sub="Tap the heart on any product to save it."><Link to="/shop" className="btn-primary">Browse products</Link></Empty>;
  return <Page title="Wishlist" sub={`${items.length} saved item${items.length > 1 ? 's' : ''}`}><div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">{items.map((p) => <ProductCard key={p._id} p={p} />)}</div></Page>;
}
