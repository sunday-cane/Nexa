"use client";

import { useState } from "react";
import { useNexaStore } from "@/hooks/useNexaStore";

export function MessagesSection() {
  const { data, sendChat } = useNexaStore();
  const [msg, setMsg] = useState("");

  const handleSend = () => {
    if (!msg.trim()) return;
    sendChat(msg);
    setMsg("");
  };

  return (
    <section className="panel glass" style={{ display: "flex", flexDirection: "column", height: "100%", padding: "1.5rem" }}>
      <div style={{ borderBottom: "1px solid var(--border)", paddingBottom: "1rem", marginBottom: "1rem" }}>
        <h2 style={{ margin: 0, display: "flex", alignItems: "center", gap: "0.5rem" }}>
          Encrypted Channels <span className="soon-tag" style={{ background: "var(--accent)", color: "#000" }}>Secured</span>
        </h2>
        <p className="muted small" style={{ marginTop: "0.5rem" }}>End-to-End Encrypted. Messages are stored locally or in the secure enclave.</p>
      </div>

      <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "1rem", padding: "1rem 0" }}>
        {data.chat.length === 0 ? (
          <div className="muted" style={{ textAlign: "center", marginTop: "2rem" }}>
            No messages yet. Start a secure thread below.
          </div>
        ) : (
          data.chat.map((c, i) => (
            <div key={i} style={{
              alignSelf: c.outgoing ? "flex-end" : "flex-start",
              background: c.outgoing ? "var(--accent)" : "rgba(255,255,255,0.05)",
              color: c.outgoing ? "#000" : "var(--text)",
              padding: "0.75rem 1rem",
              borderRadius: "1rem",
              borderBottomRightRadius: c.outgoing ? "0" : "1rem",
              borderBottomLeftRadius: c.outgoing ? "1rem" : "0",
              maxWidth: "80%",
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
            }}>
              {c.message}
            </div>
          ))
        )}
      </div>

      <div style={{ display: "flex", gap: "0.5rem", marginTop: "1rem", paddingTop: "1rem", borderTop: "1px solid var(--border)" }}>
        <input 
          type="text" 
          className="input" 
          placeholder="Type an encrypted message..." 
          value={msg} 
          onChange={(e) => setMsg(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          style={{ flex: 1 }}
        />
        <button className="btn" onClick={handleSend}>Send</button>
      </div>
    </section>
  );
}
