import { HttpError } from '../utils/asyncHandler.js';

const BASE = 'https://generativelanguage.googleapis.com/v1beta';
const key = () => process.env.GEMINI_API_KEY;
const CHAT = () => process.env.GEMINI_CHAT_MODEL || 'gemini-2.5-flash';
const EMBED = () => process.env.GEMINI_EMBED_MODEL || 'gemini-embedding-001';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const norm = (v) => { const n = Math.sqrt(v.reduce((s, x) => s + x * x, 0)) || 1; return v.map((x) => x / n); };

export const aiEnabled = () => !!key();

async function post(url, body) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key() }, body: JSON.stringify(body) });
    if (res.status === 429 || res.status === 503) { await sleep(2000 * (attempt + 1)); continue; }
    if (!res.ok) throw new HttpError(502, `Gemini error ${res.status}: ${(await res.text()).slice(0, 160)}`);
    return res.json();
  }
  throw new HttpError(503, 'The AI is busy right now, please try again in a moment.');
}

export async function embedTexts(texts, taskType = 'RETRIEVAL_DOCUMENT') {
  const out = [];
  for (let i = 0; i < texts.length; i += 50) {
    const batch = texts.slice(i, i + 50);
    const data = await post(`${BASE}/models/${EMBED()}:batchEmbedContents`, {
      requests: batch.map((t) => ({ model: `models/${EMBED()}`, content: { parts: [{ text: t }] }, taskType, outputDimensionality: 768 })),
    });
    out.push(...data.embeddings.map((e) => norm(e.values)));
  }
  return out;
}

// raw generateContent (used for tool calling too)
export const callGemini = ({ system, contents, tools, temperature = 0.4, json = false }) =>
  post(`${BASE}/models/${CHAT()}:generateContent`, {
    systemInstruction: { parts: [{ text: system }] }, contents, ...(tools ? { tools } : {}),
    generationConfig: { temperature, ...(json ? { responseMimeType: 'application/json' } : {}) },
  });

export async function generateJSON({ system, prompt, temperature = 0.5 }) {
  const data = await callGemini({ system, contents: [{ role: 'user', parts: [{ text: prompt }] }], temperature, json: true });
  const text = (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
  try { return JSON.parse(text.replace(/^```json\s*|```\s*$/g, '').trim()); }
  catch { throw new HttpError(502, 'AI returned unreadable output, please retry'); }
}
