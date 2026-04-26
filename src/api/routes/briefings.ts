import { Hono } from "hono";
import { drizzle } from "drizzle-orm/d1";
import { briefings, startupContext, metrics, tasks } from "../database/schema";
import { env } from "cloudflare:workers";
import { desc } from "drizzle-orm";
import { sendEmail } from "@runablehq/website-runtime/server";
import { createOpenAI } from "@ai-sdk/openai";
import { generateText } from "ai";

const router = new Hono();

router.get("/", async (c) => {
  const db = drizzle(env.DB);
  const rows = await db.select().from(briefings).orderBy(desc(briefings.createdAt)).limit(10);
  return c.json(rows);
});

router.get("/latest", async (c) => {
  const db = drizzle(env.DB);
  const [latest] = await db.select().from(briefings).orderBy(desc(briefings.createdAt)).limit(1);
  return c.json(latest ?? null);
});

router.post("/generate", async (c) => {
  const db = drizzle(env.DB);

  // Gather context
  const [ctx] = await db.select().from(startupContext).limit(1);
  const recentMetrics = await db.select().from(metrics).orderBy(desc(metrics.recordedAt)).limit(10);
  const openTasks = await db.select().from(tasks).limit(20);

  if (!ctx) {
    return c.json({ error: "No startup context found. Set up your startup first." }, 400);
  }

  const openai = createOpenAI({
    baseURL: env.AI_GATEWAY_BASE_URL,
    apiKey: env.AI_GATEWAY_API_KEY,
  });

  const prompt = `
You are an async co-founder generating a morning briefing for the founder of "${ctx.name}".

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

Generate a tight morning briefing with:
1. TOP RISK: The single biggest risk facing the startup today
2. TOP OPPORTUNITY: The single biggest opportunity to capitalize on today
3. PRIORITIES: Exactly 3 things to focus on today (numbered list)
4. SUMMARY: A 2-3 sentence executive summary

Be direct. No fluff. Think like a co-founder who's read everything and has a strong opinion.

Respond in this exact JSON format:
{
  "topRisk": "...",
  "topOpportunity": "...",
  "priorities": ["...", "...", "..."],
  "summary": "..."
}
`;

  const result = await generateText({
    model: openai.chat("openai/gpt-5-mini"),
    prompt,
  });

  let parsed: { topRisk: string; topOpportunity: string; priorities: string[]; summary: string };
  try {
    const jsonMatch = result.text.match(/\{[\s\S]*\}/);
    parsed = JSON.parse(jsonMatch?.[0] ?? result.text);
  } catch {
    return c.json({ error: "Failed to parse briefing" }, 500);
  }

  const today = new Date().toISOString().split("T")[0];

  const [briefing] = await db
    .insert(briefings)
    .values({
      date: today,
      topRisk: parsed.topRisk,
      topOpportunity: parsed.topOpportunity,
      priorities: JSON.stringify(parsed.priorities),
      summary: parsed.summary,
    })
    .returning();

  // Send email
  const emailHtml = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="background:#0a0a0b;color:#fafafa;font-family:'-apple-system',sans-serif;padding:40px 20px;max-width:600px;margin:0 auto;">
  <div style="margin-bottom:32px;">
    <div style="font-size:11px;color:#52525b;letter-spacing:0.1em;text-transform:uppercase;margin-bottom:8px;">MORNING BRIEFING · ${new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</div>
    <h1 style="font-size:24px;font-weight:700;margin:0;color:#fafafa;">${ctx.name}</h1>
  </div>

  <div style="background:#111113;border:1px solid #27272a;border-radius:8px;padding:24px;margin-bottom:16px;">
    <div style="font-size:11px;color:#52525b;letter-spacing:0.1em;text-transform:uppercase;margin-bottom:8px;">SUMMARY</div>
    <p style="margin:0;color:#a1a1aa;line-height:1.6;">${parsed.summary}</p>
  </div>

  <div style="background:#111113;border:1px solid #ef4444;border-radius:8px;padding:24px;margin-bottom:16px;">
    <div style="font-size:11px;color:#ef4444;letter-spacing:0.1em;text-transform:uppercase;margin-bottom:8px;">TOP RISK</div>
    <p style="margin:0;color:#fafafa;font-weight:500;">${parsed.topRisk}</p>
  </div>

  <div style="background:#111113;border:1px solid #22c55e;border-radius:8px;padding:24px;margin-bottom:16px;">
    <div style="font-size:11px;color:#22c55e;letter-spacing:0.1em;text-transform:uppercase;margin-bottom:8px;">TOP OPPORTUNITY</div>
    <p style="margin:0;color:#fafafa;font-weight:500;">${parsed.topOpportunity}</p>
  </div>

  <div style="background:#111113;border:1px solid #27272a;border-radius:8px;padding:24px;">
    <div style="font-size:11px;color:#52525b;letter-spacing:0.1em;text-transform:uppercase;margin-bottom:16px;">TODAY'S PRIORITIES</div>
    ${parsed.priorities.map((p, i) => `<div style="margin-bottom:12px;display:flex;gap:12px;"><span style="color:#e4ff4b;font-weight:700;min-width:20px;">${i + 1}.</span><span style="color:#fafafa;">${p}</span></div>`).join("")}
  </div>

  <div style="margin-top:32px;font-size:12px;color:#52525b;text-align:center;">
    Reply to this email to respond to your co-founder agent.
  </div>
</body>
</html>`;

  await sendEmail({
    url: env.RUNABLE_URL,
    to: env.FOUNDER_EMAIL,
    subject: `☀️ Morning Briefing — ${ctx.name} · ${today}`,
    html: emailHtml,
  });

  await db
    .update(briefings)
    .set({ sentAt: new Date() });

  return c.json(briefing);
});

export { router as briefingsRoutes };
