import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Chip, Page } from '../../components/ui';
import { fetchAdminOrders, setOrderStatus } from '../../features/orders/ordersSlice';
import { money } from '../../lib/format';

export default function AdminOrders() {
  const dispatch = useDispatch(); const { adminList, adminLoading } = useSelector((s) => s.orders);
  useEffect(() => { dispatch(fetchAdminOrders()); }, [dispatch]);
  const change = async (id, status) => { const r = await dispatch(setOrderStatus({ id, status })); r.error ? toast.error(r.payload) : toast.success(`Marked ${status}`); };
  return (
    <Page title="Orders" sub={`${adminList.length} recent orders`}>
      <div className="card divide-y divide-line">
        {adminLoading && !adminList.length && <div className="shimmer m-4 h-24 rounded-sm" />}
        {!adminLoading && !adminList.length && <p className="p-6 text-sm text-ink/50">No orders yet.</p>}
        {adminList.map((o) => (
          <div key={o._id} className="flex flex-wrap items-center gap-3 p-4">
            <div className="min-w-0 flex-1 basis-48"><Link to={`/orders/${o._id}`} className="font-semibold hover:underline">#{o._id.slice(-6).toUpperCase()}</Link><p className="truncate text-xs text-ink/50">{o.user?.name} · {new Date(o.createdAt).toLocaleDateString('en-IN')} · {o.items.length} item(s)</p></div>
            <b>{money(o.total)}</b><Chip t={o.paymentStatus === 'paid' ? 'good' : 'warn'}>{o.paymentMethod === 'cod' ? 'COD' : o.paymentStatus}</Chip>
            <select className="input w-auto" value={o.status} onChange={(e) => change(o._id, e.target.value)} aria-label="Order status">{['placed', 'packed', 'shipped', 'delivered', 'cancelled'].map((s) => <option key={s}>{s}</option>)}</select>
          </div>
        ))}
      </div>
    </Page>
  );
}
