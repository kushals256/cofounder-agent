import { useEffect, useState } from "react";
import { CheckCircle, Zap, Copy, Check } from "lucide-react";

const STAGES = ["idea", "mvp", "growth", "scale"];

export default function Setup() {
  const [form, setForm] = useState({
    name: "",
    oneLiner: "",
    stage: "mvp",
    goals: "",
    founderName: "",
    founderEmail: "skushal.mys@gmail.com",
    targetCustomer: "",
    competitors: "",
  });
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  const webhookUrl = `${window.location.origin}/api/email/inbound`;

  useEffect(() => {
    fetch("/api/context")
      .then((r) => r.json())
      .then((ctx) => { if (ctx) setForm((p) => ({ ...p, ...ctx })); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    await fetch("/api/context", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const copyWebhook = () => {
    navigator.clipboard.writeText(webhookUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return <div style={{ padding: 40, color: "#52525b", fontSize: 13 }}>Loading...</div>;

  const fields = [
    { key: "founderName", label: "Your Name", placeholder: "e.g. Kushal", type: "input", required: true },
    { key: "founderEmail", label: "Your Email", placeholder: "Where briefings are sent", type: "input", required: true },
    { key: "name", label: "Startup Name", placeholder: "e.g. Acme Inc.", type: "input", required: true },
    { key: "oneLiner", label: "One-liner", placeholder: "What do you do in one sentence?", type: "input", required: true },
    { key: "goals", label: "Current Goals", placeholder: "e.g. Get to $10K MRR, close seed round, hire first engineer", type: "textarea", required: true },
    { key: "targetCustomer", label: "Target Customer", placeholder: "Who exactly are you building for?", type: "textarea" },
    { key: "competitors", label: "Main Competitors", placeholder: "List the key competitors your co-founder should know about", type: "textarea" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div style={{ padding: "18px 28px", borderBottom: "1px solid #1c1c1f", background: "#0d0d0f", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
        <div>
          <h1 style={{ fontFamily: "Syne, sans-serif", fontSize: 18, fontWeight: 700, margin: 0, color: "#fafafa" }}>Startup Setup</h1>
          <div style={{ fontSize: 12, color: "#52525b", marginTop: 2 }}>Your co-founder reads this before every interaction</div>
        </div>
        <button
          onClick={save}
          disabled={saving}
          style={{ display: "flex", alignItems: "center", gap: 6, background: saved ? "#22c55e" : "#e4ff4b", border: "none", borderRadius: 6, padding: "8px 16px", fontSize: 13, fontWeight: 600, color: "#0a0a0b", cursor: saving ? "not-allowed" : "pointer", fontFamily: "DM Sans, sans-serif", transition: "background 0.2s" }}
        >
          {saved ? <><CheckCircle size={14} /> Saved</> : saving ? "Saving..." : <><Zap size={14} /> Save Context</>}
        </button>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "28px" }}>
        <div style={{ maxWidth: 680 }}>

          {/* Autonomous agent status */}
          <div style={{ background: "#111113", border: "1px solid #e4ff4b22", borderRadius: 8, padding: 20, marginBottom: 28 }}>
            <div style={{ fontSize: 11, color: "#52525b", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>Agent Autonomy</div>
            <div style={{ display: "grid", gap: 10 }}>

              {/* Cron */}
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#22c55e", boxShadow: "0 0 6px #22c55e88", flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 13, color: "#fafafa", fontWeight: 500 }}>Morning briefing — every day at 8:00 AM UTC</div>
                  <div style={{ fontSize: 11, color: "#52525b", marginTop: 1 }}>Cron active on Cloudflare Workers · auto-emails you daily</div>
                </div>
              </div>

              {/* Inbound webhook */}
              <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#f59e0b", boxShadow: "0 0 6px #f59e0b88", flexShrink: 0, marginTop: 4 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, color: "#fafafa", fontWeight: 500 }}>Email reply loop — needs setup</div>
                  <div style={{ fontSize: 11, color: "#52525b", marginTop: 1, marginBottom: 8 }}>
                    Point your email provider's inbound webhook here. Supports Postmark, Sendgrid, Mailgun, Cloudflare Email Routing.
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ flex: 1, background: "#0a0a0b", border: "1px solid #27272a", borderRadius: 6, padding: "8px 12px", fontSize: 12, color: "#a1a1aa", fontFamily: "JetBrains Mono, monospace", wordBreak: "break-all" }}>
                      {webhookUrl}
                    </div>
                    <button
                      onClick={copyWebhook}
                      style={{ background: copied ? "#22c55e22" : "#18181b", border: `1px solid ${copied ? "#22c55e" : "#27272a"}`, borderRadius: 6, padding: "8px 10px", cursor: "pointer", display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: copied ? "#22c55e" : "#a1a1aa", whiteSpace: "nowrap", fontFamily: "DM Sans, sans-serif" }}
                    >
                      {copied ? <><Check size={11} /> Copied</> : <><Copy size={11} /> Copy</>}
                    </button>
                  </div>
                  <div style={{ fontSize: 11, color: "#3f3f46", marginTop: 6 }}>
                    How it works: you reply to a briefing email → your email provider POSTs the reply here → agent reads it, acts, and emails you back.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stage */}
          <div style={{ marginBottom: 24 }}>
            <label style={{ fontSize: 11, color: "#52525b", display: "block", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.08em" }}>Stage *</label>
            <div style={{ display: "flex", gap: 8 }}>
              {STAGES.map((s) => (
                <button key={s} onClick={() => setForm((p) => ({ ...p, stage: s }))}
                  style={{ padding: "8px 16px", borderRadius: 6, border: `1px solid ${form.stage === s ? "#e4ff4b" : "#27272a"}`, background: form.stage === s ? "#e4ff4b11" : "#111113", color: form.stage === s ? "#e4ff4b" : "#52525b", fontSize: 12, fontWeight: form.stage === s ? 600 : 400, cursor: "pointer", textTransform: "capitalize", fontFamily: "DM Sans, sans-serif" }}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          {fields.map(({ key, label, placeholder, type, required }) => (
            <div key={key} style={{ marginBottom: 20 }}>
              <label style={{ fontSize: 11, color: "#52525b", display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                {label} {required && <span style={{ color: "#e4ff4b" }}>*</span>}
              </label>
              {type === "textarea" ? (
                <textarea value={(form as any)[key]} onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))}
                  placeholder={placeholder} rows={3}
                  style={{ width: "100%", background: "#111113", border: "1px solid #27272a", borderRadius: 6, padding: "10px 14px", fontSize: 13.5, color: "#fafafa", fontFamily: "DM Sans, sans-serif", outline: "none", resize: "vertical", lineHeight: 1.6 }}
                  onFocus={(e) => ((e.target as HTMLElement).style.borderColor = "#e4ff4b44")}
                  onBlur={(e) => ((e.target as HTMLElement).style.borderColor = "#27272a")} />
              ) : (
                <input value={(form as any)[key]} onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))}
                  placeholder={placeholder}
                  style={{ width: "100%", background: "#111113", border: "1px solid #27272a", borderRadius: 6, padding: "10px 14px", fontSize: 13.5, color: "#fafafa", fontFamily: "DM Sans, sans-serif", outline: "none" }}
                  onFocus={(e) => ((e.target as HTMLElement).style.borderColor = "#e4ff4b44")}
                  onBlur={(e) => ((e.target as HTMLElement).style.borderColor = "#27272a")} />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
