import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";
export * from "./auth-schema";

export const prompts = sqliteTable("prompts", {
  id: text("id").primaryKey(),
  userId: text("user_id"), // null = anonymous (legacy)
  title: text("title").notNull(),
  inputIdea: text("input_idea").notNull(),
  generatedPrompt: text("generated_prompt").notNull(),
  promptType: text("prompt_type").notNull(),
  promptMode: text("prompt_mode").default("generic"), // "claude" | "generic"
  rating: integer("rating").default(0),
  createdAt: integer("created_at").notNull(),
}, (table) => [
  index("prompts_user_id_created_at_idx").on(table.userId, table.createdAt),
]);

export const generationEvents = sqliteTable("generation_events", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  mode: text("mode").notNull(),
  model: text("model"),
  status: text("status").notNull(),
  latencyMs: integer("latency_ms"),
  createdAt: integer("created_at").notNull(),
}, (table) => [
  index("generation_events_user_created_idx").on(table.userId, table.createdAt),
]);
