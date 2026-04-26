import { tool } from "ai";
import { z } from "zod";

export const generateInvestorUpdateTool = tool({
  description:
    "Generate a structured investor update draft. Use when the founder needs to send a monthly or quarterly update to their investors.",
  inputSchema: z.object({
    period: z.string().describe("The period this update covers, e.g. 'April 2026' or 'Q1 2026'"),
    highlights: z.string().describe("Key wins and milestones this period"),
    metrics: z.string().describe("Key metrics: MRR, users, growth rates, etc."),
    challenges: z.string().describe("What was hard or didn't go as planned"),
    asks: z.string().describe("What you need from investors: intros, advice, resources"),
    nextPeriodGoals: z.string().describe("Top 3 goals for the next period"),
  }),
  async execute({ period, highlights, metrics, challenges, asks, nextPeriodGoals }) {
    return {
      period,
      highlights,
      metrics,
      challenges,
      asks,
      nextPeriodGoals,
      status: "drafted",
    };
  },
});
