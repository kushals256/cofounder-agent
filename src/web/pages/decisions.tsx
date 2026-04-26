import { useEffect, useState } from "react";
import { Plus, ChevronDown, ChevronRight, Trash2 } from "lucide-react";

interface Decision {
  id: number;
  title: string;
  context: string;
  decision: string;
  reasoning: string;
  alternatives: string | null;
  outcome: string | null;
  createdAt: string;
}

export default function Decisions() {
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({
    title: "",
    context: "",
    decision: "",
    reasoning: "",
    alternatives: "",
  });

  const load = async () => {
    const rows = await fetch("/api/decisions").then((r) => r.json());
    setDecisions(rows);
  };

  useEffect(() => { load(); }, []);

  const toggle = (id: number) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const submit = async () => {
    if (!form.title || !form.decision || !form.reasoning) return;
    await fetch("/api/decisions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({ title: "", context: "", decision: "", reasoning: "", alternatives: "" });
    setAdding(false);
    load();
  };

  const remove = async (id: number) => {
    await fetch(`/api/decisions/${id}`, { method: "DELETE" });
    setDecisions((prev) => prev.filter((d) => d.id !== id));
  };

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
        }}
      >
        <div>
          <h1 style={{ fontFamily: "Syne, sans-serif", fontSize: 18, fontWeight: 700, margin: 0, color: "#fafafa" }}>
            Decision Journal
          </h1>
          <div style={{ fontSize: 12, color: "#52525b", marginTop: 2 }}>
            {decisions.length} decisions logged
          </div>
        </div>
        <button
          onClick={() => setAdding(!adding)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: "#e4ff4b",
            border: "none",
            borderRadius: 6,
            padding: "8px 14px",
            fontSize: 13,
            fontWeight: 600,
            color: "#0a0a0b",
            cursor: "pointer",
            fontFamily: "DM Sans, sans-serif",
          }}
        >
          <Plus size={14} /> Log Decision
        </button>
      </div>

      <div className="flex-1 overflow-y-auto" style={{ padding: 28 }}>
        {/* Add Form */}
        {adding && (
          <div
            className="animate-fade-up"
            style={{
              background: "#111113",
              border: "1px solid #e4ff4b33",
              borderRadius: 8,
              padding: 24,
              marginBottom: 20,
            }}
          >
            <div style={{ fontFamily: "Syne, sans-serif", fontSize: 14, fontWeight: 600, color: "#fafafa", marginBottom: 16 }}>
              Log a Decision
            </div>
            <div style={{ display: "grid", gap: 12 }}>
              {[
                { key: "title", label: "Decision title *", placeholder: "e.g. Going B2B over B2C" },
                { key: "context", label: "Context", placeholder: "What situation led to this decision?" },
                { key: "decision", label: "What was decided *", placeholder: "The actual decision made" },
                { key: "reasoning", label: "Reasoning *", placeholder: "Why? What data or logic drove this?" },
                { key: "alternatives", label: "Alternatives considered", placeholder: "What else did you consider?" },
              ].map(({ key, label, placeholder }) => (
                <div key={key}>
                  <label style={{ fontSize: 11, color: "#52525b", display: "block", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    {label}
                  </label>
                  <textarea
                    value={(form as any)[key]}
                    onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))}
                    placeholder={placeholder}
                    rows={2}
                    style={{
                      width: "100%",
                      background: "#18181b",
                      border: "1px solid #27272a",
                      borderRadius: 6,
                      padding: "10px 12px",
                      fontSize: 13,
                      color: "#fafafa",
                      fontFamily: "DM Sans, sans-serif",
                      outline: "none",
                      resize: "vertical",
                    }}
                  />
                </div>
              ))}
            </div>
            <div className="flex gap-3" style={{ marginTop: 16 }}>
              <button
                onClick={submit}
                style={{
                  background: "#e4ff4b",
                  border: "none",
                  borderRadius: 6,
                  padding: "9px 18px",
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#0a0a0b",
                  cursor: "pointer",
                  fontFamily: "DM Sans, sans-serif",
                }}
              >
                Save Decision
              </button>
              <button
                onClick={() => setAdding(false)}
                style={{
                  background: "transparent",
                  border: "1px solid #27272a",
                  borderRadius: 6,
                  padding: "9px 14px",
                  fontSize: 13,
                  color: "#a1a1aa",
                  cursor: "pointer",
                  fontFamily: "DM Sans, sans-serif",
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* List */}
        {decisions.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "60px 0",
              color: "#3f3f46",
              fontSize: 13,
            }}
          >
            No decisions logged yet. Log your first one.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {decisions.map((d) => {
              const isOpen = expanded.has(d.id);
              return (
                <div
                  key={d.id}
                  className="animate-fade-up"
                  style={{
                    background: "#111113",
                    border: "1px solid #1c1c1f",
                    borderRadius: 8,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      padding: "14px 18px",
                      cursor: "pointer",
                    }}
                    onClick={() => toggle(d.id)}
                  >
                    <div style={{ color: "#52525b" }}>
                      {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 500, color: "#fafafa", fontFamily: "Syne, sans-serif" }}>
                        {d.title}
                      </div>
                      <div style={{ fontSize: 11, color: "#52525b", marginTop: 2 }}>
                        {new Date(d.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </div>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); remove(d.id); }}
                      style={{
                        background: "transparent",
                        border: "none",
                        color: "#3f3f46",
                        cursor: "pointer",
                        padding: 4,
                      }}
                      onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = "#ef4444")}
                      onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = "#3f3f46")}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  {isOpen && (
                    <div style={{ borderTop: "1px solid #1c1c1f", padding: "16px 18px", display: "grid", gap: 14 }}>
                      {[
                        { label: "Context", value: d.context },
                        { label: "Decision", value: d.decision, highlight: true },
                        { label: "Reasoning", value: d.reasoning },
                        d.alternatives ? { label: "Alternatives considered", value: d.alternatives } : null,
                        d.outcome ? { label: "Outcome", value: d.outcome } : null,
                      ]
                        .filter(Boolean)
                        .map((item: any) => (
                          <div key={item.label}>
                            <div style={{ fontSize: 10, color: "#52525b", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>
                              {item.label}
                            </div>
                            <p
                              style={{
                                margin: 0,
                                fontSize: 13,
                                color: item.highlight ? "#fafafa" : "#a1a1aa",
                                lineHeight: 1.6,
                                fontWeight: item.highlight ? 500 : 400,
                              }}
                            >
                              {item.value}
                            </p>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
