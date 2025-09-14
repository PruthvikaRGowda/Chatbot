const axios = require("axios");

async function embedTexts(texts) {
  const JINA_API_KEY = process.env.JINA_API_KEY;
  if (!JINA_API_KEY) {
    
    return texts.map((t) =>
      Array.from({ length: 128 }, (_, i) => Math.tanh(((t.charCodeAt(0) || 1) + i) / (i + 1)))
    );
  }

  const resp = await axios.post(
    "https://api.jina.ai/embeddings",
    { input: texts },
    { headers: { Authorization: `Bearer ${JINA_API_KEY}` } }
  );
  return resp.data.embeddings;
}

module.exports = { embedTexts };
