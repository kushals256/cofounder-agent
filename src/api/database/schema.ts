import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

// Startup context — set once by the founder
export const startupContext = sqliteTable("startup_context", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  oneLiner: text("one_liner").notNull(),
  stage: text("stage").notNull(), // idea | mvp | growth | scale
  goals: text("goals").notNull(),
  founderName: text("founder_name").notNull(),
  founderEmail: text("founder_email").notNull(),
  targetCustomer: text("target_customer"),
  competitors: text("competitors"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// Metrics tracked by the founder
export const metrics = sqliteTable("metrics", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  value: real("value").notNull(),
  unit: text("unit"),
  category: text("category").notNull(), // revenue | growth | engagement | financial
  recordedAt: integer("recorded_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// Roadmap tasks
export const tasks = sqliteTable("tasks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  description: text("description"),
  status: text("status").notNull().default("todo"), // todo | in_progress | done | blocked
  priority: text("priority").notNull().default("medium"), // low | medium | high | critical
  dueDate: text("due_date"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// Decision journal
export const decisions = sqliteTable("decisions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  context: text("context").notNull(),
  decision: text("decision").notNull(),
  reasoning: text("reasoning").notNull(),
  alternatives: text("alternatives"),
  outcome: text("outcome"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// Chat messages
export const chatMessages = sqliteTable("chat_messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  role: text("role").notNull(), // user | assistant
  content: text("content").notNull(),
  sessionId: text("session_id").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// Daily briefings
export const briefings = sqliteTable("briefings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  date: text("date").notNull(),
  topRisk: text("top_risk").notNull(),
  topOpportunity: text("top_opportunity").notNull(),
  priorities: text("priorities").notNull(), // JSON array
  summary: text("summary").notNull(),
  sentAt: integer("sent_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});
