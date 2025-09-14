import React, { useEffect, useRef, useState } from "react";
import axios from "axios";

export default function Chat({ backend, sessionId }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef();

  useEffect(() => { fetchHistory(); }, [sessionId]);

  async function fetchHistory() {
    try {
      const r = await axios.get(`${backend}/history/${sessionId}`);
      setMessages(r.data.history || []);
    } catch (e) {
      console.error(e);
      setMessages([]);
    }
  }

  async function sendMessage(e) {
    e?.preventDefault();
    if (!input.trim()) return;
    const text = input.trim();
    setInput("");
    const userMsg = { id: crypto.randomUUID(), role: "user", text, ts: Date.now() };
    setMessages((m) => [...m, userMsg]);
    setLoading(true);

    try {
      const r = await axios.post(`${backend}/chat/${sessionId}`, { text });
      const botMsg = r.data.message;
      setMessages((m) => [...m, botMsg]);
    } catch (err) {
      console.error(err);
      const errMsg = { id: crypto.randomUUID(), role: "bot", text: "Error: unable to fetch answer.", ts: Date.now() };
      setMessages((m) => [...m, errMsg]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  async function resetSession() {
    try {
      await axios.delete(`${backend}/history/${sessionId}`);
      sessionStorage.removeItem("sessionId");
      window.location.reload();
    } catch (e) {
      console.error(e);
      alert("Reset failed");
    }
  }

  return (
    <div className="chat-container">
      <div className="chat-header">
        <div>Session: {sessionId}</div>
        <button className="reset-btn" onClick={resetSession}>Reset Session</button>
      </div>

      <div className="messages" id="messages">
        {messages.map((m) => (
          <div key={m.id} className={`msg ${m.role}`}>
            <div className="bubble">{m.text}</div>
          </div>
        ))}
        {loading && (
          <div className="msg bot">
            <div className="bubble">typing...</div>
          </div>
        )}
      </div>

      <form className="composer" onSubmit={sendMessage}>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about the news..."
        />
        <button type="submit" disabled={loading}>Send</button>
      </form>
    </div>
  );
}
