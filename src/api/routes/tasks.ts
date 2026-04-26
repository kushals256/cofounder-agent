import { Hono } from "hono";
import { drizzle } from "drizzle-orm/d1";
import { tasks } from "../database/schema";
import { env } from "cloudflare:workers";
import { eq } from "drizzle-orm";

const router = new Hono();

router.get("/", async (c) => {
  const db = drizzle(env.DB);
  const rows = await db.select().from(tasks).orderBy(tasks.createdAt);
  return c.json(rows);
});

router.post("/", async (c) => {
  const db = drizzle(env.DB);
  const body = await c.req.json();
  const [row] = await db.insert(tasks).values(body).returning();
  return c.json(row);
});

router.patch("/:id", async (c) => {
  const db = drizzle(env.DB);
  const id = parseInt(c.req.param("id"));
  const body = await c.req.json();
  const [row] = await db
    .update(tasks)
    .set({ ...body, updatedAt: new Date() })
    .where(eq(tasks.id, id))
    .returning();
  return c.json(row);
});

router.delete("/:id", async (c) => {
  const db = drizzle(env.DB);
  const id = parseInt(c.req.param("id"));
  await db.delete(tasks).where(eq(tasks.id, id));
  return c.json({ success: true });
});

export { router as tasksRoutes };
