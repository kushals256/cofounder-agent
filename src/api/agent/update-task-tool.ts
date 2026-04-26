import { tool } from "ai";
import { z } from "zod";
import { drizzle } from "drizzle-orm/d1";
import { eq } from "drizzle-orm";
import { tasks } from "../database/schema";

export const updateTaskTool = (env: { DB: D1Database }) =>
  tool({
    description:
      "Add a new task to the roadmap or update an existing one. Use when the founder mentions something that needs to be tracked, built, or followed up on.",
    inputSchema: z.object({
      action: z.enum(["add", "update"]).describe("Whether to add a new task or update existing"),
      taskId: z.number().optional().describe("Task ID if updating an existing task"),
      title: z.string().describe("Task title"),
      description: z.string().optional().describe("Task description"),
      status: z
        .enum(["todo", "in_progress", "done", "blocked"])
        .optional()
        .describe("Task status"),
      priority: z
        .enum(["low", "medium", "high", "critical"])
        .optional()
        .describe("Task priority"),
      dueDate: z.string().optional().describe("Due date (YYYY-MM-DD format)"),
    }),
    async execute({ action, taskId, title, description, status, priority, dueDate }) {
      const db = drizzle(env.DB);
      if (action === "add") {
        const [row] = await db
          .insert(tasks)
          .values({
            title,
            description,
            status: status ?? "todo",
            priority: priority ?? "medium",
            dueDate,
          })
          .returning();
        return { id: row.id, action: "added", title };
      } else {
        await db
          .update(tasks)
          .set({ title, description, status, priority, dueDate, updatedAt: new Date() })
          .where(eq(tasks.id, taskId!));
        return { id: taskId, action: "updated", title };
      }
    },
  });
