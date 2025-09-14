# RAG Chatbot Backend

This is the backend for the Retrieval-Augmented Generation (RAG) chatbot.  
It provides APIs for asking questions, retrieving chat history, and resetting sessions.  
Vector search is handled through Qdrant, embeddings via Jina API, and responses through Gemini. Redis is used for caching (falls back to memory if Redis is not running).

---

## Tech Stack
- Node.js, Express  
- Qdrant (vector DB)  
- Jina AI (embeddings)  
- Gemini API (answers)  
- Redis (session caching, with fallback)  
- dotenv, nodemon  

---

## Project Structure
backend/
├── server.js # Entry point
├── rag.js # Core RAG logic
├── qdrantClient.js # Qdrant connection
├── redisClient.js # Redis or fallback
├── routes.js # API routes
└── .env.example # Env vars

yaml
Copy code

---

## Setup

1. Install dependencies:
   ```bash
   npm install
Copy .env.example → .env and fill in values:

env
Copy code
PORT=8080
REDIS_URL=redis://localhost:6379

JINA_API_KEY=your_jina_key
JINA_API_URL=https://api.jina.ai/v1/embeddings

GEMINI_API_KEY=your_gemini_key
GEMINI_API_URL=https://generativelanguage.googleapis.com/v1beta/models
If Gemini keys are not provided, the backend will return a simulated answer.

Start the server:

bash
Copy code
npm run dev
API Reference
Ask a question
bash
Copy code
POST /api/query

Body:

json
Copy code
{
  "sessionId": "123",
  "question": "Who is the Prime Minister of India?"
}
Response:

json
Copy code
{
  "answer": "The Prime Minister of India is Narendra Modi.",
  "sources": [1, 2]
}
Get chat history
bash
Copy code
GET /api/history/:sessionId
Reset a session
pgsql
Copy code
DELETE /api/reset/:sessionId
Notes
Works without Redis, but session data will reset if the server restarts.

Without API keys, answers are mocked for testing.

yaml
Copy code

---

# ✅ `frontend/README.md`

```markdown
# RAG Chatbot Frontend

Frontend for the chatbot, built with React and Vite.  
It provides a simple chat UI to interact with the backend.

---

## Tech Stack
- React + Vite  
- Tailwind CSS  
- Axios  

---

## Project Structure