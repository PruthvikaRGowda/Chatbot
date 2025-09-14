require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");
const redis = require("./redisClient");
const { answerQuery } = require("./rag");

const app = express();
const PORT = process.env.PORT || 8080;
const SESSION_TTL = parseInt(process.env.SESSION_TTL_SECONDS || "3600", 10);

app.use(cors());
app.use(express.json());

async function pushMessage(sessionId, message) {
  const key = `session:${sessionId}:messages`;
  await redis.rpush(key, JSON.stringify(message));
  await redis.expire(key, SESSION_TTL);
}

async function getHistory(sessionId) {
  const key = `session:${sessionId}:messages`;
  const arr = await redis.lrange(key, 0, -1);
  return (arr || []).map((s) => { try { return JSON.parse(s); } catch { return null; } }).filter(Boolean);
}

app.post("/chat/:sessionId", async (req, res) => {
  try {
    const sessionId = req.params.sessionId || uuidv4();
    const userText = req.body.text;
    if (!userText) return res.status(400).json({ error: "text is required" });

    const userMsg = { id: uuidv4(), role: "user", text: userText, ts: Date.now() };
    await pushMessage(sessionId, userMsg);

    const history = await getHistory(sessionId);

    const { answer } = await answerQuery(userText, history);
    const botMsg = { id: uuidv4(), role: "bot", text: answer, ts: Date.now() };
    await pushMessage(sessionId, botMsg);

    return res.json({ sessionId, message: botMsg });
  } catch (err) {
    console.error("Chat error:", err);
    return res.status(500).json({ error: err.message || "internal error" });
  }
});

app.get("/history/:sessionId", async (req, res) => {
  try {
    const history = await getHistory(req.params.sessionId);
    res.json({ sessionId: req.params.sessionId, history });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/history/:sessionId", async (req, res) => {
  try {
    await redis.del(`session:${req.params.sessionId}:messages`);
    res.json({ sessionId: req.params.sessionId, deleted: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`RAG chatbot backend listening on port ${PORT}`);
  console.log("[INFO] Redis URL:", process.env.REDIS_URL || "redis://localhost:6379");
});
