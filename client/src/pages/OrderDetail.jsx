import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Check, CreditCard, PartyPopper } from 'lucide-react';
import toast from 'react-hot-toast';
import Confetti from '../components/Confetti';
import { Chip, Empty, Page } from '../components/ui';
import { fetchOrder, verifyPayment } from '../features/orders/ordersSlice';
import { imgUrl, loadRzp, money } from '../lib/format';
import { statusTone } from './Orders';

const STEPS = ['placed', 'packed', 'shipped', 'delivered'];

export default function OrderDetail() {
  const { id } = useParams(); const [sp] = useSearchParams(); const dispatch = useDispatch();
  const { current: o, currentLoading, currentError, config } = useSelector((s) => s.orders); const user = useSelector((s) => s.auth.user);
  useEffect(() => { dispatch(fetchOrder(id)); }, [id, dispatch]);

  if (currentError) return <Empty icon={Check} title="Order not found" sub={currentError}><Link to="/orders" className="btn-primary">My orders</Link></Empty>;
  if (currentLoading || o?._id !== id) return <Page title="Order"><div className="shimmer h-64 rounded" /></Page>;

  const step = STEPS.indexOf(o.status); const placed = sp.get('placed') === '1';
  const payNow = async () => {
    if (!(await loadRzp())) return toast.error('Could not load payment window');
    new window.Razorpay({ key: config.razorpayKey, amount: Math.round(o.total * 100), currency: 'INR', order_id: o.razorpay.orderId, name: 'Velora', prefill: { name: o.address.name, contact: o.address.phone, email: user?.email }, theme: { color: '#111111' },
      handler: async (resp) => { const v = await dispatch(verifyPayment({ id: o._id, ...resp })); v.error ? toast.error(v.payload) : toast.success('Payment successful'); dispatch(fetchOrder(id)); } }).open();
  };

  return (
    <Page title={`Order #${o._id.slice(-6).toUpperCase()}`} sub={new Date(o.createdAt).toLocaleString('en-IN')} action={<Link to="/orders" className="btn-ghost">All orders</Link>}>
      {placed && <><Confetti /><div className="flex items-center gap-3 rounded bg-emerald-500/10 p-4 text-emerald-700 dark:text-emerald-400"><PartyPopper /><p className="font-semibold">Thank you! Your order has been placed.</p></div></>}
      <div className="card p-6">
        {o.status === 'cancelled' ? <Chip t="bad">Cancelled</Chip> : (
          <div className="flex items-center">{STEPS.map((s, i) => (
            <div key={s} className="flex flex-1 items-center last:flex-none"><div className="flex flex-col items-center gap-1.5"><span className={`grid h-8 w-8 place-items-center rounded-full text-sm font-bold ${i <= step ? 'bg-emerald-500 text-white' : 'bg-line text-ink/50'}`}>{i < step ? <Check size={16} /> : i + 1}</span><span className="text-xs font-medium capitalize">{s}</span></div>{i < STEPS.length - 1 && <div className={`mx-2 mb-5 h-0.5 flex-1 ${i < step ? 'bg-emerald-500' : 'bg-line'}`} />}</div>
          ))}</div>
        )}
      </div>
      <div className="grid gap-6 md:grid-cols-[1fr_320px]">
        <div className="card divide-y divide-line">{o.items.map((i, k) => (
          <div key={k} className="flex gap-4 p-4"><Link to={`/product/${i.slug}`}><img src={imgUrl(i.image)} alt={i.name} className="h-24 w-20 rounded-sm object-cover" /></Link><div className="min-w-0 flex-1"><p className="truncate font-semibold">{i.name}</p><p className="text-sm text-ink/60">{i.color} · {i.size} · Qty {i.qty}</p></div><p className="font-semibold">{money(i.price * i.qty)}</p></div>
        ))}</div>
        <div className="space-y-4">
          <div className="card space-y-2 p-5 text-sm"><h3 className="text-lg font-bold">Payment</h3>
            <div className="flex justify-between"><span className="text-ink/60">Items</span><span>{money(o.itemsTotal)}</span></div><div className="flex justify-between"><span className="text-ink/60">Shipping</span><span>{o.shipping ? money(o.shipping) : 'Free'}</span></div><div className="flex justify-between border-t border-line pt-2 text-base font-bold"><span>Total</span><span>{money(o.total)}</span></div>
            <div className="flex items-center justify-between pt-1"><span className="text-ink/60">{o.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online payment'}</span><Chip t={o.paymentStatus === 'paid' ? 'good' : o.paymentStatus === 'failed' ? 'bad' : 'warn'}>{o.paymentStatus}</Chip></div>
            {o.paymentMethod === 'razorpay' && o.paymentStatus !== 'paid' && o.status !== 'cancelled' && config.razorpayKey && <button onClick={payNow} className="btn-primary mt-2 w-full"><CreditCard size={16} />Pay now</button>}
          </div>
          <div className="card space-y-1 p-5 text-sm"><h3 className="mb-1 text-lg font-bold">Delivery address</h3><p className="font-semibold">{o.address.name}</p><p className="text-ink/70">{o.address.line1}</p><p className="text-ink/70">{o.address.city}, {o.address.state} - {o.address.pincode}</p><p className="text-ink/70">Phone: {o.address.phone}</p><div className="pt-2"><Chip t={statusTone[o.status]}>{o.status}</Chip></div></div>
        </div>
      </div>
    </Page>
  );
}
