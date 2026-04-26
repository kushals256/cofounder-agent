import { useState, useMemo } from "react";
import { RefreshCw, Zap } from "lucide-react";
import { useChat, Chat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";

export default function Weekly() {
  const [triggered, setTriggered] = useState(false);

  const chat = useMemo(
    () => new Chat({ transport: new DefaultChatTransport({ url: "/api/agent/chat" }) }),
    []
  );

  const { messages, handleSubmit, status, setInput, input, handleInputChange } = useChat({ chat });

  const isLoading = status === "streaming" || status === "submitted";

  const generateReview = () => {
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - 6);
    const weekOf = `${weekStart.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${today.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;

    const prompt = `Run a full weekly review and retrospective for the week of ${weekOf}. Use the weeklyReview tool to pull data, then give me:
1. What we shipped / accomplished
2. What slipped and why
3. Top 3 decisions made this week
4. Key metrics movement
5. What to carry into next week
6. One honest co-founder observation about our trajectory

Be direct and sharp. This is a real retrospective, not a feel-good summary.`;

    setInput(prompt);
    setTriggered(true);
    // Trigger submit after state update
    setTimeout(() => {
      const form = document.getElementById("weekly-form") as HTMLFormElement;
      if (form) form.requestSubmit();
    }, 50);
  };

  const assistantMessages = messages.filter((m) => m.role === "assistant");
  const latestReview = assistantMessages[assistantMessages.length - 1];

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div
        style={{
          padding: "18px 28px",
          borderBottom: "1px solid #1c1c1f",
          background: "#0d0d0f",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexShrink: 0,
        }}
      >
        <div>
          <h1 style={{ fontFamily: "Syne, sans-serif", fontSize: 18, fontWeight: 700, margin: 0, color: "#fafafa" }}>
            Weekly Review
          </h1>
          <div style={{ fontSize: 12, color: "#52525b", marginTop: 2 }}>
            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
          </div>
        </div>
        <button
          onClick={generateReview}
          disabled={isLoading}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: isLoading ? "#18181b" : "#e4ff4b",
            border: "none",
            borderRadius: 6,
            padding: "8px 14px",
            fontSize: 13,
            fontWeight: 600,
            color: isLoading ? "#52525b" : "#0a0a0b",
            cursor: isLoading ? "not-allowed" : "pointer",
            fontFamily: "DM Sans, sans-serif",
          }}
        >
          <RefreshCw size={14} style={isLoading ? { animation: "spin 1s linear infinite" } : {}} />
          {isLoading ? "Generating..." : "Run Weekly Review"}
        </button>
      </div>

      {/* Hidden form for programmatic submit */}
      <form id="weekly-form" onSubmit={handleSubmit} style={{ display: "none" }}>
        <input value={input} onChange={handleInputChange} />
        <button type="submit" />
      </form>

      <div className="flex-1 overflow-y-auto" style={{ padding: 28 }}>
        {!triggered && !latestReview && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", textAlign: "center" }}>
            <div
              style={{
                width: 48,
                height: 48,
                background: "#111113",
                border: "1px solid #27272a",
                borderRadius: 10,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 16,
              }}
            >
              <RefreshCw size={20} color="#52525b" />
            </div>
            <div style={{ fontSize: 16, fontWeight: 600, color: "#fafafa", fontFamily: "Syne, sans-serif", marginBottom: 8 }}>
              No review yet
            </div>
            <div style={{ fontSize: 13, color: "#52525b", maxWidth: 320, lineHeight: 1.6 }}>
              Run your weekly review to get a structured retrospective of what happened, what slipped, and what to carry forward.
            </div>
          </div>
        )}

        {isLoading && !latestReview && (
          <div className="flex flex-col gap-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                style={{
                  background: "#111113",
                  border: "1px solid #1c1c1f",
                  borderRadius: 8,
                  padding: 20,
                  height: 60,
                  opacity: 0.6,
                }}
              />
            ))}
          </div>
        )}

        {latestReview && (
          <div className="animate-fade-up" style={{ maxWidth: 760 }}>
            <div style={{ background: "#111113", border: "1px solid #1c1c1f", borderRadius: 8, padding: "24px 28px" }}>
              <div className="flex items-center gap-2" style={{ marginBottom: 20 }}>
                <div style={{ width: 24, height: 24, background: "#e4ff4b", borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Zap size={12} color="#0a0a0b" strokeWidth={2.5} />
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#fafafa", fontFamily: "Syne, sans-serif" }}>
                  Co-Founder Weekly Review
                </div>
                <div style={{ fontSize: 11, color: "#52525b", marginLeft: "auto" }}>
                  {new Date().toLocaleDateString()}
                </div>
              </div>
              <div style={{ fontSize: 14, color: "#a1a1aa", lineHeight: 1.75, whiteSpace: "pre-wrap", fontFamily: "DM Sans, sans-serif" }}>
                {latestReview.parts
                  ?.filter((p: any) => p.type === "text")
                  .map((p: any) => p.text)
                  .join("")}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
