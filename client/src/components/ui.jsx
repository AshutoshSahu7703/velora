import { Loader2, Star } from 'lucide-react';
import { money, off } from '../lib/format';

const tones = {
  brand: 'bg-ink/10 text-ink', accent: 'bg-accent/10 text-accent',
  good: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400', bad: 'bg-red-500/10 text-red-600 dark:text-red-400', warn: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
};
export const Chip = ({ children, t = 'brand' }) => <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${tones[t]}`}>{children}</span>;

export const Price = ({ price, mrp, big }) => (
  <div className="flex flex-wrap items-baseline gap-x-2">
    <span className={`font-display font-bold ${big ? 'text-3xl' : 'text-base'}`}>{money(price)}</span>
    {mrp > price && <><span className={`text-ink/45 line-through ${big ? 'text-base' : 'text-sm'}`}>{money(mrp)}</span><span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">{off(price, mrp)}% off</span></>}
  </div>
);

export const Rating = ({ value, count }) => (
  <span className="inline-flex items-center gap-1 text-sm"><Star size={14} className="fill-amber-400 text-amber-400" /><b>{value}</b>{count != null && <span className="text-ink/50">({count})</span>}</span>
);

export const Busy = ({ title, sub }) => (
  <div className="mx-auto flex max-w-md flex-col items-center p-10 text-center"><Loader2 className="animate-spin text-accent" size={32} /><h2 className="mt-4 text-xl font-bold">{title}</h2>{sub && <p className="mt-1 text-sm text-ink/60">{sub}</p>}</div>
);

export const Empty = ({ icon: I, title, sub, children }) => (
  <div className="mx-auto flex max-w-sm flex-col items-center py-16 text-center"><div className="grid h-16 w-16 place-items-center rounded-full bg-mist text-ink/50"><I size={28} /></div><h2 className="mt-4 text-xl font-bold">{title}</h2>{sub && <p className="mt-1 text-sm text-ink/60">{sub}</p>}<div className="mt-5">{children}</div></div>
);

export const Page = ({ title, sub, action, children, narrow }) => (
  <div className={`mx-auto space-y-6 px-4 py-8 md:px-8 ${narrow ? 'max-w-3xl' : 'max-w-6xl'}`}>
    <div className="flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-3xl font-bold md:text-4xl">{title}</h1>{sub && <p className="mt-1 text-ink/60">{sub}</p>}</div>{action}</div>
    {children}
  </div>
);

export const Qty = ({ value, onChange, max = 10 }) => (
  <div className="inline-flex items-center rounded-sm border border-line">
    <button type="button" className="px-3 py-2 disabled:opacity-40" disabled={value <= 1} onClick={() => onChange(value - 1)} aria-label="Decrease">−</button>
    <span className="w-8 text-center text-sm font-semibold">{value}</span>
    <button type="button" className="px-3 py-2 disabled:opacity-40" disabled={value >= max} onClick={() => onChange(value + 1)} aria-label="Increase">+</button>
  </div>
);
