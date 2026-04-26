import { useEffect, useState } from "react";
import { Link } from "wouter";
import { AlertTriangle, TrendingUp, CheckSquare, ArrowRight, RefreshCw, Zap, Send } from "lucide-react";

interface Briefing {
  id: number;
  date: string;
  topRisk: string;
  topOpportunity: string;
  priorities: string;
  summary: string;
  sentAt: string | null;
}

interface StartupContext {
  name: string;
  founderName: string;
  stage: string;
  oneLiner: string;
}

interface Task {
  id: number;
  title: string;
  status: string;
  priority: string;
}

export default function Dashboard() {
  const [briefing, setBriefing] = useState<Briefing | null>(null);
  const [ctx, setCtx] = useState<StartupContext | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [b, c, t] = await Promise.all([
          fetch("/api/briefings/latest").then((r) => r.json()),
          fetch("/api/context").then((r) => r.json()),
          fetch("/api/tasks").then((r) => r.json()),
        ]);
        setBriefing(b);
        setCtx(c);
        setTasks(t);
      } catch {}
      setLoading(false);
    };
    load();
  }, []);

  const generateBriefing = async () => {
    setGenerating(true);
    try {
      const b = await fetch("/api/briefings/generate", { method: "POST" }).then((r) => r.json());
      setBriefing(b);
    } catch {}
    setGenerating(false);
  };

  const priorities = briefing?.priorities ? JSON.parse(briefing.priorities) : [];
  const openTasks = tasks.filter((t) => t.status !== "done");
  const doneTasks = tasks.filter((t) => t.status === "done");

  if (loading) {
    return (
      <div
        className="flex items-center justify-center h-full"
        style={{ color: "#52525b", fontSize: 13 }}
      >
        Loading...
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto" style={{ padding: "36px 40px" }}>
      {/* Header */}
      <div className="animate-fade-up stagger-1" style={{ marginBottom: 36 }}>
        <div style={{ fontSize: 11, color: "#52525b", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>
          {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
        </div>
        <h1 style={{ fontFamily: "Syne, sans-serif", fontSize: 26, fontWeight: 700, margin: 0, color: "#fafafa" }}>
          {ctx ? `Good morning, ${ctx.founderName.split(" ")[0]}.` : "Welcome back."}
        </h1>
        {ctx && (
          <p style={{ color: "#52525b", fontSize: 13, margin: "4px 0 0", fontFamily: "DM Sans, sans-serif" }}>
            {ctx.name} · {ctx.stage}
          </p>
        )}
      </div>

      {!ctx && (
        <div
          className="animate-fade-up stagger-2"
          style={{
            background: "#111113",
            border: "1px solid #e4ff4b44",
            borderRadius: 8,
            padding: 24,
            marginBottom: 24,
          }}
        >
          <div className="flex items-start gap-3">
            <Zap size={16} color="#e4ff4b" style={{ marginTop: 2 }} />
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#fafafa", marginBottom: 4 }}>
                Set up your startup context
              </div>
              <div style={{ fontSize: 13, color: "#a1a1aa", marginBottom: 12 }}>
                Your co-founder needs to know what you're building before it can help you.
              </div>
              <Link href="/setup">
                <button
                  style={{
                    background: "#e4ff4b",
                    color: "#0a0a0b",
                    border: "none",
                    borderRadius: 6,
                    padding: "8px 16px",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  Set up now <ArrowRight size={13} />
                </button>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Briefing */}
      <div className="animate-fade-up stagger-2" style={{ marginBottom: 24 }}>
        <div className="flex items-center justify-between" style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 11, color: "#52525b", letterSpacing: "0.1em", textTransform: "uppercase" }}>
            Morning Briefing
          </div>
          <button
            onClick={generateBriefing}
            disabled={generating || !ctx}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              background: "transparent",
              border: "1px solid #27272a",
              borderRadius: 6,
              padding: "5px 10px",
              fontSize: 11,
              color: generating ? "#52525b" : "#a1a1aa",
              cursor: ctx ? "pointer" : "not-allowed",
              fontFamily: "DM Sans, sans-serif",
            }}
          >
            {generating ? (
              <><RefreshCw size={11} style={{ animation: "spin 1s linear infinite" }} /> Generating...</>
            ) : (
              <><Send size={11} /> Generate & Send</>
            )}
          </button>
        </div>

        {briefing ? (
          <div>
            {/* Summary */}
            <div
              style={{
                background: "#111113",
                border: "1px solid #27272a",
                borderRadius: 8,
                padding: 20,
                marginBottom: 12,
                fontSize: 13.5,
                color: "#a1a1aa",
                lineHeight: 1.6,
              }}
            >
              {briefing.summary}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
              {/* Risk */}
              <div
                style={{
                  background: "#111113",
                  border: "1px solid #ef444430",
                  borderRadius: 8,
                  padding: 18,
                }}
              >
                <div className="flex items-center gap-2" style={{ marginBottom: 8 }}>
                  <AlertTriangle size={12} color="#ef4444" />
                  <span style={{ fontSize: 10, color: "#ef4444", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                    Top Risk
                  </span>
                </div>
                <p style={{ margin: 0, fontSize: 13, color: "#fafafa", lineHeight: 1.5 }}>
                  {briefing.topRisk}
                </p>
              </div>

              {/* Opportunity */}
              <div
                style={{
                  background: "#111113",
                  border: "1px solid #22c55e30",
                  borderRadius: 8,
                  padding: 18,
                }}
              >
                <div className="flex items-center gap-2" style={{ marginBottom: 8 }}>
                  <TrendingUp size={12} color="#22c55e" />
                  <span style={{ fontSize: 10, color: "#22c55e", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                    Top Opportunity
                  </span>
                </div>
                <p style={{ margin: 0, fontSize: 13, color: "#fafafa", lineHeight: 1.5 }}>
                  {briefing.topOpportunity}
                </p>
              </div>
            </div>

            {/* Priorities */}
            <div
              style={{
                background: "#111113",
                border: "1px solid #27272a",
                borderRadius: 8,
                padding: 18,
              }}
            >
              <div style={{ fontSize: 10, color: "#52525b", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>
                Today's Priorities
              </div>
              {priorities.map((p: string, i: number) => (
                <div key={i} className="flex items-start gap-3" style={{ marginBottom: i < priorities.length - 1 ? 10 : 0 }}>
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: "#e4ff4b",
                      minWidth: 18,
                      fontFamily: "JetBrains Mono, monospace",
                    }}
                  >
                    {i + 1}.
                  </span>
                  <span style={{ fontSize: 13, color: "#fafafa" }}>{p}</span>
                </div>
              ))}
            </div>

            {briefing.sentAt && (
              <div style={{ fontSize: 11, color: "#52525b", marginTop: 8, textAlign: "right" }}>
                Sent to email at {new Date(briefing.sentAt).toLocaleTimeString()}
              </div>
            )}
          </div>
        ) : (
          <div
            style={{
              background: "#111113",
              border: "1px dashed #27272a",
              borderRadius: 8,
              padding: 32,
              textAlign: "center",
            }}
          >
            <div style={{ color: "#52525b", fontSize: 13 }}>No briefing yet for today.</div>
            <div style={{ color: "#3f3f46", fontSize: 12, marginTop: 4 }}>
              Click "Generate & Send" to get your morning briefing.
            </div>
          </div>
        )}
      </div>

      {/* Quick stats */}
      <div className="animate-fade-up stagger-3" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 24 }}>
        {[
          { label: "Open Tasks", value: openTasks.length, color: "#a1a1aa" },
          { label: "Completed", value: doneTasks.length, color: "#22c55e" },
          { label: "Critical", value: openTasks.filter((t) => t.priority === "critical").length, color: "#ef4444" },
        ].map(({ label, value, color }) => (
          <div
            key={label}
            style={{
              background: "#111113",
              border: "1px solid #1c1c1f",
              borderRadius: 8,
              padding: "16px 20px",
            }}
          >
            <div style={{ fontSize: 24, fontWeight: 700, color, fontFamily: "Syne, sans-serif" }}>
              {value}
            </div>
            <div style={{ fontSize: 11, color: "#52525b", marginTop: 2, textTransform: "uppercase", letterSpacing: "0.08em" }}>
              {label}
            </div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="animate-fade-up stagger-4">
        <div style={{ fontSize: 11, color: "#52525b", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>
          Quick Actions
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
          {[
            { href: "/chat", label: "Ask co-founder", sub: "Strategy, research, drafts" },
            { href: "/roadmap", label: "View roadmap", sub: "Tasks & priorities" },
            { href: "/decisions", label: "Log decision", sub: "Journal your choices" },
          ].map(({ href, label, sub }) => (
            <Link key={href} href={href}>
              <div
                style={{
                  background: "#111113",
                  border: "1px solid #1c1c1f",
                  borderRadius: 8,
                  padding: "14px 16px",
                  cursor: "pointer",
                  transition: "border-color 0.15s ease",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = "#27272a";
                  (e.currentTarget as HTMLElement).style.background = "#18181b";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = "#1c1c1f";
                  (e.currentTarget as HTMLElement).style.background = "#111113";
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 500, color: "#fafafa", marginBottom: 2, fontFamily: "Syne, sans-serif" }}>
                  {label}
                </div>
                <div style={{ fontSize: 11, color: "#52525b" }}>{sub}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
