import { tool } from "ai";
import { z } from "zod";
import { drizzle } from "drizzle-orm/d1";
import { tasks, decisions, metrics } from "../database/schema";
import { gte } from "drizzle-orm";

export const weeklyReviewTool = (env: { DB: D1Database }) =>
  tool({
    description:
      "Generate a structured weekly review and retrospective. Pulls data from tasks, decisions, and metrics from the past 7 days.",
    inputSchema: z.object({
      weekOf: z.string().describe("The week being reviewed, e.g. 'April 21-27, 2026'"),
    }),
    async execute({ weekOf }) {
      const db = drizzle(env.DB);
      const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

      const [recentTasks, recentDecisions, recentMetrics] = await Promise.all([
        db.select().from(tasks).where(gte(tasks.updatedAt, oneWeekAgo)).limit(20),
        db.select().from(decisions).where(gte(decisions.createdAt, oneWeekAgo)).limit(10),
        db.select().from(metrics).where(gte(metrics.recordedAt, oneWeekAgo)).limit(20),
      ]);

      return {
        weekOf,
        tasksCompleted: recentTasks.filter((t) => t.status === "done").length,
        tasksInProgress: recentTasks.filter((t) => t.status === "in_progress").length,
        decisionsLogged: recentDecisions.length,
        metricsRecorded: recentMetrics.length,
        tasksSummary: recentTasks.map((t) => `[${t.status}] ${t.title}`),
        decisionsSummary: recentDecisions.map((d) => d.title),
        status: "generated",
      };
    },
  });
