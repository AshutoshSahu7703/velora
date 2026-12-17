import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Maximize2, Sparkles, X } from 'lucide-react';
import { setAssistant } from '../features/ui/uiSlice';
import AssistantChat from './AssistantChat';

export default function AssistantWidget() {
  const dispatch = useDispatch(); const open = useSelector((s) => s.ui.assistantOpen); const { pathname } = useLocation();
  if (pathname === '/assistant') return null;
  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div key="panel" initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 24, scale: 0.96 }} transition={{ type: 'spring', damping: 26, stiffness: 300 }}
            className="fixed bottom-24 right-4 z-40 flex h-[72dvh] w-[calc(100vw-2rem)] origin-bottom-right flex-col overflow-hidden rounded border border-line bg-surface shadow-2xl sm:w-96">
            <div className="ai-grad flex items-center justify-between px-4 py-3 text-white">
              <span className="flex items-center gap-2 font-display text-lg"><Sparkles size={18} className="text-gold" />AI Stylist</span>
              <span className="flex items-center gap-3"><Link to="/assistant" onClick={() => dispatch(setAssistant(false))} aria-label="Open full page"><Maximize2 size={16} /></Link><button onClick={() => dispatch(setAssistant(false))} aria-label="Close"><X size={18} /></button></span>
            </div>
            <div className="min-h-0 flex-1"><AssistantChat /></div>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.94 }} onClick={() => dispatch(setAssistant(!open))} aria-label="Toggle AI stylist"
        className="fixed bottom-5 right-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-gold text-black shadow-xl shadow-black/30">
        <AnimatePresence mode="wait" initial={false}><motion.span key={open ? 'x' : 's'} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.18 }}>{open ? <X /> : <Sparkles />}</motion.span></AnimatePresence>
      </motion.button>
    </>
  );
}
