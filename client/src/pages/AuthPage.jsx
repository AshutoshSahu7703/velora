import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Lock, Mail, Sparkles, User } from 'lucide-react';
import Logo from '../components/Logo';
import ThemeToggle from '../components/ThemeToggle';
import { login, register } from '../features/auth/authSlice';

const Field = ({ icon: I, children }) => <div className="relative"><I size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40" />{children}</div>;

export default function AuthPage({ mode }) {
  const isLogin = mode === 'login';
  const dispatch = useDispatch(); const nav = useNavigate(); const [sp] = useSearchParams();
  const { loading, error } = useSelector((s) => s.auth);
  const [f, setF] = useState({ name: '', email: '', password: '' }); const [show, setShow] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => { e.preventDefault(); const r = await dispatch((isLogin ? login : register)(f)); if (!r.error) nav(sp.get('next') || '/'); };

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <div className="ai-grad relative hidden overflow-hidden p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -left-20 top-1/3 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <span className="relative font-display text-xl font-extrabold uppercase tracking-[0.28em]">Velora.</span>
        <div className="relative">
          <h2 className="max-w-md text-5xl font-extrabold leading-[1.05]">Dress sharp. Ask the stylist.</h2>
          <p className="mt-4 max-w-md text-white/80">Premium menswear with an AI that finds the right fit, colour and budget in seconds.</p>
          <div className="float mt-10 max-w-sm space-y-2 rounded border border-white/25 bg-white/10 p-4 text-sm backdrop-blur">
            <div className="ml-auto w-fit rounded bg-white/90 px-3 py-2 text-ink">₹2000 ke andar black oversized shirt dikhao</div>
            <div className="flex items-center gap-2 rounded bg-black/20 px-3 py-2"><Sparkles size={15} />Found 3 matches under ₹2,000</div>
          </div>
        </div>
        <p className="relative text-sm text-white/60">Demo store built with MERN, Redux and Gemini.</p>
      </div>
      <div className="relative flex items-center justify-center p-6">
        <div className="hero-glow pointer-events-none absolute inset-0 lg:hidden" />
        <div className="absolute right-5 top-5"><ThemeToggle /></div>
        <form onSubmit={submit} className="fade-up card relative w-full max-w-md space-y-4 p-8 shadow-xl">
          <Link to="/"><Logo size="text-xl" /></Link>
          <div><h1 className="text-3xl font-bold">{isLogin ? 'Welcome back' : 'Create your account'}</h1><p className="mt-1 text-sm text-ink/60">{isLogin ? 'Log in to checkout and track orders.' : 'Takes under a minute.'}</p></div>
          {!isLogin && <Field icon={User}><input className="input pl-10" placeholder="Full name" value={f.name} onChange={set('name')} required /></Field>}
          <Field icon={Mail}><input className="input pl-10" type="email" placeholder="Email" value={f.email} onChange={set('email')} required /></Field>
          <Field icon={Lock}>
            <input className="input pl-10 pr-10" type={show ? 'text' : 'password'} placeholder="Password (6+ characters)" value={f.password} onChange={set('password')} required minLength={6} />
            <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/50 hover:text-ink" aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button>
          </Field>
          {error && <p className="rounded-sm bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-400" role="alert">{error}</p>}
          <button className="btn-primary w-full py-3" disabled={loading}>{loading && <Loader2 size={16} className="animate-spin" />}{isLogin ? 'Log in' : 'Create account'}</button>
          <p className="text-center text-sm text-ink/60">{isLogin ? 'New here? ' : 'Already have an account? '}<Link className="font-semibold text-accent" to={`${isLogin ? '/register' : '/login'}${sp.get('next') ? `?next=${encodeURIComponent(sp.get('next'))}` : ''}`}>{isLogin ? 'Create an account' : 'Log in'}</Link></p>
        </form>
      </div>
    </div>
  );
}
