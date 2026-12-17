import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { fetchMe } from '../features/auth/authSlice';

const Spinner = () => <div className="grid h-dvh place-items-center"><Loader2 className="animate-spin text-accent" /></div>;

export function Root() {
  const dispatch = useDispatch(); const { pathname } = useLocation();
  const { bootstrapped } = useSelector((s) => s.auth);
  useEffect(() => { if (!bootstrapped) dispatch(fetchMe()); }, [bootstrapped, dispatch]);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return <Outlet />;
}

export function ProtectedRoute({ admin = false }) {
  const { user, bootstrapped } = useSelector((s) => s.auth);
  const loc = useLocation();
  if (!bootstrapped) return <Spinner />;
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />;
  if (admin && user.role !== 'admin') return <Navigate to="/" replace />;
  return <Outlet />;
}

export function GuestOnly() {
  const user = useSelector((s) => s.auth.user);
  return user ? <Navigate to="/" replace /> : <Outlet />;
}
