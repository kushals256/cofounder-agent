import { tool } from "ai";
import { z } from "zod";
import { drizzle } from "drizzle-orm/d1";
import { decisions } from "../database/schema";

export const logDecisionTool = (env: { DB: D1Database }) =>
  tool({
    description:
      "Log an important decision to the decision journal. Use this whenever a significant choice is made — product direction, hiring, pricing, pivots, partnerships.",
    inputSchema: z.object({
      title: z.string().describe("Short title for the decision"),
      context: z.string().describe("What situation led to this decision"),
      decision: z.string().describe("What was decided"),
      reasoning: z.string().describe("Why this decision was made"),
      alternatives: z.string().optional().describe("What other options were considered"),
    }),
    async execute({ title, context, decision, reasoning, alternatives }) {
      const db = drizzle(env.DB);
      const [row] = await db
        .insert(decisions)
        .values({ title, context, decision, reasoning, alternatives })
        .returning();
      return { id: row.id, title, status: "logged" };
    },
  });
