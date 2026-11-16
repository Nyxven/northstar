import { neon } from '@neondatabase/serverless';
let initialized=false;
export function sqlClient(){const url=process.env.DATABASE_URL;if(!url)throw new Error('DATABASE_URL is not configured.');return neon(url)}
export async function ensureSchema(){if(initialized)return;const sql=sqlClient();
await sql`CREATE TABLE IF NOT EXISTS northstar_users(id TEXT PRIMARY KEY,email TEXT UNIQUE NOT NULL,password_hash TEXT NOT NULL,display_name TEXT NOT NULL DEFAULT '',created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
await sql`CREATE TABLE IF NOT EXISTS northstar_state(id TEXT PRIMARY KEY,payload JSONB NOT NULL DEFAULT '{}'::jsonb,updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
await sql`ALTER TABLE northstar_state ADD COLUMN IF NOT EXISTS user_id TEXT`;
await sql`CREATE UNIQUE INDEX IF NOT EXISTS northstar_state_user_id_idx ON northstar_state(user_id)`;
await sql`CREATE TABLE IF NOT EXISTS northstar_files(id TEXT PRIMARY KEY,name TEXT NOT NULL,content_type TEXT NOT NULL,size_bytes INTEGER NOT NULL,content_base64 TEXT NOT NULL,created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
await sql`ALTER TABLE northstar_files ADD COLUMN IF NOT EXISTS user_id TEXT`;
await sql`CREATE INDEX IF NOT EXISTS northstar_files_user_id_idx ON northstar_files(user_id)`;
await sql`CREATE TABLE IF NOT EXISTS northstar_updates(id TEXT PRIMARY KEY,payload JSONB NOT NULL,checked_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;initialized=true;}
