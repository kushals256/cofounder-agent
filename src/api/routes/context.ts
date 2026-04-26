import { Hono } from "hono";
import { drizzle } from "drizzle-orm/d1";
import { eq } from "drizzle-orm";
import { startupContext } from "../database/schema";
import { env } from "cloudflare:workers";

const router = new Hono();

router.get("/", async (c) => {
  const db = drizzle(env.DB);
  const rows = await db.select().from(startupContext).limit(1);
  return c.json(rows[0] ?? null);
});

router.post("/", async (c) => {
  const db = drizzle(env.DB);
  const body = await c.req.json();
  const existing = await db.select().from(startupContext).limit(1);

  if (existing.length > 0) {
    const [updated] = await db
      .update(startupContext)
      .set({ ...body, updatedAt: new Date() })
      .where(eq(startupContext.id, existing[0].id))
      .returning();
    return c.json(updated);
  } else {
    const [created] = await db.insert(startupContext).values(body).returning();
    return c.json(created);
  }
});

export { router as contextRoutes };
