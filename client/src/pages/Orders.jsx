import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import { Chip, Empty, Page } from '../components/ui';
import { fetchMyOrders } from '../features/orders/ordersSlice';
import { imgUrl, money } from '../lib/format';

export const statusTone = { placed: 'accent', packed: 'warn', shipped: 'warn', delivered: 'good', cancelled: 'bad' };

export default function Orders() {
  const dispatch = useDispatch(); const { mine, mineLoading } = useSelector((s) => s.orders);
  useEffect(() => { dispatch(fetchMyOrders()); }, [dispatch]);
  if (mineLoading && !mine.length) return <Page title="My orders"><div className="shimmer h-40 rounded" /></Page>;
  if (!mine.length) return <Empty icon={Package} title="No orders yet" sub="Your orders will appear here."><Link to="/shop" className="btn-primary">Start shopping</Link></Empty>;
  return (
    <Page title="My orders">
      <div className="space-y-4">
        {mine.map((o) => (
          <Link key={o._id} to={`/orders/${o._id}`} className="card block p-5 transition hover:border-accent">
            <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="font-semibold">Order #{o._id.slice(-6).toUpperCase()}</p><p className="text-sm text-ink/60">{new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p></div><div className="flex items-center gap-2"><Chip t={statusTone[o.status]}>{o.status}</Chip><span className="font-bold">{money(o.total)}</span></div></div>
            <div className="mt-4 flex gap-2 overflow-hidden">{o.items.slice(0, 6).map((i, k) => <img key={k} src={imgUrl(i.image)} alt={i.name} className="h-20 w-16 rounded-sm object-cover" />)}</div>
          </Link>
        ))}
      </div>
    </Page>
  );
}
