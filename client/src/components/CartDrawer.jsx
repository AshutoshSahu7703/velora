import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag, Trash2, X } from 'lucide-react';
import { removeItem, selectSubtotal, setQty } from '../features/cart/cartSlice';
import { setCart } from '../features/ui/uiSlice';
import { FREE_SHIP, imgUrl, money } from '../lib/format';
import { Empty, Qty } from './ui';

export default function CartDrawer() {
  const dispatch = useDispatch(); const nav = useNavigate();
  const open = useSelector((s) => s.ui.cartOpen); const items = useSelector((s) => s.cart.items); const sub = useSelector(selectSubtotal);
  const close = () => dispatch(setCart(false));
  const left = Math.max(0, FREE_SHIP - sub);
  return (
    <AnimatePresence>
      {open && <motion.div key="bd" className="fixed inset-0 z-50 bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} />}
      {open && (
        <motion.aside key="drawer" className="fixed right-0 top-0 z-50 flex h-dvh w-full max-w-md flex-col bg-surface shadow-2xl" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 32, stiffness: 320 }}>
          <div className="flex items-center justify-between border-b border-line p-4"><h2 className="text-xl">Your bag ({items.length})</h2><button onClick={close} aria-label="Close bag"><X /></button></div>
          {items.length === 0 ? <Empty icon={ShoppingBag} title="Your bag is empty" sub="Add something you love."><Link to="/shop" onClick={close} className="btn-primary">Start shopping</Link></Empty> : (
            <>
              <div className="border-b border-line p-4 text-sm">
                {left > 0 ? <p>Add <b>{money(left)}</b> more for free shipping</p> : <p className="font-semibold text-emerald-600 dark:text-emerald-400">You unlocked free shipping</p>}
                <div className="mt-2 h-1 overflow-hidden bg-line"><motion.div className="h-full bg-gold" animate={{ width: `${Math.min(100, (sub / FREE_SHIP) * 100)}%` }} transition={{ duration: 0.6 }} /></div>
              </div>
              <div className="flex-1 space-y-4 overflow-y-auto p-4">
                <AnimatePresence initial={false}>
                  {items.map((i) => (
                    <motion.div key={i.key} layout initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 60, height: 0 }} className="flex gap-3">
                      <img src={imgUrl(i.image)} alt={i.name} className="h-24 w-20 rounded-sm object-cover" />
                      <div className="min-w-0 flex-1">
                        <Link to={`/product/${i.slug}`} onClick={close} className="block truncate font-semibold">{i.name}</Link>
                        <p className="text-xs text-ink/60">{i.color} · {i.size}</p>
                        <p className="mt-1 font-semibold">{money(i.price)}</p>
                        <div className="mt-2 flex items-center gap-3"><Qty value={i.qty} max={Math.min(10, i.stock || 10)} onChange={(q) => dispatch(setQty({ key: i.key, qty: q }))} /><button onClick={() => dispatch(removeItem(i.key))} className="text-ink/40 hover:text-red-600" aria-label="Remove"><Trash2 size={16} /></button></div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
              <div className="space-y-3 border-t border-line p-4">
                <div className="flex justify-between text-lg font-bold"><span>Subtotal</span><span>{money(sub)}</span></div>
                <button className="btn-primary w-full py-3" onClick={() => { close(); nav('/checkout'); }}>Checkout</button>
                <Link to="/cart" onClick={close} className="btn-ghost w-full">View bag</Link>
              </div>
            </>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
