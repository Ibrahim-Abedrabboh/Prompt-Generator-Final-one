import { betterAuth } from "better-auth/minimal";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { drizzle } from "drizzle-orm/d1";
import { autumn } from "autumn-js/better-auth";
import * as schema from "./database/schema";

type Env = {
  DB: D1Database;
  BETTER_AUTH_SECRET: string;
  AUTUMN_SECRET_KEY: string;
  APP_URL?: string;
  ALLOWED_ORIGINS?: string;
};

export const createAuth = (baseURL: string, env?: Env, autumnSecretKey?: string) => {
  if (!env?.DB) {
    // CLI / schema-gen stub — never runs in the Worker
    return betterAuth({
      database: drizzleAdapter(drizzle({} as D1Database, { schema }), { provider: "sqlite" }),
      emailAndPassword: { enabled: true },
      secret: "cli-stub",
      baseURL,
    });
  }

  const db = drizzle(env.DB, { schema });

  // Prefer a fixed APP_URL; fall back to the request origin only if explicitly allowed
  const trusted = new Set<string>();
  if (env.APP_URL) trusted.add(env.APP_URL);
  if (env.ALLOWED_ORIGINS) {
    env.ALLOWED_ORIGINS.split(",").map(s => s.trim()).filter(Boolean).forEach(o => trusted.add(o));
  }

  return betterAuth({
    database: drizzleAdapter(db, { provider: "sqlite" }),
    emailAndPassword: { enabled: true },
    plugins: [autumn({ secretKey: autumnSecretKey || env.AUTUMN_SECRET_KEY })],
    secret: env.BETTER_AUTH_SECRET,
    baseURL,
    trustedOrigins: Array.from(trusted),
  });
};
