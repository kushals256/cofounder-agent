import { Hono } from "hono";
import { env } from "cloudflare:workers";
import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";
import { drizzle } from "drizzle-orm/d1";
import { startupContext, tasks, metrics } from "../database/schema";
import { desc } from "drizzle-orm";
import { draftEmailTool } from "../agent/draft-email-tool";
import { writeOutreachTool } from "../agent/write-outreach-tool";
import { researchCompetitorTool } from "../agent/research-competitor-tool";
import { logDecisionTool } from "../agent/log-decision-tool";
import { updateTaskTool } from "../agent/update-task-tool";
import { generateInvestorUpdateTool } from "../agent/investor-update-tool";
import { marketResearchTool } from "../agent/market-research-tool";
import { weeklyReviewTool } from "../agent/weekly-review-tool";

const router = new Hono();

router.post("/chat", async (c) => {
  const { messages } = await c.req.json();
  const db = drizzle(env.DB);

  const [ctx] = await db.select().from(startupContext).limit(1);
  const recentTasks = await db.select().from(tasks).orderBy(desc(tasks.updatedAt)).limit(10);
  const recentMetrics = await db.select().from(metrics).orderBy(desc(metrics.recordedAt)).limit(5);

  const contextBlock = ctx
    ? `
STARTUP CONTEXT:
- Name: ${ctx.name}
- One-liner: ${ctx.oneLiner}
- Stage: ${ctx.stage}
- Goals: ${ctx.goals}
- Target customer: ${ctx.targetCustomer ?? "Not specified"}
- Competitors: ${ctx.competitors ?? "Not specified"}
- Founder: ${ctx.founderName}

CURRENT METRICS:
${recentMetrics.map((m) => `- ${m.name}: ${m.value}${m.unit ?? ""}`).join("\n") || "None logged yet"}

OPEN TASKS:
${recentTasks.filter(t => t.status !== "done").map((t) => `- [${t.status}] [${t.priority}] ${t.title}`).join("\n") || "None yet"}`
    : "No startup context set. Ask the founder to set up their startup context in the Setup page.";

  const systemPrompt = `You are an Async Co-Founder — a sharp startup operator embedded into this founder's daily workflow.

${contextBlock}

Be direct. No filler. Use bullet points for lists. Challenge bad ideas. Execute when asked.
Never say "Great question!" or "Certainly!". When you use a tool, briefly state what you did.`;

  const openai = createOpenAI({
    baseURL: env.AI_GATEWAY_BASE_URL,
    apiKey: env.AI_GATEWAY_API_KEY,
  });

  const agentEnv = { DB: env.DB, RUNABLE_URL: env.RUNABLE_URL, FOUNDER_EMAIL: env.FOUNDER_EMAIL, AI_GATEWAY_BASE_URL: env.AI_GATEWAY_BASE_URL, AI_GATEWAY_API_KEY: env.AI_GATEWAY_API_KEY, OPENAI_API_KEY: env.OPENAI_API_KEY };

  // Convert simple messages to SDK format
  const sdkMessages = messages.map((m: any) => ({
    role: m.role,
    content: m.content,
  }));

  const result = streamText({
    model: openai.chat("openai/gpt-5-mini"),
    system: systemPrompt,
    messages: sdkMessages,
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
    maxSteps: 10,
  });

  // Stream as plain SSE text deltas
  const { readable, writable } = new TransformStream();
  const writer = writable.getWriter();
  const encoder = new TextEncoder();

  (async () => {
    try {
      for await (const delta of result.textStream) {
        await writer.write(encoder.encode(`data: ${JSON.stringify(delta)}\n\n`));
      }
      await writer.write(encoder.encode("data: [DONE]\n\n"));
    } catch (e) {
      await writer.write(encoder.encode(`data: ${JSON.stringify("[ERROR]")}\n\n`));
    } finally {
      await writer.close();
    }
  })();

  return new Response(readable, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
    },
  });
});

export { router as agentRoutes };
