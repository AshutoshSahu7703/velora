import { asyncHandler, HttpError } from '../utils/asyncHandler.js';
import { runAssistant } from '../services/assistant.js';
import { aiEnabled, generateJSON } from '../services/gemini.js';

export const chat = asyncHandler(async (req, res) => {
  if (!aiEnabled()) throw new HttpError(503, 'AI stylist is not configured (missing GEMINI_API_KEY)');
  const messages = Array.isArray(req.body.messages) ? req.body.messages.filter((m) => m?.content) : [];
  if (!messages.length || messages[messages.length - 1].role !== 'user') throw new HttpError(400, 'Send a message first');
  res.json(await runAssistant(messages));
});

export const describe = asyncHandler(async (req, res) => {
  if (!aiEnabled()) throw new HttpError(503, 'AI is not configured');
  const { name, category, keywords } = req.body;
  const r = await generateJSON({
    system: 'You write product copy for a premium Indian menswear brand. Be specific, confident and concise. Reply ONLY with JSON.',
    prompt: `Product: ${name}\nCategory: ${category}\nNotes: ${keywords || 'none'}\nReturn JSON: {"description":"2-3 sentences","fabric":"short fabric/material","fit":"Oversized | Regular | Slim | Relaxed | Boxy","tags":["6-8 lowercase style/occasion keywords"]}`,
  });
  res.json({ description: r.description || '', fabric: r.fabric || '', fit: r.fit || '', tags: Array.isArray(r.tags) ? r.tags : [] });
});
