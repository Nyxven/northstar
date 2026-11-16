import { NextRequest, NextResponse } from 'next/server';
import { isAuthenticated } from '@/lib/auth';
import { collectUpdates, getSavedSources, readLatestUpdates, saveLatestUpdates } from '@/lib/updates';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  if (!(await isAuthenticated())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const latest = await readLatestUpdates();
  return NextResponse.json(latest || { items: [], overview: '', checkedAt: null, note: 'No scheduled update check has run yet.' });
}

export async function POST(request: NextRequest) {
  if (!(await isAuthenticated())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await request.json().catch(() => null);
  const submitted = Array.isArray(body?.sources) ? body.sources.slice(0, 12) : [];
  const saved = await getSavedSources();
  const sources = [...saved, ...submitted].slice(0, 24);
  const result = await collectUpdates(sources);
  await saveLatestUpdates(result);
  return NextResponse.json(result);
}
