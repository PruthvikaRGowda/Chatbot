const qdrant = require("./qdrantClient");
const { embedTexts } = require("./embeddings");
const axios = require("axios");

async function retrieveTopK(query, k = 4) {
  const [qvec] = await embedTexts([query]);
  const results = await qdrant.search("news", qvec, k);
  return (results || []).map((r) => ({ score: r.score, payload: r.payload }));
}

async function callGemini(prompt) {
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
  const GEMINI_API_URL = process.env.GEMINI_API_URL;
  if (!GEMINI_API_KEY || !GEMINI_API_URL) {
    return `Simulated Gemini answer (dev):\n\n${prompt.slice(0, 800)}\n\n
    [Set GEMINI_API_KEY & GEMINI_API_URL to get real LLM outputs]`;
  }



  const resp = await axios.post(GEMINI_API_URL, { prompt, max_tokens: 512 }, {
    headers: { Authorization: `Bearer ${GEMINI_API_KEY}` }
  });
  return resp.data?.text || JSON.stringify(resp.data);
}

async function answerQuery(query, sessionContext = []) {
  const top = await retrieveTopK(query, parseInt(process.env.TOP_K || "4", 10));
  const contexts = top.map((t, i) => `Passage ${i+1} (score:${t.score}):\n${t.payload?.text}\nSource:${t.payload?.url}\n`).join("\n---\n");
  const chatHistoryText = sessionContext.map((m) => `${m.role}: ${m.text}`).join("\n");
  const prompt = `Use ONLY the passages below to answer the user's question.\n\nContext:\n${contexts}\n\nChat history:\n${chatHistoryText}\n\nUser question: ${query}\n\nAnswer concisely and cite passage numbers.`;
  const answer = await callGemini(prompt);
  return { answer, context: top };
}

module.exports = { answerQuery };
