import { drizzle } from "drizzle-orm/d1";
import { desc } from "drizzle-orm";
import { startupContext, metrics, tasks, briefings } from "./database/schema";
import { sendEmail } from "@runablehq/website-runtime/server";
import { createOpenAI } from "@ai-sdk/openai";
import { generateText } from "ai";

export async function handleScheduled(env: {
  DB: D1Database;
  AI_GATEWAY_BASE_URL: string;
  AI_GATEWAY_API_KEY: string;
  RUNABLE_URL: string;
  FOUNDER_EMAIL: string;
  OPENAI_API_KEY: string;
}) {
  const db = drizzle(env.DB);

  const [ctx] = await db.select().from(startupContext).limit(1);
  if (!ctx) return; // No context set, skip

  const recentMetrics = await db.select().from(metrics).orderBy(desc(metrics.recordedAt)).limit(10);
  const openTasks = await db.select().from(tasks).limit(20);

  const openai = createOpenAI({
    baseURL: env.AI_GATEWAY_BASE_URL,
    apiKey: env.AI_GATEWAY_API_KEY,
  });

  const prompt = `You are an Async Co-Founder generating a morning briefing for the founder of "${ctx.name}".

Startup: ${ctx.name}
Stage: ${ctx.stage}
One-liner: ${ctx.oneLiner}
Goals: ${ctx.goals}
Target customer: ${ctx.targetCustomer ?? "Not specified"}
Competitors: ${ctx.competitors ?? "Not specified"}

Recent metrics:
${recentMetrics.map((m) => `- ${m.name}: ${m.value}${m.unit ?? ""}`).join("\n") || "No metrics logged yet"}

Open tasks:
${openTasks.filter((t) => t.status !== "done").map((t) => `- [${t.priority}] ${t.title}`).join("\n") || "No open tasks"}

Today is ${new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}.

Generate a tight morning briefing:
1. TOP RISK today
2. TOP OPPORTUNITY today
3. PRIORITIES: exactly 3 things to focus on
4. SUMMARY: 2-3 sentences, sharp and direct

Respond in this exact JSON format:
{"topRisk":"...","topOpportunity":"...","priorities":["...","...","..."],"summary":"..."}`;

  const result = await generateText({
    model: openai.chat("openai/gpt-5-mini"),
    prompt,
  });

  let parsed: { topRisk: string; topOpportunity: string; priorities: string[]; summary: string };
  try {
    const match = result.text.match(/\{[\s\S]*\}/);
    parsed = JSON.parse(match?.[0] ?? result.text);
  } catch {
    return;
  }

  const today = new Date().toISOString().split("T")[0];

  await db.insert(briefings).values({
    date: today,
    topRisk: parsed.topRisk,
    topOpportunity: parsed.topOpportunity,
    priorities: JSON.stringify(parsed.priorities),
    summary: parsed.summary,
    sentAt: new Date(),
  });

  const html = `
<!DOCTYPE html>
<html>
<body style="background:#0a0a0b;color:#fafafa;font-family:'-apple-system',sans-serif;padding:40px 20px;max-width:600px;margin:0 auto;">
  <div style="margin-bottom:28px;">
    <div style="font-size:11px;color:#52525b;letter-spacing:0.1em;text-transform:uppercase;margin-bottom:6px;">
      MORNING BRIEFING · ${new Date().toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"})}
    </div>
    <h1 style="font-size:22px;font-weight:700;margin:0;color:#fafafa;">${ctx.name}</h1>
  </div>

  <div style="background:#111113;border:1px solid #27272a;border-radius:8px;padding:20px;margin-bottom:12px;">
    <div style="font-size:10px;color:#52525b;letter-spacing:0.1em;text-transform:uppercase;margin-bottom:8px;">SUMMARY</div>
    <p style="margin:0;color:#a1a1aa;line-height:1.65;font-size:14px;">${parsed.summary}</p>
  </div>

  <div style="background:#111113;border:1px solid #ef444430;border-radius:8px;padding:20px;margin-bottom:12px;">
    <div style="font-size:10px;color:#ef4444;letter-spacing:0.1em;text-transform:uppercase;margin-bottom:8px;">⚠ TOP RISK</div>
    <p style="margin:0;color:#fafafa;font-weight:500;font-size:14px;">${parsed.topRisk}</p>
  </div>

  <div style="background:#111113;border:1px solid #22c55e30;border-radius:8px;padding:20px;margin-bottom:12px;">
    <div style="font-size:10px;color:#22c55e;letter-spacing:0.1em;text-transform:uppercase;margin-bottom:8px;">↑ TOP OPPORTUNITY</div>
    <p style="margin:0;color:#fafafa;font-weight:500;font-size:14px;">${parsed.topOpportunity}</p>
  </div>

  <div style="background:#111113;border:1px solid #27272a;border-radius:8px;padding:20px;">
    <div style="font-size:10px;color:#52525b;letter-spacing:0.1em;text-transform:uppercase;margin-bottom:14px;">TODAY'S PRIORITIES</div>
    ${parsed.priorities.map((p, i) => `
    <div style="display:flex;gap:12px;margin-bottom:${i < 2 ? "10px" : "0"};">
      <span style="color:#e4ff4b;font-weight:700;min-width:18px;font-size:13px;">${i + 1}.</span>
      <span style="color:#fafafa;font-size:14px;">${p}</span>
    </div>`).join("")}
  </div>

  <div style="margin-top:28px;padding:16px;background:#111113;border:1px solid #1c1c1f;border-radius:8px;font-size:12px;color:#52525b;text-align:center;line-height:1.6;">
    Reply to this email with decisions, questions, or tasks.<br>Your co-founder will act on it and reply back.
  </div>
</body>
</html>`;

  await sendEmail({
    url: env.RUNABLE_URL,
    to: env.FOUNDER_EMAIL,
    subject: `☀️ Morning Briefing — ${ctx.name} · ${today}`,
    html,
  });
}
