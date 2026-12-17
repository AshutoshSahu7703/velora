import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ArrowLeft, LayoutDashboard, LogOut, Menu, Package, Shirt, X } from 'lucide-react';
import Logo from '../components/Logo';
import ThemeToggle from '../components/ThemeToggle';
import { logout } from '../features/auth/authSlice';

const link = ({ isActive }) => `flex items-center gap-2.5 rounded-sm px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-brand text-on-brand' : 'text-ink/70 hover:bg-mist'}`;

export default function AdminLayout() {
  const dispatch = useDispatch(); const nav = useNavigate(); const user = useSelector((s) => s.auth.user); const [open, setOpen] = useState(false);
  return (
    <div className="flex h-dvh">
      {open && <div className="fixed inset-0 z-30 bg-black/50 md:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed z-40 flex h-full w-64 flex-col border-r border-line bg-surface transition-transform md:static md:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`} onClick={() => setOpen(false)}>
        <div className="flex items-center justify-between p-4"><Logo size="text-base" /><button className="md:hidden" aria-label="Close"><X size={20} /></button></div>
        <p className="px-4 pb-2 text-xs font-semibold uppercase tracking-wider text-ink/40">Admin</p>
        <nav className="flex-1 space-y-1 px-3">
          <NavLink to="/admin" end className={link}><LayoutDashboard size={18} />Dashboard</NavLink>
          <NavLink to="/admin/products" className={link}><Shirt size={18} />Products</NavLink>
          <NavLink to="/admin/orders" className={link}><Package size={18} />Orders</NavLink>
          <Link to="/" className="mt-4 flex items-center gap-2.5 px-3 py-2.5 text-sm text-ink/60 hover:text-ink"><ArrowLeft size={16} />Back to store</Link>
        </nav>
        <div className="flex items-center gap-3 border-t border-line p-4"><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{user?.name}</p><p className="truncate text-xs text-ink/50">{user?.email}</p></div><ThemeToggle /><button onClick={() => { dispatch(logout()); nav('/'); }} aria-label="Log out"><LogOut size={18} /></button></div>
      </aside>
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-line bg-surface px-4 py-3 md:hidden"><button onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={22} /></button><Logo size="text-base" /></header>
        <div className="min-h-0 flex-1 overflow-y-auto"><Outlet /></div>
      </main>
    </div>
  );
}
