import { Hono } from "hono";
import { cors } from "hono/cors";
import { contextRoutes } from "./routes/context";
import { tasksRoutes } from "./routes/tasks";
import { decisionsRoutes } from "./routes/decisions";
import { metricsRoutes } from "./routes/metrics";
import { briefingsRoutes } from "./routes/briefings";
import { agentRoutes } from "./routes/agent";
import { inboundEmailRoutes } from "./routes/inbound-email";
import { handleScheduled } from "./scheduled";

const app = new Hono().basePath("api");

app.use(cors({ origin: "*" }));

app.get("/ping", (c) => c.json({ message: `Pong! ${Date.now()}` }));

app.route("/context", contextRoutes);
app.route("/tasks", tasksRoutes);
app.route("/decisions", decisionsRoutes);
app.route("/metrics", metricsRoutes);
app.route("/briefings", briefingsRoutes);
app.route("/agent", agentRoutes);
app.route("/email", inboundEmailRoutes);

export default {
  fetch: app.fetch,
  async scheduled(_event: ScheduledEvent, env: any) {
    await handleScheduled(env);
  },
};
