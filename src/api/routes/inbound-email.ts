import { Hono } from "hono";
import { env } from "cloudflare:workers";
import { createOpenAI } from "@ai-sdk/openai";
import { generateText } from "ai";
import { drizzle } from "drizzle-orm/d1";
import { startupContext, tasks, metrics, decisions } from "../database/schema";
import { desc } from "drizzle-orm";
import { sendEmail } from "@runablehq/website-runtime/server";
import { draftEmailTool } from "../agent/draft-email-tool";
import { writeOutreachTool } from "../agent/write-outreach-tool";
import { researchCompetitorTool } from "../agent/research-competitor-tool";
import { logDecisionTool } from "../agent/log-decision-tool";
import { updateTaskTool } from "../agent/update-task-tool";
import { generateInvestorUpdateTool } from "../agent/investor-update-tool";
import { marketResearchTool } from "../agent/market-research-tool";
import { weeklyReviewTool } from "../agent/weekly-review-tool";

const router = new Hono();

// POST /api/email/inbound
// Receives reply from founder, processes with agent, emails back
router.post("/inbound", async (c) => {
  const body = await c.req.json().catch(() => ({}));

  // Support Postmark, Sendgrid, or manual format
  const text: string =
    body.TextBody ?? body.text ?? body.plain ?? body.body ?? "";
  const from: string =
    body.From ?? body.from ?? body.sender ?? env.FOUNDER_EMAIL;

  if (!text.trim()) {
    return c.json({ ok: false, error: "No text body" }, 400);
  }

  // Strip quoted reply (everything after "---" or "> " lines or "On ... wrote:")
  const cleanText = text
    .split(/\n/)
    .filter((line) => !line.startsWith(">") && !line.match(/^On .+ wrote:/))
    .join("\n")
    .split(/\n---\n|\n__+\n/)[0]
    .trim();

  if (!cleanText) return c.json({ ok: false, error: "Empty after cleanup" }, 400);

  const db = drizzle(env.DB);
  const [ctx] = await db.select().from(startupContext).limit(1);
  const recentTasks = await db.select().from(tasks).orderBy(desc(tasks.updatedAt)).limit(10);
  const recentMetrics = await db.select().from(metrics).orderBy(desc(metrics.recordedAt)).limit(5);

  const contextBlock = ctx
    ? `Startup: ${ctx.name} (${ctx.stage}) — ${ctx.oneLiner}
Goals: ${ctx.goals}
Tasks: ${recentTasks.filter(t => t.status !== "done").map(t => `[${t.status}] ${t.title}`).join(", ") || "none"}
Metrics: ${recentMetrics.map(m => `${m.name}: ${m.value}${m.unit ?? ""}`).join(", ") || "none"}`
    : "No startup context set.";

  const system = `You are an Async Co-Founder. The founder just replied to your morning briefing email.
${contextBlock}

Read their reply, figure out what they need, and respond directly. 
- If they made a decision → acknowledge it and log it
- If they want you to draft something → draft it in full
- If they asked a question → answer it sharply
- If they gave you a task → confirm you've added it to the roadmap

Be brief. No fluff. This is async — they'll read it later.`;

  const openai = createOpenAI({
    baseURL: env.AI_GATEWAY_BASE_URL,
    apiKey: env.AI_GATEWAY_API_KEY,
  });

  const agentEnv = {
    DB: env.DB,
    RUNABLE_URL: env.RUNABLE_URL,
    FOUNDER_EMAIL: env.FOUNDER_EMAIL,
    AI_GATEWAY_BASE_URL: env.AI_GATEWAY_BASE_URL,
    AI_GATEWAY_API_KEY: env.AI_GATEWAY_API_KEY,
    OPENAI_API_KEY: env.OPENAI_API_KEY,
  };

  const result = await generateText({
    model: openai.chat("openai/gpt-5-mini"),
    system,
    messages: [{ role: "user", content: cleanText }],
    tools: {
      draftEmail: draftEmailTool(agentEnv),
      writeOutreach: writeOutreachTool,
      researchCompetitor: researchCompetitorTool,
      logDecision: logDecisionTool(agentEnv),
      updateTask: updateTaskTool(agentEnv),
      generateInvestorUpdate: generateInvestorUpdateTool,
      marketResearch: marketResearchTool,
      weeklyReview: weeklyReviewTool(agentEnv),
    },
    maxSteps: 5,
  });

  const reply = result.text?.trim() || "Got it. I've noted your reply.";

  // Email the response back
  const htmlReply = `
<!DOCTYPE html>
<html>
<body style="background:#0a0a0b;color:#fafafa;font-family:'-apple-system',sans-serif;padding:32px 20px;max-width:600px;margin:0 auto;">
  <div style="margin-bottom:20px;font-size:10px;color:#52525b;letter-spacing:0.1em;text-transform:uppercase;">
    CO-FOUNDER REPLY · ${new Date().toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"})}
  </div>
  <div style="background:#111113;border:1px solid #27272a;border-radius:8px;padding:24px;font-size:14px;line-height:1.7;color:#fafafa;white-space:pre-wrap;">${reply}</div>
  <div style="margin-top:20px;font-size:11px;color:#3f3f46;text-align:center;">Reply to this email to keep the conversation going.</div>
</body>
</html>`;

  await sendEmail({
    url: env.RUNABLE_URL,
    to: env.FOUNDER_EMAIL,
    subject: `↩ Co-Founder replied — ${new Date().toLocaleDateString()}`,
    html: htmlReply,
    replyTo: "noreply@runable.com",
  });

  return c.json({ ok: true, reply });
});

// POST /api/email/test-inbound — quick test endpoint
router.post("/test", async (c) => {
  const { message } = await c.req.json();
  return c.json({ received: message, status: "webhook alive" });
});

export { router as inboundEmailRoutes };
