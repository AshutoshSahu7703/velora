import { useEffect, useMemo, useState } from 'react';

const COLORS = ['#c9a45c', '#e8d3a2', '#f3f2ee', '#8a6a2f', '#10b981'];
export default function Confetti() {
  const [on, setOn] = useState(true);
  useEffect(() => { const t = setTimeout(() => setOn(false), 5000); return () => clearTimeout(t); }, []);
  const bits = useMemo(() => Array.from({ length: 48 }, (_, i) => ({ left: Math.random() * 100, delay: Math.random() * 0.8, dur: 2.4 + Math.random() * 1.8, color: COLORS[i % 5], rot: Math.random() * 360 })), []);
  if (!on) return null;
  return (
    <div className="no-print pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      {bits.map((b, i) => <i key={i} className="confetti" style={{ left: `${b.left}%`, background: b.color, animationDelay: `${b.delay}s`, animationDuration: `${b.dur}s`, transform: `rotate(${b.rot}deg)` }} />)}
    </div>
  );
}
