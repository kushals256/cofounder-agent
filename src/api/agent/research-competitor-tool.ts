import { tool } from "ai";
import { z } from "zod";

export const researchCompetitorTool = tool({
  description:
    "Research a competitor. Surfaces their positioning, pricing, strengths, weaknesses, and what differentiates them from the founder's startup.",
  inputSchema: z.object({
    competitorName: z.string().describe("Name of the competitor to research"),
    focusArea: z
      .enum(["positioning", "pricing", "features", "team", "funding", "full"])
      .describe("What aspect to focus on"),
    startupContext: z
      .string()
      .describe("Brief description of the founder's startup for comparison"),
  }),
  async execute({ competitorName, focusArea, startupContext }) {
    return {
      competitorName,
      focusArea,
      startupContext,
      status: "researched",
    };
  },
});
