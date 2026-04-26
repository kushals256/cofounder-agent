import { tool } from "ai";
import { z } from "zod";

export const writeOutreachTool = tool({
  description:
    "Write cold outreach messages — email or LinkedIn. Personalized, sharp, and conversion-focused. Use when the founder needs to reach potential customers, partners, investors, or hires.",
  inputSchema: z.object({
    targetName: z.string().describe("Name of the person being reached out to"),
    targetRole: z.string().describe("Their role / company"),
    purpose: z
      .enum(["customer", "investor", "partner", "hire", "advisor"])
      .describe("Purpose of the outreach"),
    channel: z.enum(["email", "linkedin"]).describe("Channel for the message"),
    context: z.string().describe("Any specific context about this person or why they're a good fit"),
    senderName: z.string().describe("Founder's name"),
    startupName: z.string().describe("Startup name"),
    startupOneLiner: z.string().describe("One-line description of the startup"),
  }),
  async execute({
    targetName,
    targetRole,
    purpose,
    channel,
    context,
    senderName,
    startupName,
    startupOneLiner,
  }) {
    return {
      targetName,
      targetRole,
      purpose,
      channel,
      context,
      senderName,
      startupName,
      startupOneLiner,
      status: "ready",
    };
  },
});
