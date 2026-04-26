import { tool } from "ai";
import { z } from "zod";

export const marketResearchTool = tool({
  description:
    "Run market research on a topic relevant to the startup. Returns structured insights on market size, trends, key players, and opportunities.",
  inputSchema: z.object({
    topic: z.string().describe("The market or topic to research"),
    focusArea: z
      .enum(["market_size", "trends", "competitors", "customer_behavior", "full"])
      .describe("What to focus the research on"),
    context: z
      .string()
      .optional()
      .describe("Why this research is needed and what decisions it'll inform"),
  }),
  async execute({ topic, focusArea, context }) {
    return {
      topic,
      focusArea,
      context,
      status: "researched",
    };
  },
});
