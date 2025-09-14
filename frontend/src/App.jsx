import React, { useEffect, useState } from "react";
import Chat from "./components/Chat";

const BACKEND = import.meta.env.VITE_BACKEND_BASE || "http://localhost:8080";

export default function App() {
  const [sessionId, setSessionId] = useState(() => {
    return sessionStorage.getItem("sessionId") || null;
  });

  useEffect(() => {
    if (!sessionId) {
      const id = crypto.randomUUID();
      sessionStorage.setItem("sessionId", id);
      setSessionId(id);
    }
  }, [sessionId]);

  return (
    <div className="app">
      <header>
        <h1>News RAG Chat</h1>
        <p>Ask questions about news (dev mode)</p>
      </header>

      {sessionId && <Chat backend={BACKEND} sessionId={sessionId} />}
    </div>
  );
}
