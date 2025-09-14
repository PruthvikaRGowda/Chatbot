const axios = require("axios");
const QDRANT_URL = process.env.QDRANT_URL || "http://localhost:6333";

async function createCollection(collection, vectorSize = 128) {
  try {
    await axios.put(`${QDRANT_URL}/collections/${collection}`, {
      vectors: { size: vectorSize, distance: "Cosine" }
    });
    console.log(`✅ Qdrant collection '${collection}' created/updated`);
  } catch (err) {
    console.warn("Qdrant createCollection warning:", err.response?.data || err.message);
  }
}

async function upsert(collection, points) {
  try {
    const resp = await axios.put(`${QDRANT_URL}/collections/${collection}/points`, { points });
    return resp.data;
  } catch (err) {
    console.error("Qdrant upsert failed:", err.response?.data || err.message);
    throw err;
  }
}

async function search(collection, vector, limit = 4) {
  try {
    const resp = await axios.post(`${QDRANT_URL}/collections/${collection}/points/search`, {
      vector,
      limit,
      with_payload: true
    });
    return resp.data.result || [];
  } catch (err) {
    console.error("Qdrant search failed:", err.response?.data || err.message);
    return [];
  }
}

module.exports = { createCollection, upsert, search };
