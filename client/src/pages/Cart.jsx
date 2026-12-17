import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2 } from 'lucide-react';
import { Empty, Page, Qty } from '../components/ui';
import { removeItem, selectSubtotal, setQty } from '../features/cart/cartSlice';
import { FREE_SHIP, SHIP_FEE, imgUrl, money } from '../lib/format';

export function Summary({ sub }) {
  const ship = sub >= FREE_SHIP || sub === 0 ? 0 : SHIP_FEE;
  return (
    <div className="space-y-2 text-sm">
      <div className="flex justify-between"><span className="text-ink/60">Subtotal</span><span>{money(sub)}</span></div>
      <div className="flex justify-between"><span className="text-ink/60">Shipping</span><span>{ship ? money(ship) : 'Free'}</span></div>
      <div className="flex justify-between border-t border-line pt-3 text-lg font-bold"><span>Total</span><span>{money(sub + ship)}</span></div>
    </div>
  );
}

export default function Cart() {
  const dispatch = useDispatch(); const nav = useNavigate(); const items = useSelector((s) => s.cart.items); const sub = useSelector(selectSubtotal);
  if (!items.length) return <Empty icon={ShoppingBag} title="Your bag is empty" sub="Looks like you have not added anything yet."><Link to="/shop" className="btn-primary">Start shopping</Link></Empty>;
  return (
    <Page title="Your bag">
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="card divide-y divide-line">
          {items.map((i) => (
            <div key={i.key} className="flex gap-4 p-4">
              <Link to={`/product/${i.slug}`}><img src={imgUrl(i.image)} alt={i.name} className="h-32 w-24 rounded-sm object-cover" /></Link>
              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div><Link to={`/product/${i.slug}`} className="block truncate font-semibold">{i.name}</Link><p className="text-sm text-ink/60">{i.color} · Size {i.size}</p><p className="mt-1 font-semibold">{money(i.price)}</p></div>
                <div className="flex items-center justify-between"><Qty value={i.qty} max={Math.min(10, i.stock || 10)} onChange={(q) => dispatch(setQty({ key: i.key, qty: q }))} /><button onClick={() => dispatch(removeItem(i.key))} className="text-ink/40 hover:text-red-600" aria-label="Remove"><Trash2 size={18} /></button></div>
              </div>
            </div>
          ))}
        </div>
        <div className="card h-fit space-y-4 p-5 lg:sticky lg:top-24"><h2 className="text-xl font-bold">Order summary</h2><Summary sub={sub} /><button className="btn-primary w-full py-3" onClick={() => nav('/checkout')}>Proceed to checkout</button></div>
      </div>
    </Page>
  );
}
