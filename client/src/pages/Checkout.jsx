import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { CreditCard, Loader2, ShoppingBag, Wallet } from 'lucide-react';
import toast from 'react-hot-toast';
import { Empty, Page } from '../components/ui';
import { Summary } from './Cart';
import { clearCart, selectSubtotal } from '../features/cart/cartSlice';
import { placeOrder, verifyPayment } from '../features/orders/ordersSlice';
import { imgUrl, loadRzp, money } from '../lib/format';

const saved = () => { try { return JSON.parse(localStorage.getItem('velora_address')) || {}; } catch { return {}; } };
const FIELDS = [['name', 'Full name'], ['phone', 'Phone number'], ['line1', 'Address (house, street, area)'], ['city', 'City'], ['state', 'State'], ['pincode', 'Pincode']];

export default function Checkout() {
  const dispatch = useDispatch(); const nav = useNavigate();
  const items = useSelector((s) => s.cart.items); const sub = useSelector(selectSubtotal);
  const { placing, config } = useSelector((s) => s.orders); const user = useSelector((s) => s.auth.user);
  const [a, setA] = useState({ name: user?.name || '', phone: '', line1: '', city: '', state: '', pincode: '', ...saved() });
  const [pay, setPay] = useState('cod');

  if (!items.length) return <Empty icon={ShoppingBag} title="Nothing to checkout" sub="Your bag is empty."><Link to="/shop" className="btn-primary">Shop now</Link></Empty>;

  const done = (id) => { dispatch(clearCart()); nav(`/orders/${id}?placed=1`); };
  const submit = async (e) => {
    e.preventDefault();
    if (!/^\d{10}$/.test(a.phone)) return toast.error('Enter a valid 10 digit phone number');
    if (!/^\d{6}$/.test(a.pincode)) return toast.error('Enter a valid 6 digit pincode');
    localStorage.setItem('velora_address', JSON.stringify(a));
    const r = await dispatch(placeOrder({ items: items.map((i) => ({ productId: i.productId, size: i.size, color: i.color, qty: i.qty })), address: a, paymentMethod: pay }));
    if (r.error) return toast.error(r.payload);
    const { order, razorpay } = r.payload;
    if (!razorpay) return done(order._id);
    if (!(await loadRzp())) { toast.error('Could not load payment window'); return done(order._id); }
    new window.Razorpay({
      key: razorpay.keyId, amount: razorpay.amount, currency: razorpay.currency, order_id: razorpay.orderId, name: 'Velora', description: 'Order payment',
      prefill: { name: a.name, contact: a.phone, email: user?.email }, theme: { color: '#111111' },
      handler: async (resp) => { const v = await dispatch(verifyPayment({ id: order._id, ...resp })); v.error ? toast.error(v.payload) : toast.success('Payment successful'); done(order._id); },
      modal: { ondismiss: () => { toast('Payment not completed. You can pay from your order page.'); done(order._id); } },
    }).open();
  };

  return (
    <Page title="Checkout">
      <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <div className="card space-y-4 p-6">
            <h2 className="text-xl font-bold">Delivery address</h2>
            <div className="grid gap-4 sm:grid-cols-2">{FIELDS.map(([k, l]) => <div key={k} className={k === 'line1' ? 'sm:col-span-2' : ''}><label className="mb-1 block text-sm font-medium">{l}</label><input className="input" value={a[k]} onChange={(e) => setA({ ...a, [k]: e.target.value })} required inputMode={k === 'phone' || k === 'pincode' ? 'numeric' : undefined} /></div>)}</div>
          </div>
          <div className="card space-y-3 p-6">
            <h2 className="text-xl font-bold">Payment</h2>
            {[['cod', 'Cash on Delivery', 'Pay when your order arrives', Wallet], ...(config.razorpayKey ? [['razorpay', 'Pay online', 'UPI, cards and netbanking via Razorpay', CreditCard]] : [])].map(([v, t, d, I]) => (
              <label key={v} className={`flex cursor-pointer items-center gap-3 rounded border p-4 transition ${pay === v ? 'border-accent bg-accent/5' : 'border-line'}`}><input type="radio" name="pay" checked={pay === v} onChange={() => setPay(v)} /><I size={20} className="text-accent" /><div><p className="font-semibold">{t}</p><p className="text-sm text-ink/60">{d}</p></div></label>
            ))}
          </div>
        </div>
        <div className="card h-fit space-y-4 p-5 lg:sticky lg:top-24">
          <h2 className="text-xl font-bold">Summary</h2>
          <div className="max-h-56 space-y-3 overflow-y-auto">{items.map((i) => <div key={i.key} className="flex gap-3 text-sm"><img src={imgUrl(i.image)} alt="" className="h-16 w-12 rounded object-cover" /><div className="min-w-0 flex-1"><p className="truncate font-semibold">{i.name}</p><p className="text-ink/60">{i.color} · {i.size} · Qty {i.qty}</p></div><span className="font-semibold">{money(i.price * i.qty)}</span></div>)}</div>
          <Summary sub={sub} />
          <button className="btn-primary w-full py-3" disabled={placing}>{placing && <Loader2 size={16} className="animate-spin" />}{pay === 'cod' ? 'Place order' : 'Pay now'}</button>
        </div>
      </form>
    </Page>
  );
}
