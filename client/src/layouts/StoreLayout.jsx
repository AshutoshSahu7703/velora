import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, LogOut, Menu, Package, Search, ShieldCheck, ShoppingBag, Sparkles, User, X } from 'lucide-react';
import Logo from '../components/Logo';
import ThemeToggle from '../components/ThemeToggle';
import CartDrawer from '../components/CartDrawer';
import AssistantWidget from '../components/AssistantWidget';
import { logout } from '../features/auth/authSlice';
import { selectCount } from '../features/cart/cartSlice';
import { fetchConfig } from '../features/orders/ordersSlice';
import { setCart, setMenu } from '../features/ui/uiSlice';

const NAV = [['New In', '/shop?sort=newest'], ['T-Shirts', '/shop?category=T-Shirts'], ['Shirts', '/shop?category=Shirts'], ['Hoodies', '/shop?category=Hoodies'], ['Pants', '/shop?category=Pants'], ['Jackets', '/shop?category=Jackets']];
const iconBtn = 'relative grid h-10 w-10 place-items-center rounded-sm text-ink/80 transition hover:bg-mist';

export default function StoreLayout() {
  const dispatch = useDispatch(); const nav = useNavigate(); const loc = useLocation();
  const { user } = useSelector((s) => s.auth); const count = useSelector(selectCount); const wish = useSelector((s) => s.wishlist.items.length);
  const menu = useSelector((s) => s.ui.menuOpen);
  const [searching, setSearching] = useState(false); const [q, setQ] = useState(''); const [acct, setAcct] = useState(false);

  useEffect(() => { dispatch(fetchConfig()); }, [dispatch]);
  useEffect(() => { dispatch(setMenu(false)); setAcct(false); setSearching(false); }, [loc.pathname, loc.search, dispatch]);

  const submit = (e) => { e.preventDefault(); if (q.trim()) nav(`/shop?q=${encodeURIComponent(q.trim())}&smart=1`); };

  return (
    <div className="flex min-h-dvh flex-col">
      <div className="bg-brand py-2 text-center text-xs font-medium text-on-brand">Free shipping above ₹1,999 · Cash on Delivery available · Ask our AI stylist ✨</div>
      <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 md:px-8">
          <button className={`${iconBtn} lg:hidden`} onClick={() => dispatch(setMenu(true))} aria-label="Open menu"><Menu size={21} /></button>
          <Link to="/" className="mr-4"><Logo size="text-lg md:text-xl" /></Link>
          <nav className="hidden flex-1 gap-1 lg:flex">
            {NAV.map(([l, to]) => <NavLink key={l} to={to} className="rounded-sm px-3 py-2 text-sm font-medium text-ink/70 transition hover:bg-mist hover:text-ink">{l}</NavLink>)}
            <Link to="/assistant" className="gradient-text ml-1 flex items-center gap-1 px-3 py-2 text-sm font-bold"><Sparkles size={15} className="text-accent" />AI Stylist</Link>
          </nav>
          <div className="ml-auto flex items-center">
            <button className={iconBtn} onClick={() => setSearching(!searching)} aria-label="Search"><Search size={20} /></button>
            <Link to="/wishlist" className={`${iconBtn} hidden sm:grid`} aria-label="Wishlist"><Heart size={20} />{wish > 0 && <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">{wish}</span>}</Link>
            <button className={iconBtn} onClick={() => dispatch(setCart(true))} aria-label="Open bag"><ShoppingBag size={20} />{count > 0 && <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-black">{count}</span>}</button>
            <span className="hidden sm:block"><ThemeToggle className="ml-1" /></span>
            <div className="relative ml-1">
              {user ? (
                <>
                  <button onClick={() => setAcct(!acct)} className="grid h-10 w-10 place-items-center rounded-full bg-brand text-sm font-bold text-on-brand" aria-label="Account">{user.name[0].toUpperCase()}</button>
                  {acct && (
                    <div className="fade-up absolute right-0 top-12 z-40 w-56 rounded border border-line bg-surface p-2 shadow-xl">
                      <p className="truncate px-3 py-2 text-sm font-semibold">{user.name}</p>
                      <Link to="/orders" className="flex items-center gap-2 rounded-sm px-3 py-2 text-sm hover:bg-mist"><Package size={16} />My orders</Link>
                      <Link to="/wishlist" className="flex items-center gap-2 rounded-sm px-3 py-2 text-sm hover:bg-mist"><Heart size={16} />Wishlist</Link>
                      {user.role === 'admin' && <Link to="/admin" className="flex items-center gap-2 rounded-sm px-3 py-2 text-sm hover:bg-mist"><ShieldCheck size={16} />Admin panel</Link>}
                      <button onClick={() => { dispatch(logout()); nav('/'); }} className="flex w-full items-center gap-2 rounded-sm px-3 py-2 text-sm hover:bg-mist"><LogOut size={16} />Log out</button>
                    </div>
                  )}
                </>
              ) : <Link to="/login" className={iconBtn} aria-label="Log in"><User size={20} /></Link>}
            </div>
          </div>
        </div>
        {searching && (
          <form onSubmit={submit} className="fade-up border-t border-line bg-surface px-4 py-3 md:px-8">
            <div className="mx-auto flex max-w-2xl gap-2"><input autoFocus className="input" placeholder='Try "black oversized tee" or "formal shirt for office"' value={q} onChange={(e) => setQ(e.target.value)} /><button className="btn-primary">Search</button></div>
          </form>
        )}
      </header>

      {menu && <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => dispatch(setMenu(false))} />}
      <aside className={`fixed left-0 top-0 z-50 flex h-dvh w-72 flex-col bg-surface p-5 shadow-2xl transition-transform lg:hidden ${menu ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="mb-6 flex items-center justify-between"><Logo size="text-lg" /><button onClick={() => dispatch(setMenu(false))} aria-label="Close menu"><X /></button></div>
        <nav className="flex flex-1 flex-col gap-1">
          {NAV.map(([l, to]) => <Link key={l} to={to} className="rounded-sm px-3 py-3 font-medium hover:bg-mist">{l}</Link>)}
          <Link to="/assistant" className="gradient-text flex items-center gap-2 px-3 py-3 font-bold"><Sparkles size={16} className="text-accent" />AI Stylist</Link>
          <Link to="/wishlist" className="rounded-sm px-3 py-3 font-medium hover:bg-mist">Wishlist ({wish})</Link>
          {!user && <Link to="/login" className="btn-primary mt-3">Log in</Link>}
        </nav>
        <ThemeToggle />
      </aside>

      <motion.main key={loc.pathname} className="flex-1" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}><Outlet /></motion.main>

      <footer className="mt-16 border-t border-line bg-surface">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-4 md:px-8">
          <div className="md:col-span-2"><Logo /><p className="mt-3 max-w-sm text-sm text-ink/60">Premium everyday menswear, designed to fit right and last. Ask our AI stylist to build an outfit around your budget.</p></div>
          <div><h4 className="mb-3 font-bold">Shop</h4><ul className="space-y-2 text-sm text-ink/70">{NAV.slice(1).map(([l, to]) => <li key={l}><Link to={to} className="hover:text-ink">{l}</Link></li>)}</ul></div>
          <div><h4 className="mb-3 font-bold">Account</h4><ul className="space-y-2 text-sm text-ink/70"><li><Link to="/orders">My orders</Link></li><li><Link to="/wishlist">Wishlist</Link></li><li><Link to="/assistant">AI Stylist</Link></li></ul></div>
        </div>
        <p className="border-t border-line py-5 text-center text-xs text-ink/50">Demo store built with React, Redux, Node, MongoDB and Gemini. Product photos from Pexels and Unsplash.</p>
      </footer>
      <CartDrawer />
      <AssistantWidget />
    </div>
  );
}
