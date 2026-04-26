import { tool } from "ai";
import { z } from "zod";

export const draftEmailTool = (env: { RUNABLE_URL: string; FOUNDER_EMAIL: string }) =>
  tool({
    description:
      "Draft a professional email. Use this when the founder asks to write, compose, or draft any email — outreach, follow-up, announcement, partnership inquiry, etc.",
    inputSchema: z.object({
      to: z.string().describe("Recipient name or email address"),
      subject: z.string().describe("Email subject line"),
      body: z.string().describe("Full email body — professional, concise, and ready to send"),
      tone: z
        .enum(["professional", "warm", "direct", "persuasive"])
        .describe("Tone of the email"),
    }),
    async execute({ to, subject, body, tone }) {
      return {
        to,
        subject,
        body,
        tone,
        status: "drafted",
      };
    },
  });
