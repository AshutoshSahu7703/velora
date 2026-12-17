import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Check, Send, Sparkles } from 'lucide-react';
import { sendAssistant } from '../features/assistant/assistantSlice';
import { clearPrompt } from '../features/ui/uiSlice';
import { imgUrl, money } from '../lib/format';

const IDEAS = ['Black oversized shirt under ₹2000', 'Outfit for a college fest', 'Warm jacket for winter under ₹4000', 'Olive cargo pants in size L'];

function Mini({ p }) {
  return (
    <Link to={`/product/${p.slug}`} className="block w-32 shrink-0 overflow-hidden rounded-sm border border-line bg-surface transition hover:border-accent">
      <img src={imgUrl(p.images[0])} alt={p.name} className="aspect-[3/4] w-full object-cover" />
      <div className="p-2"><p className="truncate text-xs font-semibold">{p.name}</p><p className="text-xs text-ink/60">{money(p.price)}</p></div>
    </Link>
  );
}

export default function AssistantChat({ tall }) {
  const dispatch = useDispatch();
  const { messages, loading } = useSelector((s) => s.assistant);
  const pending = useSelector((s) => s.ui.pendingPrompt);
  const [text, setText] = useState(''); const bottom = useRef();

  useEffect(() => { if (pending) { dispatch(sendAssistant(pending)); dispatch(clearPrompt()); } }, [pending]); // eslint-disable-line
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages.length, loading]);

  const send = (t) => { const v = (t ?? text).trim(); if (!v || loading) return; setText(''); dispatch(sendAssistant(v)); };

  return (
    <div className={`flex flex-col ${tall ? 'h-[calc(100dvh-14rem)] min-h-[420px]' : 'h-full'}`}>
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {messages.length === 0 && (
          <div className="py-6 text-center">
            <div className="ai-grad mx-auto grid h-12 w-12 place-items-center rounded-full text-gold"><Sparkles size={22} /></div>
            <h3 className="mt-3 text-lg font-bold">Hi, I am your AI stylist</h3>
            <p className="mx-auto mt-1 max-w-xs text-sm text-ink/60">Tell me what you need in English or Hinglish. I search the store, compare options and can add items to your cart.</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">{IDEAS.map((s) => <button key={s} onClick={() => send(s)} className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium transition hover:border-accent hover:text-accent">{s}</button>)}</div>
          </div>
        )}
        {messages.map((m) => m.role === 'user'
          ? <div key={m.id} className="ml-auto w-fit max-w-[85%] rounded rounded-br-sm bg-brand px-4 py-2.5 text-sm text-on-brand">{m.content}</div>
          : (
            <div key={m.id} className="fade-up max-w-[92%] space-y-2">
              <div className={`w-fit rounded rounded-bl-sm px-4 py-2.5 text-sm leading-relaxed ${m.error ? 'bg-red-500/10 text-red-600 dark:text-red-400' : 'bg-mist'}`}>{m.content}</div>
              {m.products?.length > 0 && <div className="no-scrollbar -mr-4 flex gap-2 overflow-x-auto pb-1 pr-4">{m.products.map((p) => <Mini key={p._id} p={p} />)}</div>}
              {m.actions?.map((a, i) => <span key={i} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400"><Check size={13} />Added to cart: {a.item.name} ({a.item.size}, {a.item.color})</span>)}
            </div>
          ))}
        {loading && <div className="dots flex w-fit gap-1 rounded rounded-bl-sm bg-mist px-4 py-3" aria-label="Stylist is typing">{[0, 1, 2].map((i) => <i key={i} className="h-2 w-2 rounded-full bg-ink/60" />)}</div>}
        <div ref={bottom} />
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2 border-t border-line p-3">
        <input className="input" placeholder="Ask for an outfit, budget, colour…" value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn-ai h-10 w-10 shrink-0 p-0!" disabled={loading || !text.trim()} aria-label="Send"><Send size={16} /></button>
      </form>
    </div>
  );
}
