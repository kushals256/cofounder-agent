import { useState, useRef, useEffect } from "react";
import { Send, User, Zap } from "lucide-react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const SUGGESTIONS = [
  "What should I focus on today?",
  "Draft a cold email to a potential customer",
  "Research my top competitor",
  "Write an investor update for this month",
  "Log a key decision I just made",
  "What are the biggest risks in my strategy?",
  "Help me write cold outreach for LinkedIn",
  "Run a weekly retrospective",
];

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async (text: string) => {
    if (!text.trim() || loading) return;
    const userMsg: Message = { id: Date.now().toString(), role: "user", content: text };
    const history = [...messages, userMsg];
    setMessages(history);
    setInput("");
    setLoading(true);

    const assistantId = (Date.now() + 1).toString();
    setMessages((prev) => [...prev, { id: assistantId, role: "assistant", content: "" }]);

    try {
      const res = await fetch("/api/agent/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        // Split on SSE event boundary (blank line between events)
        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";

        for (const event of events) {
          for (const line of event.split("\n")) {
            if (!line.startsWith("data: ")) continue;
            const data = line.slice(6).trim();
            if (data === "[DONE]") continue;
            try {
              const delta = JSON.parse(data);
              if (typeof delta === "string" && delta !== "[ERROR]") {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId ? { ...m, content: m.content + delta } : m
                  )
                );
              }
            } catch {}
          }
        }
      }
    } catch (err) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? { ...m, content: "Something went wrong. Check your API key and try again." }
            : m
        )
      );
    }
    setLoading(false);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    send(input);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: "#0a0a0b" }}>
      {/* Header */}
      <div
        style={{
          padding: "16px 24px",
          borderBottom: "1px solid #1c1c1f",
          background: "#0d0d0f",
          display: "flex",
          alignItems: "center",
          gap: 12,
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width: 30,
            height: 30,
            background: "#e4ff4b",
            borderRadius: 6,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Zap size={14} color="#0a0a0b" strokeWidth={2.5} />
        </div>
        <div>
          <div style={{ fontFamily: "Syne, sans-serif", fontSize: 14, fontWeight: 600, color: "#fafafa" }}>
            Co-Founder Agent
          </div>
          <div style={{ fontSize: 11, color: "#22c55e", display: "flex", alignItems: "center", gap: 5 }}>
            <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#22c55e" }} />
            Online · GPT-4o-mini
          </div>
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "24px 24px 8px" }}>
        {messages.length === 0 && (
          <div style={{ maxWidth: 680, margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: 28 }}>
              <h2 style={{ fontFamily: "Syne, sans-serif", fontSize: 22, fontWeight: 700, color: "#fafafa", margin: "0 0 6px" }}>
                What's on your mind?
              </h2>
              <p style={{ fontSize: 13, color: "#52525b", margin: 0 }}>
                Ask anything. Draft something. Make a call.
              </p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  style={{
                    background: "#111113",
                    border: "1px solid #1c1c1f",
                    borderRadius: 8,
                    padding: "12px 14px",
                    textAlign: "left",
                    cursor: "pointer",
                    fontSize: 13,
                    color: "#a1a1aa",
                    fontFamily: "DM Sans, sans-serif",
                    lineHeight: 1.4,
                    transition: "all 0.12s",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.borderColor = "#27272a";
                    (e.currentTarget as HTMLElement).style.color = "#fafafa";
                    (e.currentTarget as HTMLElement).style.background = "#18181b";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.borderColor = "#1c1c1f";
                    (e.currentTarget as HTMLElement).style.color = "#a1a1aa";
                    (e.currentTarget as HTMLElement).style.background = "#111113";
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <div style={{ maxWidth: 680, margin: "0 auto" }}>
          {messages.map((msg) => (
            <div
              key={msg.id}
              style={{
                marginBottom: 16,
                display: "flex",
                gap: 10,
                flexDirection: msg.role === "user" ? "row-reverse" : "row",
                alignItems: "flex-start",
              }}
            >
              <div
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 6,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  marginTop: 2,
                  background: msg.role === "user" ? "#27272a" : "#e4ff4b",
                }}
              >
                {msg.role === "user" ? (
                  <User size={12} color="#a1a1aa" />
                ) : (
                  <Zap size={12} color="#0a0a0b" strokeWidth={2.5} />
                )}
              </div>
              <div
                style={{
                  maxWidth: "80%",
                  background: msg.role === "user" ? "#18181b" : "#111113",
                  border: `1px solid ${msg.role === "user" ? "#27272a" : "#1c1c1f"}`,
                  borderRadius: msg.role === "user" ? "8px 2px 8px 8px" : "2px 8px 8px 8px",
                  padding: "10px 14px",
                  fontSize: 13.5,
                  color: msg.content ? "#fafafa" : "#52525b",
                  lineHeight: 1.65,
                  fontFamily: "DM Sans, sans-serif",
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                }}
              >
                {msg.content || (msg.role === "assistant" && loading ? (
                  <span style={{ color: "#52525b" }}>Thinking…</span>
                ) : "")}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input */}
      <form
        onSubmit={onSubmit}
        style={{
          padding: "14px 24px 18px",
          borderTop: "1px solid #1c1c1f",
          background: "#0d0d0f",
          flexShrink: 0,
        }}
      >
        <div style={{ maxWidth: 680, margin: "0 auto", display: "flex", gap: 8, alignItems: "flex-end" }}>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); }
            }}
            placeholder="Ask your co-founder..."
            rows={1}
            style={{
              flex: 1,
              background: "#18181b",
              border: "1px solid #27272a",
              borderRadius: 8,
              padding: "11px 14px",
              fontSize: 13.5,
              color: "#fafafa",
              fontFamily: "DM Sans, sans-serif",
              outline: "none",
              resize: "none",
              lineHeight: 1.5,
            }}
            onFocus={(e) => ((e.target as HTMLElement).style.borderColor = "#e4ff4b55")}
            onBlur={(e) => ((e.target as HTMLElement).style.borderColor = "#27272a")}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            style={{
              width: 38,
              height: 38,
              background: loading || !input.trim() ? "#18181b" : "#e4ff4b",
              border: "none",
              borderRadius: 8,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: loading || !input.trim() ? "not-allowed" : "pointer",
              flexShrink: 0,
              transition: "background 0.12s",
            }}
          >
            <Send size={14} color={loading || !input.trim() ? "#52525b" : "#0a0a0b"} />
          </button>
        </div>
        <div style={{ maxWidth: 680, margin: "5px auto 0", fontSize: 11, color: "#3f3f46", textAlign: "center" }}>
          Enter to send · Shift+Enter for new line
        </div>
      </form>
    </div>
  );
}
