import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import { env } from "@/lib/env";
import * as schema from "./schema";

let instance: NeonHttpDatabase<typeof schema> | null = null;

export function db() {
  if (!instance) instance = drizzle(neon(env().DATABASE_URL), { schema });
  return instance;
}

export { schema };
