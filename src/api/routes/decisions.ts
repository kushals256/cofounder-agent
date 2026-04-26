import { Hono } from "hono";
import { drizzle } from "drizzle-orm/d1";
import { decisions } from "../database/schema";
import { env } from "cloudflare:workers";
import { eq, desc } from "drizzle-orm";

const router = new Hono();

router.get("/", async (c) => {
  const db = drizzle(env.DB);
  const rows = await db.select().from(decisions).orderBy(desc(decisions.createdAt));
  return c.json(rows);
});

router.post("/", async (c) => {
  const db = drizzle(env.DB);
  const body = await c.req.json();
  const [row] = await db.insert(decisions).values(body).returning();
  return c.json(row);
});

router.patch("/:id", async (c) => {
  const db = drizzle(env.DB);
  const id = parseInt(c.req.param("id"));
  const body = await c.req.json();
  const [row] = await db.update(decisions).set(body).where(eq(decisions.id, id)).returning();
  return c.json(row);
});

router.delete("/:id", async (c) => {
  const db = drizzle(env.DB);
  const id = parseInt(c.req.param("id"));
  await db.delete(decisions).where(eq(decisions.id, id));
  return c.json({ success: true });
});

export { router as decisionsRoutes };
