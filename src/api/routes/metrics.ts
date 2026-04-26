import { Hono } from "hono";
import { drizzle } from "drizzle-orm/d1";
import { metrics } from "../database/schema";
import { env } from "cloudflare:workers";
import { eq, desc } from "drizzle-orm";

const router = new Hono();

router.get("/", async (c) => {
  const db = drizzle(env.DB);
  const rows = await db.select().from(metrics).orderBy(desc(metrics.recordedAt));
  return c.json(rows);
});

router.post("/", async (c) => {
  const db = drizzle(env.DB);
  const body = await c.req.json();
  const [row] = await db.insert(metrics).values(body).returning();
  return c.json(row);
});

router.delete("/:id", async (c) => {
  const db = drizzle(env.DB);
  const id = parseInt(c.req.param("id"));
  await db.delete(metrics).where(eq(metrics.id, id));
  return c.json({ success: true });
});

export { router as metricsRoutes };
