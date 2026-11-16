import { NextRequest, NextResponse } from 'next/server';
import { collectUpdates, getSavedSources, saveLatestUpdates } from '@/lib/updates';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return NextResponse.json({ error: 'CRON_SECRET is not configured.' }, { status: 500 });
  if (request.headers.get('authorization') !== `Bearer ${secret}`) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const sources = await getSavedSources();
    const result = await collectUpdates(sources);
    await saveLatestUpdates(result);
    return NextResponse.json({ ok: true, checkedAt: result.checkedAt, itemCount: result.items.length });
  } catch (error) {
    console.error('Northstar scheduled update check failed:', error);
    return NextResponse.json({ error: 'Scheduled update check failed.' }, { status: 500 });
  }
}
