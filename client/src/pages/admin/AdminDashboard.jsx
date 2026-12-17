import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { IndianRupee, Package, Shirt, Users } from 'lucide-react';
import { Chip, Page } from '../../components/ui';
import { fetchStats } from '../../features/orders/ordersSlice';
import { money } from '../../lib/format';
import { statusTone } from '../Orders';

export default function AdminDashboard() {
  const dispatch = useDispatch(); const s = useSelector((st) => st.orders.stats);
  useEffect(() => { dispatch(fetchStats()); }, [dispatch]);
  if (!s) return <Page title="Dashboard"><div className="shimmer h-64 rounded" /></Page>;
  const max = Math.max(...s.last7.map((d) => d.total), 1);
  const cards = [[IndianRupee, 'Revenue', money(s.revenue), 'from-emerald-500 to-teal-500'], [Package, 'Orders', s.orders, 'from-violet-500 to-fuchsia-500'], [Shirt, 'Products', s.products, 'from-amber-500 to-orange-500'], [Users, 'Customers', s.users, 'from-sky-500 to-blue-500']];
  return (
    <Page title="Dashboard" sub="Store performance at a glance">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{cards.map(([I, l, v, g]) => <div key={l} className="card p-5"><div className={`grid h-10 w-10 place-items-center rounded bg-ink/5 text-accent`}><I size={19} /></div><p className="mt-4 font-display text-3xl font-bold">{v}</p><p className="text-sm text-ink/60">{l}</p></div>)}</div>
      <div className="card p-6"><h2 className="text-lg font-bold">Revenue, last 7 days</h2>
        <div className="mt-4 flex h-44 items-end gap-3">{s.last7.map((d) => <div key={d.date} className="flex flex-1 flex-col items-center justify-end gap-1"><span className="text-[11px] text-ink/60">{d.total ? money(d.total) : ''}</span><div className="ai-grad w-full rounded-t-sm transition-all duration-700" style={{ height: `${Math.max((d.total / max) * 100, 3)}%` }} /><span className="text-xs text-ink/50">{d.date.slice(8)}</span></div>)}</div></div>
      <div><div className="mb-3 flex items-center justify-between"><h2 className="text-xl font-bold">Recent orders</h2><Link to="/admin/orders" className="text-sm font-semibold text-accent">View all</Link></div>
        <div className="card divide-y divide-line">{s.recent.length === 0 && <p className="p-6 text-sm text-ink/50">No orders yet.</p>}{s.recent.map((o) => <Link key={o._id} to={`/orders/${o._id}`} className="flex flex-wrap items-center justify-between gap-2 p-4 hover:bg-mist"><span className="font-semibold">#{o._id.slice(-6).toUpperCase()} · {o.user?.name}</span><span className="flex items-center gap-3"><Chip t={statusTone[o.status]}>{o.status}</Chip><b>{money(o.total)}</b></span></Link>)}</div></div>
    </Page>
  );
}
