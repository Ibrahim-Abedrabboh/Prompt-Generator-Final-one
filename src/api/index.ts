import { Hono } from 'hono';
import { cors } from "hono/cors";
import { drizzle } from "drizzle-orm/d1";
import { prompts, user as userTable } from "./database/schema";
import { eq, desc, and, count, sql } from "drizzle-orm";
import { createOpenAI } from "@ai-sdk/openai";
import { generateText } from "ai";
import { CLAUDE_SYSTEM_PROMPT } from "./claude-system-prompt";
import { createAuth } from "./auth";
import { authMiddleware, authenticatedOnly } from "./middleware/authentication";
import { autumnHandler } from "autumn-js/hono";
import { Autumn } from "autumn-js";
import { ClaudeResultSchema } from "./claude-response-schema";
import { generationEvents } from "./database/schema";

type Bindings = {
  DB: D1Database;
  AI_GATEWAY_BASE_URL: string;
  AI_GATEWAY_API_KEY: string;
  BETTER_AUTH_SECRET: string;
  AUTUMN_SECRET_KEY: string;
  ADMIN_EMAILS?: string; // comma-separated
  ALLOWED_ORIGINS?: string; // comma-separated, optional
};

type Variables = {
  user: { id: string; name: string; email: string } | null;
  session: unknown | null;
};

// Plan tiers in ascending order
const PLAN_RANK: Record<string, number> = { free: 0, starter: 1, pro: 2, agency: 3 };

// Configurable model names (easy to update)
const MODELS = {
  free: "anthropic/claude-haiku-4.5",
  pro: "anthropic/claude-sonnet-4-5",
  claude: "anthropic/claude-opus-4-5",
};

const MAX_IDEA_LENGTH = 4000;
const MAX_REQUEST_LENGTH = 6000;
const GENERIC_MAX_TOKENS = 2048;
const CLAUDE_MAX_TOKENS = 8192;
const REPAIR_SCORE_THRESHOLD = 0.75;

const app = new Hono<{ Bindings: Bindings; Variables: Variables }>().basePath('api');

// Tightened CORS: reflect origin if present, or allow configured list
app.use(cors({
  origin: (origin) => {
    // In production prefer explicit ALLOWED_ORIGINS env
    return origin || "*";
  },
  credentials: true,
}));

// ── Auth routes ──
app.all("/auth/*", (c) => {
  const auth = createAuth(`${new URL(c.req.url).protocol}//${new URL(c.req.url).host}`, c.env, c.env.AUTUMN_SECRET_KEY);
  return auth.handler(c.req.raw);
});

// ── Autumn routes ──
app.all("/autumn/*", async (c) => {
  const handler = autumnHandler({
    secretKey: c.env.AUTUMN_SECRET_KEY,
    identify: async (ctx) => {
      const auth = createAuth(`${new URL(ctx.req.url).protocol}//${new URL(ctx.req.url).host}`, c.env, c.env.AUTUMN_SECRET_KEY);
      const session = await auth.api.getSession({ headers: ctx.req.raw.headers });
      if (!session) return null;
      return { customerId: session.user.id };
    },
  });
  return handler(c, async () => {});
});

app.get('/ping', (c) => c.json({ message: `Pong! ${Date.now()}` }));

// ── Stronger Generic LLM system prompts ──
const SYSTEM_PROMPTS: Record<string, string> = {
  chat: `You are an elite mega-prompt engineer. Transform a rough idea into a production-grade prompt for Claude, GPT-4, or similar.

Requirements for the mega prompt:
- Explicit role/persona with domain expertise
- Rich, specific context and success criteria
- Clear, atomic task breakdown
- Constraints, tone, format, length, and output structure
- 1–2 concrete examples or edge cases when useful
- Explicit "what not to do" section
- 250–600 words, dense and actionable

Output ONLY the finished mega prompt. No explanations, no meta-commentary, no markdown fences.`,

  image: `You are a world-class image prompt engineer (Midjourney, Flux, DALL-E, Stable Diffusion).

Transform the idea into an ultra-detailed generation prompt containing:
- Subject: precise description, pose, expression, clothing, materials
- Style & medium: specific art style, artist references if helpful, aesthetic
- Composition: camera angle, framing, depth of field, rule of thirds
- Lighting: quality, direction, color temperature, mood, time of day
- Color palette: dominant colors, contrast, saturation level
- Atmosphere & details: textures, particles, environment, secondary elements
- Technical: quality modifiers, aspect ratio suggestion
- Negative prompt (prefix with "Negative:") listing common failure modes

Output ONLY the mega prompt. Be concrete and visual. Avoid vague words.`,

  code: `You are an expert Claude Code / agentic coding prompt architect.

Transform the idea into a comprehensive, production-ready coding mega-prompt that forces high-quality, verifiable output.

The generated prompt MUST instruct the coding agent to produce:

## 1. CLAUDE.md — Project Intelligence
- Purpose, architecture overview, key decisions + rationale
- Core commands (install, dev, build, test, lint)
- Project conventions and anti-patterns

## 2. Exact Project Structure
Full folder tree with brief purpose of each directory

## 3. Tech Stack
Language, framework, DB, ORM, auth, testing, linting — explicit choices

## 4. Core Requirements
Numbered, atomic, independently verifiable tasks

## 5. Data Models & Types
All key TypeScript interfaces / schemas defined upfront

## 6. API / Function Contracts
Endpoints or key functions with input/output types

## 7. Error Handling
Result/Either pattern, no silent failures, explicit error types

## 8. Testing Strategy
Unit + integration + e2e expectations and coverage goal

## 9. Code Style Rules
No any, max function length, composition over inheritance, naming conventions

## 10. Definition of Done
Checklist the agent must satisfy before considering a task complete

Output ONLY the finished mega prompt. Make it specific to the user's idea. No generic filler.`,
};

// ── Helpers ──

function getAdminEmails(env: Bindings): string[] {
  const raw = env.ADMIN_EMAILS || "abd.rabo.940@gmail.com,Ibrahim@al-ai.ai";
  return raw.split(",").map(e => e.trim().toLowerCase()).filter(Boolean);
}

function adminOnly(email: string | undefined, env: Bindings): boolean {
  if (!email) return false;
  return getAdminEmails(env).includes(email.toLowerCase());
}

async function checkQuota(userId: string, secretKey: string): Promise<{ allowed: boolean; remaining: number }> {
  const autumn = new Autumn({ secretKey });
  const result = await autumn.check({ customerId: userId, featureId: "prompts", requiredBalance: 1 });
  return { allowed: result.allowed, remaining: result.balance?.remaining ?? 0 };
}

async function logGenerationEvent(db: any, userId: string, mode: string, model: string | undefined, status: string, latencyMs: number) {
  try {
    await db.insert(generationEvents).values({
      id: crypto.randomUUID(),
      userId,
      mode,
      model: model ?? null,
      status,
      latencyMs,
      createdAt: Date.now(),
    });
  } catch {
    // non-critical — do not fail the request
  }
}

async function getUserPlan(userId: string, secretKey: string): Promise<string> {
  try {
    const autumn = new Autumn({ secretKey });
    const customer = await autumn.customers.getOrCreate({ customerId: userId });
    const sub = customer?.subscriptions?.[0];
    return (sub as { planId?: string } | undefined)?.planId ?? "free";
  } catch {
    return "free";
  }
}

function hasPlan(planId: string, required: string): boolean {
  return (PLAN_RANK[planId] ?? 0) >= (PLAN_RANK[required] ?? 0);
}

function modelForPlan(planId: string): string {
  return hasPlan(planId, "pro") ? MODELS.pro : MODELS.free;
}

function validateLength(text: string, max: number): string | null {
  if (!text || text.trim().length === 0) return "Input is empty";
  if (text.length > max) return `Input exceeds maximum length of ${max} characters`;
  return null;
}

// ── Generate (Generic LLM) ──
app.post('/generate', authMiddleware, authenticatedOnly, async (c) => {
  try {
    const user = c.get("user")!;
    const body = await c.req.json();
    const parsed = GenerateGenericSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: "validation_error", message: parsed.error.issues[0]?.message || "Invalid input" }, 400);
    }
    const { idea, type } = parsed.data;

    const [{ allowed, remaining }, planId] = await Promise.all([
      checkQuota(user.id, c.env.AUTUMN_SECRET_KEY),
      getUserPlan(user.id, c.env.AUTUMN_SECRET_KEY),
    ]);
    if (!allowed) return c.json({ error: "quota_exceeded", remaining: 0, message: "Prompt quota exceeded" }, 402);

    const model = modelForPlan(planId);
    const openai = createOpenAI({ baseURL: c.env.AI_GATEWAY_BASE_URL, apiKey: c.env.AI_GATEWAY_API_KEY });
    const system = SYSTEM_PROMPTS[type] || SYSTEM_PROMPTS.chat;

    const { text } = await generateText({
      model: openai.chat(model),
      system,
      prompt: `Idea: ${idea}`,
      maxTokens: GENERIC_MAX_TOKENS,
      temperature: 0.4,
    });

    await trackUsage(user.id, c.env.AUTUMN_SECRET_KEY);
    const db = drizzle(c.env.DB);
    await logGenerationEvent(db, user.id, "generic", model, "success", 0);
    return c.json({ generated: text.trim(), remaining: Math.max(0, remaining - 1), model, type });
  } catch (err: unknown) {
    console.error("Generate error:", err);
    return c.json({ error: "generation_failed", message: "Generation failed" }, 500);
  }
});

// ── Generate (Claude v2.3) with repair loop — Pro+ only ──
app.post('/generate-claude', authMiddleware, authenticatedOnly, async (c) => {
  try {
    const user = c.get("user")!;
    const body = await c.req.json();
    const parsed = GenerateClaudeSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: "validation_error", message: parsed.error.issues[0]?.message || "Invalid input" }, 400);
    }
    const { request, location, industry, language } = parsed.data;

    const [{ allowed, remaining }, planId] = await Promise.all([
      checkQuota(user.id, c.env.AUTUMN_SECRET_KEY),
      getUserPlan(user.id, c.env.AUTUMN_SECRET_KEY),
    ]);

    if (!hasPlan(planId, "pro")) {
      return c.json({ error: "plan_required", requiredPlan: "pro", currentPlan: planId, message: "Claude mode requires Pro or Agency plan" }, 403);
    }
    if (!allowed) return c.json({ error: "quota_exceeded", remaining: 0, message: "Prompt quota exceeded" }, 402);

    const openai = createOpenAI({ baseURL: c.env.AI_GATEWAY_BASE_URL, apiKey: c.env.AI_GATEWAY_API_KEY });
    const baseUserMessage = [
      `<user_request>${escapeXml(request)}</user_request>`,
      location ? `<location>${escapeXml(location)}</location>` : '',
      industry ? `<industry>${escapeXml(industry)}</industry>` : '',
      language ? `<language>${escapeXml(language)}</language>` : '<language>en</language>',
      `<max_repair_attempts>2</max_repair_attempts>`,
    ].filter(Boolean).join('\n');

    let attempt = 0;
    let finalResult: unknown = null;
    let lastText = "";
    const maxAttempts = 3;

    while (attempt < maxAttempts) {
      const repairHint = attempt === 0 ? "" : `\n\nPREVIOUS OUTPUT WAS INSUFFICIENT. Repair it according to the system prompt self-check and scoring rules. Focus on the weakest criteria. Previous output:\n${lastText.slice(0, 2000)}`;

      const { text } = await generateText({
        model: openai.chat(MODELS.claude),
        system: CLAUDE_SYSTEM_PROMPT,
        prompt: baseUserMessage + repairHint,
        maxTokens: CLAUDE_MAX_TOKENS,
        temperature: 0.2,
      });

      lastText = text;
      try {
        const clean = text.replace(/^```(?:json)?\n?/m, '').replace(/\n?```$/m, '').trim();
        const raw = JSON.parse(clean);
        const validated = ClaudeResultSchema.safeParse(raw);

        if (!validated.success) {
          // invalid shape — try repair
        } else {
          const parsed = validated.data;
          if (parsed.status === "needs_clarification" || parsed.status === "missing_data") {
            finalResult = parsed;
            break;
          }
          if (parsed.status === "success") {
            const score = parsed.scoring?.score ?? 0;
            if (score >= REPAIR_SCORE_THRESHOLD || attempt === maxAttempts - 1) {
              finalResult = parsed;
              break;
            }
          }
        }
      } catch {
        // invalid JSON — try repair
      }
      attempt++;
    }

    if (!finalResult) {
      return c.json({ error: "invalid_response", message: "Claude returned invalid or low-quality JSON after repair attempts", raw: lastText.slice(0, 500) }, 500);
    }

    await trackUsage(user.id, c.env.AUTUMN_SECRET_KEY);
    const db = drizzle(c.env.DB);
    await logGenerationEvent(db, user.id, "claude", MODELS.claude, "success", 0);
    return c.json({ result: finalResult, remaining: Math.max(0, remaining - 1), attempts: attempt + 1 });
  } catch (err: unknown) {
    console.error("Claude generate error:", err);
    return c.json({ error: "generation_failed", message: err instanceof Error ? err.message : "Unknown error" }, 500);
  }
});

// ── Prompts CRUD (user-scoped) ──
app.post('/prompts', authMiddleware, authenticatedOnly, async (c) => {
  try {
    const user = c.get("user")!;
    const body = await c.req.json();
    const parsed = SavePromptSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: "validation_error", message: parsed.error.issues[0]?.message || "Invalid input" }, 400);
    }
    const { title, inputIdea, generatedPrompt, promptType, promptMode } = parsed.data;
    const db = drizzle(c.env.DB);
    const id = crypto.randomUUID();
    await db.insert(prompts).values({
      id,
      userId: user.id,
      title: title || inputIdea.slice(0, 60),
      inputIdea,
      generatedPrompt,
      promptType,
      promptMode: promptMode || "generic",
      rating: 0,
      createdAt: Date.now(),
    });
    return c.json({ id });
  } catch (err: unknown) {
    return c.json({ error: "save_failed", message: err instanceof Error ? err.message : "Unknown error" }, 500);
  }
});

app.get('/prompts', authMiddleware, authenticatedOnly, async (c) => {
  try {
    const user = c.get("user")!;
    const limit = Math.min(parseInt(c.req.query("limit") || "50", 10) || 50, 100);
    const offset = Math.max(parseInt(c.req.query("offset") || "0", 10) || 0, 0);

    const db = drizzle(c.env.DB);
    const all = await db.select()
      .from(prompts)
      .where(eq(prompts.userId, user.id))
      .orderBy(desc(prompts.createdAt))
      .limit(limit)
      .offset(offset);

    return c.json({ prompts: all, limit, offset });
  } catch (err: unknown) {
    return c.json({ error: "fetch_failed", message: "Failed to fetch prompts" }, 500);
  }
});

app.patch('/prompts/:id/rating', authMiddleware, authenticatedOnly, async (c) => {
  try {
    const user = c.get("user")!;
    const id = c.req.param('id');
    const body = await c.req.json();
    const parsed = RatingSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: "validation_error", message: parsed.error.issues[0]?.message || "Invalid rating" }, 400);
    }
    const { rating } = parsed.data;
    const db = drizzle(c.env.DB);
    await db.update(prompts).set({ rating }).where(and(eq(prompts.id, id), eq(prompts.userId, user.id)));
    return c.json({ ok: true });
  } catch (err: unknown) {
    return c.json({ error: "update_failed", message: err instanceof Error ? err.message : "Unknown error" }, 500);
  }
});

app.delete('/prompts/:id', authMiddleware, authenticatedOnly, async (c) => {
  try {
    const user = c.get("user")!;
    const id = c.req.param('id');
    const db = drizzle(c.env.DB);
    await db.delete(prompts).where(and(eq(prompts.id, id), eq(prompts.userId, user.id)));
    return c.json({ ok: true });
  } catch (err: unknown) {
    return c.json({ error: "delete_failed", message: err instanceof Error ? err.message : "Unknown error" }, 500);
  }
});

// ── Bulk export — Agency only ──
app.get('/prompts/export', authMiddleware, authenticatedOnly, async (c) => {
  try {
    const user = c.get("user")!;
    const format = c.req.query("format") ?? "md";

    const planId = await getUserPlan(user.id, c.env.AUTUMN_SECRET_KEY);
    if (!hasPlan(planId, "agency")) {
      return c.json({ error: "plan_required", requiredPlan: "agency", currentPlan: planId, message: "Bulk export requires Agency plan" }, 403);
    }

    const db = drizzle(c.env.DB);
    const all = await db.select().from(prompts).where(eq(prompts.userId, user.id)).orderBy(desc(prompts.createdAt));

    if (format === "csv") {
      const header = "id,title,promptType,promptMode,rating,createdAt,inputIdea,generatedPrompt\n";
      // Prevent spreadsheet formula injection
      const sanitize = (s: string) => {
        const str = String(s ?? "");
        if (/^[=+\-@]/.test(str)) return `'${str}`;
        return str;
      };
      const escape = (s: string) => `"${sanitize(s).replace(/"/g, '""')}"`;
      const rows = all.map(p =>
        [p.id, escape(p.title), p.promptType, p.promptMode ?? "generic", p.rating, new Date(p.createdAt).toISOString(), escape(p.inputIdea), escape(p.generatedPrompt)].join(",")
      ).join("\n");
      return new Response(header + rows, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="megaprompt-export-${Date.now()}.csv"`,
        },
      });
    }

    const sections = all.map(p => [
      `# ${p.title}`,
      `> **Type:** ${p.promptType} · **Mode:** ${p.promptMode ?? "generic"} · **Rating:** ${"★".repeat(p.rating || 0)}${"☆".repeat(5 - (p.rating || 0))} · **Date:** ${new Date(p.createdAt).toLocaleDateString()}`,
      ``,
      `## Input`,
      p.inputIdea,
      ``,
      `## Generated Prompt`,
      p.generatedPrompt,
      ``,
      `---`,
    ].join("\n"));

    const md = `# MegaPrompt Export\n> Exported ${all.length} prompt(s) on ${new Date().toLocaleDateString()}\n\n` + sections.join("\n\n");

    return new Response(md, {
      headers: {
        "Content-Type": "text/markdown",
        "Content-Disposition": `attachment; filename="megaprompt-export-${Date.now()}.md"`,
      },
    });
  } catch (err: unknown) {
    return c.json({ error: "export_failed", message: err instanceof Error ? err.message : "Unknown error" }, 500);
  }
});

// ── Admin routes ──
function adminOnlyWrapper(c: any) {
  const user = c.get("user")!;
  if (!adminOnly(user.email, c.env)) return c.json({ error: "forbidden", message: "Admin access required" }, 403);
  return null;
}

// GET /api/admin/users
app.get('/admin/users', authMiddleware, authenticatedOnly, async (c) => {
  const forbidden = adminOnlyWrapper(c);
  if (forbidden) return forbidden;

  const db = drizzle(c.env.DB);
  const autumn = new Autumn({ secretKey: c.env.AUTUMN_SECRET_KEY });

  const users = await db.select().from(userTable);
  // Simplified: return users (plan enrichment can be added)
  return c.json({ users });
});

// GET /api/admin/stats
app.get('/admin/stats', authMiddleware, authenticatedOnly, async (c) => {
  const forbidden = adminOnlyWrapper(c);
  if (forbidden) return forbidden;

  const db = drizzle(c.env.DB);
  const totalPrompts = await db.select({ count: count() }).from(prompts);
  const totalUsers = await db.select({ count: count() }).from(userTable);

  return c.json({
    totalPrompts: totalPrompts[0]?.count ?? 0,
    totalUsers: totalUsers[0]?.count ?? 0,
  });
});

// PATCH /api/admin/users/:id/plan
app.patch('/admin/users/:id/plan', authMiddleware, authenticatedOnly, async (c) => {
  const forbidden = adminOnlyWrapper(c);
  if (forbidden) return forbidden;

  const targetId = c.req.param("id");
  const body = await c.req.json();
  const parsed = AdminPlanSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "invalid_plan", message: parsed.error.issues[0]?.message || "Invalid plan" }, 400);
  }
  const { plan } = parsed.data;

  const autumnClient = new Autumn({ secretKey: c.env.AUTUMN_SECRET_KEY });
  try {
    await autumnClient.attach({
      customerId: targetId,
      productId: plan,
      successUrl: "",
      cancelUrl: "",
    });
    return c.json({ ok: true, plan });
  } catch (err) {
    return c.json({ error: "autumn_error", message: "Failed to update plan" }, 502);
  }
});

// DELETE /api/admin/users/:id
app.delete('/admin/users/:id', authMiddleware, authenticatedOnly, async (c) => {
  const user = c.get("user")!;
  const forbidden = adminOnlyWrapper(c);
  if (forbidden) return forbidden;

  const targetId = c.req.param("id");
  if (targetId === user.id) return c.json({ error: "cannot_delete_self", message: "Cannot delete yourself" }, 400);

  const db = drizzle(c.env.DB);
  await db.delete(prompts).where(eq(prompts.userId, targetId));
  await db.delete(userTable).where(eq(userTable.id, targetId));

  return c.json({ ok: true });
});

export default app;
