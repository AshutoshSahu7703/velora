import { lazy, Suspense, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, RotateCcw, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import ProductCard, { ProductSkeleton } from '../components/ProductCard';
import { fetchHome } from '../features/products/productsSlice';
import { askAssistant } from '../features/ui/uiSlice';
import { CATEGORIES, imgUrl, money } from '../lib/format';

gsap.registerPlugin(ScrollTrigger);
const FabricHero = lazy(() => import('../components/FabricHero'));

const WORDS = ['Free shipping above ₹1,999', 'New winter arrivals', 'Styled by AI', 'Cash on delivery', '7-day easy returns'];
const PROMPTS = ['Black oversized shirt under ₹2000', 'Smart casual outfit for an office party', 'Warm hoodie in grey, size L', 'Cargo pants and a tee for travel'];
const STATS = [[50, '', 'Pieces in the collection'], [5, '', 'Categories, one wardrobe'], [48, '', 'Hours to dispatch'], [7, '-day', 'Easy returns']];
const item = { hidden: { opacity: 0, y: 22 }, show: { opacity: 1, y: 0, transition: { duration: 0.6 } } };

function HeroPhotos({ items }) {
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 700], [0, -70]); const y2 = useTransform(scrollY, [0, 700], [0, -140]);
  if (!items.length) return null;
  return (
    <div className="relative mx-auto hidden h-[520px] w-full max-w-md md:block">
      {items.slice(0, 2).map((p, i) => (
        <motion.div key={p._id} style={{ y: i ? y2 : y1 }} initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1 }} transition={{ duration: 1.1, delay: 0.9 + i * 0.25 }}
          className={`absolute w-56 border border-white/20 bg-black/30 p-2 backdrop-blur ${i ? 'right-0 top-24' : 'left-0 top-0'}`}>
          <Link to={`/product/${p.slug}`}><img src={imgUrl(p.images[0])} alt={p.name} className="aspect-[3/4] w-full object-cover" /></Link>
          <div className="flex items-center justify-between px-1 pb-1 pt-2 text-xs"><span className="truncate pr-2">{p.name}</span><span className="font-semibold text-gold">{money(p.price)}</span></div>
        </motion.div>
      ))}
    </div>
  );
}

function Row({ title, sub, items, loading, to }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 md:px-8">
      <div className="reveal mb-8 flex items-end justify-between"><div><h2 className="text-4xl md:text-5xl">{title}</h2>{sub && <p className="mt-1 text-ink/60">{sub}</p>}</div><Link to={to} className="hidden items-center gap-1 text-xs font-semibold uppercase tracking-wider sm:flex">View all <ArrowRight size={14} /></Link></div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">{loading ? Array.from({ length: 4 }, (_, i) => <ProductSkeleton key={i} />) : items.slice(0, 4).map((p) => <ProductCard key={p._id} p={p} />)}</div>
    </section>
  );
}

export default function Home() {
  const dispatch = useDispatch(); const root = useRef(null);
  const { home, homeLoading } = useSelector((s) => s.products);
  useEffect(() => { dispatch(fetchHome()); }, [dispatch]);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline({ defaults: { ease: 'power4.out' } })
        .from('.line-mask > span', { yPercent: 110, duration: 1.3, stagger: 0.16 })
        .from('.hero-fade', { opacity: 0, y: 24, duration: 0.9, stagger: 0.12 }, '-=0.8');
      gsap.utils.toArray('.reveal').forEach((el) => gsap.from(el, { opacity: 0, y: 40, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
      gsap.utils.toArray('[data-parallax]').forEach((img) => gsap.fromTo(img, { yPercent: -9 }, { yPercent: 9, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
      gsap.to('.marquee-track', { xPercent: -50, repeat: -1, duration: 34, ease: 'none' });
      gsap.utils.toArray('[data-count]').forEach((el) => {
        const o = { v: 0 }; const end = Number(el.dataset.count);
        gsap.to(o, { v: end, duration: 1.8, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true }, onUpdate: () => { el.textContent = Math.round(o.v) + (el.dataset.suffix || ''); } });
      });
    }, root);
    return () => mm.revert();
  }, []);
  useEffect(() => { if (!homeLoading) { const t = setTimeout(() => ScrollTrigger.refresh(), 400); return () => clearTimeout(t); } return undefined; }, [homeLoading]);

  return (
    <div ref={root}>
      <section className="relative isolate flex min-h-[92vh] items-center overflow-hidden bg-[#0a0a0a] text-white">
        <Suspense fallback={null}><FabricHero /></Suspense>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent" />
        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-10 px-4 py-20 md:grid-cols-[1.1fr_0.9fr] md:px-8">
          <div>
            <p className="hero-fade mb-6 text-xs font-semibold uppercase tracking-[0.35em] text-gold">Winter 2026 collection</p>
            <h1 className="text-6xl leading-[1] md:text-8xl">
              <span className="line-mask"><span>Dress sharp.</span></span>
              <span className="line-mask pb-2"><span className="gradient-text italic">Ask the stylist.</span></span>
            </h1>
            <p className="hero-fade mt-6 max-w-md text-lg text-white/75">Premium everyday menswear, plus an AI stylist that finds the right fit, colour and budget in seconds.</p>
            <div className="hero-fade mt-9 flex flex-wrap gap-3">
              <Link to="/shop?sort=newest" className="btn bg-white py-3.5 text-black hover:bg-white/85">Shop the collection <ArrowRight size={16} /></Link>
              <Link to="/assistant" className="btn-ai py-3.5"><Sparkles size={16} />Talk to AI stylist</Link>
            </div>
          </div>
          <HeroPhotos items={home.featured} />
        </div>
        <div className="hero-fade pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-[10px] uppercase tracking-[0.4em] text-white/50 md:block">Scroll</div>
      </section>

      <div className="overflow-hidden border-b border-line bg-surface py-4">
        <div className="marquee-track flex w-max whitespace-nowrap font-display text-xl md:text-2xl">
          {[0, 1].map((k) => <div key={k} className="flex shrink-0 items-center">{WORDS.map((w) => <span key={w + k} className="flex items-center px-8">{w}<span className="pl-16 text-gold">✦</span></span>)}</div>)}
        </div>
      </div>

      <section className="mx-auto max-w-7xl px-4 py-14 md:px-8">
        <h2 className="reveal mb-8 text-4xl md:text-5xl">Shop by category</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {CATEGORIES.map((c) => {
            const p = home.byCat[c];
            return (
              <Link key={c} to={`/shop?category=${c}`} className="reveal group relative block overflow-hidden bg-mist">
                <div className="aspect-[4/5] overflow-hidden bg-mist">{p && <img data-parallax src={imgUrl(p.images[0])} alt={c} className="h-[118%] w-full object-cover" />}{!p && <div className="shimmer h-full w-full" />}</div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent transition group-hover:from-black/80" />
                <span className="absolute inset-x-4 bottom-4 flex items-center justify-between font-display text-2xl text-white">{c}<ArrowRight size={18} className="transition group-hover:translate-x-1" /></span>
              </Link>
            );
          })}
        </div>
      </section>

      <Row title="Featured" sub="Our most loved pieces" items={home.featured} loading={homeLoading} to="/shop" />

      <section className="mx-auto max-w-7xl px-4 py-12 md:px-8">
        <div className="ai-grad relative grid items-center gap-10 overflow-hidden p-8 text-white md:grid-cols-2 md:p-14">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold/15 blur-3xl" />
          <div className="relative">
            <span className="inline-flex items-center gap-1.5 border border-gold/50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold"><Sparkles size={12} />AI stylist</span>
            <h2 className="mt-5 text-4xl md:text-6xl">Describe it. We will find it.</h2>
            <p className="mt-4 text-white/70">Type what you want in English or Hinglish. The stylist searches the catalogue, suggests outfits and can add items to your bag.</p>
            <div className="mt-6 flex flex-wrap gap-2">{PROMPTS.map((p) => <button key={p} onClick={() => dispatch(askAssistant(p))} className="rounded-full border border-white/25 px-4 py-2 text-sm transition hover:border-gold hover:text-gold">{p}</button>)}</div>
          </div>
          <motion.div className="relative space-y-3" initial="hidden" whileInView="show" viewport={{ once: true, margin: '-80px' }} variants={{ show: { transition: { staggerChildren: 0.55 } } }}>
            <motion.div variants={item} className="ml-auto w-fit max-w-[85%] bg-white px-4 py-3 text-sm text-black">₹2000 ke andar black oversized shirt dikhao</motion.div>
            <motion.div variants={item} className="w-fit max-w-[90%] border border-white/15 bg-white/5 px-4 py-3 text-sm backdrop-blur">Here are 3 picks under ₹2,000 in black, all with a relaxed oversized fit.</motion.div>
            <motion.div variants={item} className="flex gap-2">{home.featured.slice(0, 3).map((p) => <Link key={p._id} to={`/product/${p.slug}`} className="w-24 shrink-0 border border-white/15 bg-white/5 sm:w-28"><img src={imgUrl(p.images[0])} alt={p.name} className="aspect-[3/4] w-full object-cover" /><p className="truncate p-1.5 text-[11px]">{money(p.price)}</p></Link>)}</motion.div>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-14 text-center md:grid-cols-4 md:px-8">
        {STATS.map(([n, suf, l]) => <div key={l} className="reveal"><p className="font-display text-5xl md:text-6xl"><span data-count={n} data-suffix={suf}>0</span></p><p className="mt-2 text-xs uppercase tracking-[0.18em] text-ink/60">{l}</p></div>)}
      </section>

      <Row title="New arrivals" sub="Just landed" items={home.newest} loading={homeLoading} to="/shop?sort=newest" />

      <section className="mx-auto grid max-w-7xl gap-4 px-4 py-12 sm:grid-cols-3 md:px-8">
        {[[Truck, 'Free shipping', 'On orders above ₹1,999'], [RotateCcw, 'Easy returns', '7-day hassle-free returns'], [ShieldCheck, 'Secure checkout', 'Cash on Delivery or online payment']].map(([I, t, d]) => (
          <div key={t} className="reveal card flex items-center gap-4 p-5"><I className="text-accent" /><div><p className="font-semibold">{t}</p><p className="text-sm text-ink/60">{d}</p></div></div>
        ))}
      </section>
    </div>
  );
}
