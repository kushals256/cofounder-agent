import { useEffect, useState } from "react";
import { Plus, Trash2, TrendingUp, TrendingDown } from "lucide-react";

interface Metric {
  id: number;
  name: string;
  value: number;
  unit: string | null;
  category: string;
  recordedAt: string;
}

const CATEGORIES = ["revenue", "growth", "engagement", "financial"];
const CATEGORY_COLORS: Record<string, string> = {
  revenue: "#22c55e",
  growth: "#e4ff4b",
  engagement: "#60a5fa",
  financial: "#f59e0b",
};

export default function Metrics() {
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: "", value: "", unit: "", category: "revenue" });

  const load = async () => {
    const rows = await fetch("/api/metrics").then((r) => r.json());
    setMetrics(rows);
  };

  useEffect(() => { load(); }, []);

  const submit = async () => {
    if (!form.name || !form.value) return;
    await fetch("/api/metrics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, value: parseFloat(form.value) }),
    });
    setForm({ name: "", value: "", unit: "", category: "revenue" });
    setAdding(false);
    load();
  };

  const remove = async (id: number) => {
    await fetch(`/api/metrics/${id}`, { method: "DELETE" });
    setMetrics((prev) => prev.filter((m) => m.id !== id));
  };

  // Group by name to show latest + trend
  const grouped = metrics.reduce<Record<string, Metric[]>>((acc, m) => {
    if (!acc[m.name]) acc[m.name] = [];
    acc[m.name].push(m);
    return acc;
  }, {});

  const latestByName = Object.entries(grouped).map(([name, entries]) => {
    const sorted = [...entries].sort(
      (a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime()
    );
    const latest = sorted[0];
    const prev = sorted[1];
    const trend = prev ? ((latest.value - prev.value) / Math.abs(prev.value)) * 100 : null;
    return { name, latest, trend, history: sorted };
  });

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
            Metrics
          </h1>
          <div style={{ fontSize: 12, color: "#52525b", marginTop: 2 }}>
            Track KPIs your co-founder monitors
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
          <Plus size={14} /> Add Metric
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
              padding: 20,
              marginBottom: 20,
              display: "flex",
              gap: 10,
              flexWrap: "wrap",
              alignItems: "flex-end",
            }}
          >
            <div>
              <label style={{ fontSize: 10, color: "#52525b", display: "block", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Metric Name *
              </label>
              <input
                autoFocus
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. MRR, Active Users"
                style={{
                  background: "#18181b",
                  border: "1px solid #27272a",
                  borderRadius: 6,
                  padding: "8px 12px",
                  fontSize: 13,
                  color: "#fafafa",
                  fontFamily: "DM Sans, sans-serif",
                  outline: "none",
                  width: 180,
                }}
              />
            </div>
            <div>
              <label style={{ fontSize: 10, color: "#52525b", display: "block", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Value *
              </label>
              <input
                value={form.value}
                onChange={(e) => setForm((p) => ({ ...p, value: e.target.value }))}
                placeholder="e.g. 4500"
                type="number"
                style={{
                  background: "#18181b",
                  border: "1px solid #27272a",
                  borderRadius: 6,
                  padding: "8px 12px",
                  fontSize: 13,
                  color: "#fafafa",
                  fontFamily: "DM Sans, sans-serif",
                  outline: "none",
                  width: 120,
                }}
              />
            </div>
            <div>
              <label style={{ fontSize: 10, color: "#52525b", display: "block", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Unit
              </label>
              <input
                value={form.unit}
                onChange={(e) => setForm((p) => ({ ...p, unit: e.target.value }))}
                placeholder="$ % users"
                style={{
                  background: "#18181b",
                  border: "1px solid #27272a",
                  borderRadius: 6,
                  padding: "8px 12px",
                  fontSize: 13,
                  color: "#fafafa",
                  fontFamily: "DM Sans, sans-serif",
                  outline: "none",
                  width: 80,
                }}
              />
            </div>
            <div>
              <label style={{ fontSize: 10, color: "#52525b", display: "block", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                style={{
                  background: "#18181b",
                  border: "1px solid #27272a",
                  borderRadius: 6,
                  padding: "8px 10px",
                  fontSize: 12,
                  color: "#a1a1aa",
                  fontFamily: "DM Sans, sans-serif",
                  outline: "none",
                }}
              >
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <button
              onClick={submit}
              style={{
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
              Save
            </button>
            <button
              onClick={() => setAdding(false)}
              style={{
                background: "transparent",
                border: "1px solid #27272a",
                borderRadius: 6,
                padding: "8px 12px",
                fontSize: 13,
                color: "#a1a1aa",
                cursor: "pointer",
                fontFamily: "DM Sans, sans-serif",
              }}
            >
              Cancel
            </button>
          </div>
        )}

        {/* Metric Cards */}
        {latestByName.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 0", color: "#3f3f46", fontSize: 13 }}>
            No metrics yet. Add your first KPI above.
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 16 }}>
            {latestByName.map(({ name, latest, trend }) => (
              <div
                key={name}
                className="animate-fade-up"
                style={{
                  background: "#111113",
                  border: "1px solid #1c1c1f",
                  borderRadius: 8,
                  padding: 20,
                }}
              >
                <div className="flex items-center justify-between" style={{ marginBottom: 12 }}>
                  <div
                    style={{
                      fontSize: 10,
                      color: CATEGORY_COLORS[latest.category] ?? "#a1a1aa",
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                    }}
                  >
                    {latest.category}
                  </div>
                  <button
                    onClick={() => remove(latest.id)}
                    style={{
                      background: "transparent",
                      border: "none",
                      color: "#3f3f46",
                      cursor: "pointer",
                      padding: 2,
                    }}
                    onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = "#ef4444")}
                    onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = "#3f3f46")}
                  >
                    <Trash2 size={11} />
                  </button>
                </div>

                <div style={{ fontSize: 28, fontWeight: 700, color: "#fafafa", fontFamily: "Syne, sans-serif", lineHeight: 1 }}>
                  {latest.unit === "$" || latest.unit === "USD" ? "$" : ""}
                  {latest.value.toLocaleString()}
                  {latest.unit && latest.unit !== "$" && latest.unit !== "USD" ? (
                    <span style={{ fontSize: 14, color: "#52525b", fontWeight: 400, marginLeft: 2 }}>{latest.unit}</span>
                  ) : null}
                </div>

                <div style={{ marginTop: 6, fontSize: 13, color: "#a1a1aa" }}>{name}</div>

                {trend !== null && (
                  <div
                    className="flex items-center gap-1"
                    style={{ marginTop: 10, fontSize: 12, color: trend >= 0 ? "#22c55e" : "#ef4444" }}
                  >
                    {trend >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                    {Math.abs(trend).toFixed(1)}% vs last entry
                  </div>
                )}

                <div style={{ marginTop: 6, fontSize: 10, color: "#3f3f46" }}>
                  Updated {new Date(latest.recordedAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* All entries table */}
        {metrics.length > 0 && (
          <div style={{ marginTop: 32 }}>
            <div style={{ fontSize: 11, color: "#52525b", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>
              All Entries
            </div>
            <div style={{ background: "#111113", border: "1px solid #1c1c1f", borderRadius: 8, overflow: "hidden" }}>
              {metrics.map((m, i) => (
                <div
                  key={m.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    padding: "10px 16px",
                    borderBottom: i < metrics.length - 1 ? "1px solid #1c1c1f" : "none",
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      background: CATEGORY_COLORS[m.category] ?? "#a1a1aa",
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ flex: 1, fontSize: 13, color: "#fafafa" }}>{m.name}</div>
                  <div style={{ fontSize: 13, fontFamily: "JetBrains Mono, monospace", color: "#e4ff4b" }}>
                    {m.value.toLocaleString()}{m.unit ?? ""}
                  </div>
                  <div style={{ fontSize: 11, color: "#52525b", minWidth: 80, textAlign: "right" }}>
                    {new Date(m.recordedAt).toLocaleDateString()}
                  </div>
                  <button
                    onClick={() => remove(m.id)}
                    style={{ background: "transparent", border: "none", color: "#3f3f46", cursor: "pointer" }}
                    onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = "#ef4444")}
                    onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = "#3f3f46")}
                  >
                    <Trash2 size={11} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
