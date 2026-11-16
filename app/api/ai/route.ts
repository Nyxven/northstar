import { NextRequest, NextResponse } from 'next/server';
import { isAuthenticated } from '@/lib/auth';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function POST(request: NextRequest) {
  if (!(await isAuthenticated())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await request.json().catch(() => null);
  const prompt = typeof body?.prompt === 'string' ? body.prompt.slice(0, 18000) : '';
  const task = ['chat','flashcards','quiz'].includes(body?.task) ? body.task : 'chat';
  if (!prompt.trim()) return NextResponse.json({ error: 'Enter a topic or some notes first.' }, { status: 400 });
  const key = process.env.AI_API_KEY;
  if (!key) return NextResponse.json({ error: 'AI is not connected yet. Add AI_API_KEY, AI_BASE_URL, and AI_MODEL to your Vercel environment variables.' }, { status: 503 });
  const base = (process.env.AI_BASE_URL || 'https://openrouter.ai/api/v1').replace(/\/$/, '');
  const model = process.env.AI_MODEL || 'meta-llama/llama-3.3-70b-instruct:free';
  const instructions = task === 'flashcards'
    ? 'Create concise study flashcards from the supplied notes. Return ONLY valid JSON: {"cards":[{"front":"question or term","back":"concise answer"}]}. Maximum 20 cards. Do not invent facts absent from the notes.'
    : task === 'quiz'
    ? `Create ${Math.min(15, Math.max(1, Number(body.count) || 5))} multiple-choice questions at ${String(body.difficulty || 'Mixed difficulty').slice(0,40)}. Return ONLY valid JSON: {"questions":[{"question":"...","options":["...","...","...","..."],"answerIndex":0,"explanation":"..."}]}. answerIndex must be 0-3. Base questions on supplied notes; do not invent source facts.`
    : 'You are Northstar, a friendly and careful study companion for a high-school student preparing for college applications and entrance exams. Explain clearly, step by step when useful. Do not fabricate admissions dates or official requirements; tell the student to verify them with official sources.';
  try {
    const response = await fetch(`${base}/chat/completions`, { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', ...(base.includes('openrouter.ai') ? { 'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'https://northstar.vercel.app', 'X-Title': 'Northstar Study Companion' } : {}) }, body: JSON.stringify({ model, temperature: task === 'chat' ? 0.4 : 0.2, messages: [{ role: 'system', content: instructions }, { role: 'user', content: prompt }] }), signal: AbortSignal.timeout(45000) });
    if (!response.ok) return NextResponse.json({ error: `AI provider returned ${response.status}. Check your model and API settings.` }, { status: 502 });
    const result = await response.json();
    const text = result?.choices?.[0]?.message?.content || '';
    if (task === 'chat') return NextResponse.json({ text: String(text).slice(0, 12000) });
    const clean = String(text).replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
    const parsed = JSON.parse(clean);
    return NextResponse.json(parsed);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'AI request failed.' }, { status: 502 });
  }
}
