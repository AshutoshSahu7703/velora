import { useDispatch, useSelector } from 'react-redux';
import { RotateCcw, Sparkles } from 'lucide-react';
import AssistantChat from '../components/AssistantChat';
import { resetChat } from '../features/assistant/assistantSlice';

export default function Assistant() {
  const dispatch = useDispatch(); const n = useSelector((s) => s.assistant.messages.length);
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:px-8">
      <div className="mb-4 flex items-center justify-between">
        <div><h1 className="flex items-center gap-2 text-3xl font-bold md:text-4xl"><Sparkles className="text-accent" />AI Stylist</h1><p className="text-ink/60">Describe what you need. It searches the store for you.</p></div>
        {n > 0 && <button className="btn-ghost" onClick={() => dispatch(resetChat())}><RotateCcw size={15} />New chat</button>}
      </div>
      <div className="card overflow-hidden"><AssistantChat tall /></div>
    </div>
  );
}
