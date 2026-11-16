import { ensureSchema, sqlClient } from '@/lib/db';

type Source = { url?: string; name?: string };
type UpdateItem = { title: string; source: string; url: string; date: string; summary: string };

const DEFAULT_SOURCES: Source[] = [
  { name: 'DOST-SEI', url: 'https://www.sei.dost.gov.ph/' },
  { name: 'CHED', url: 'https://ched.gov.ph/' },
  { name: 'UP Office of Admissions', url: 'https://upcat.up.edu.ph/' },
  { name: 'PUP Admissions', url: 'https://www.pup.edu.ph/' },
  { name: 'UST Admissions', url: 'https://www.ust.edu.ph/' },
  { name: 'Ateneo Admissions', url: 'https://www.ateneo.edu/admissions' },
  { name: 'DLSU Admissions', url: 'https://www.dlsu.edu.ph/admissions/' },
  { name: 'Mapúa Admissions', url: 'https://www.mapua.edu.ph/' },
];

function safeUrl(value: unknown) {
  try {
    const u = new URL(String(value));
    if (u.protocol !== 'https:' || /^(localhost|127\.|10\.|192\.168\.|169\.254\.|\[?::1?\]$)/i.test(u.hostname)) return null;
    return u;
  } catch { return null; }
}
function decode(s: string) {
  return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
}

export async function getSavedSources(): Promise<Source[]> {
  await ensureSchema();
  const sql = sqlClient();
  const rows = await sql`SELECT payload FROM northstar_state WHERE id = 'owner' LIMIT 1`;
  const saved = Array.isArray(rows[0]?.payload?.sources) ? rows[0].payload.sources : [];
  return [...DEFAULT_SOURCES, ...saved].slice(0, 24);
}

export async function collectUpdates(sources: Source[]) {
  const items: UpdateItem[] = [];
  await Promise.all(sources.slice(0, 24).map(async (source) => {
    const url = safeUrl(source?.url);
    if (!url) return;
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'NorthstarAdmissionsMonitor/1.0 (public RSS and web sources)', Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml' },
        signal: AbortSignal.timeout(8000), cache: 'no-store',
      });
      if (!res.ok) return;
      const xml = (await res.text()).slice(0, 400000);
      if (!/<(rss|feed|rdf:RDF)/i.test(xml)) continue;
      const blocks = xml.match(/<(item|entry)\b[\s\S]*?<\/\1>/gi) || [];
      for (const block of blocks.slice(0, 4)) {
        const title = decode((block.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '');
        const link = (block.match(/<link[^>]*href=["']([^"']+)/i) || [])[1] || (block.match(/<link[^>]*>([\s\S]*?)<\/link>/i) || [])[1] || '';
        const summary = decode((block.match(/<(description|summary|content:encoded)[^>]*>([\s\S]*?)<\/\1>/i) || [])[2] || '');
        const date = decode((block.match(/<(pubDate|published|updated)[^>]*>([\s\S]*?)<\/\1>/i) || [])[2] || '');
        const itemUrl = safeUrl(link.trim())?.href || url.href;
        if (title) items.push({ title, source: String(source.name || url.hostname), url: itemUrl, date, summary: summary.slice(0, 420) });
      }
    } catch { /* A failed public feed must not stop other sources. */ }
  }));

  if (process.env.TAVILY_API_KEY) {
    const searches = [
      'Philippines official university college admissions application deadlines entrance examination 2027',
      'Philippines official DOST-SEI undergraduate scholarship 2027 application announcement',
      'Philippines official CHED scholarships financial assistance 2027 announcements',
    ];
    for (const query of searches) {
      try {
        const response = await fetch('https://api.tavily.com/search', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ api_key: process.env.TAVILY_API_KEY, query, topic: 'news', time_range: 'month', max_results: 6, search_depth: 'basic' }),
          signal: AbortSignal.timeout(8000),
        });
        if (!response.ok) continue;
        const result = await response.json();
        for (const entry of (result.results || []).slice(0, 6)) {
          const itemUrl = safeUrl(entry.url)?.href;
          if (!itemUrl || !entry.title) continue;
          items.push({ title: String(entry.title), source: new URL(itemUrl).hostname, url: itemUrl, date: String(entry.published_date || ''), summary: String(entry.content || '').slice(0, 420) });
        }
      } catch { /* Continue if one Tavily query fails. */ }
    }
  }

  const unique = Array.from(new Map(items.filter(x => x.title).map(x => [x.url || x.title, x])).values()).slice(0, 30);
  let overview = '';
  if (process.env.AI_API_KEY && unique.length) {
    try {
      const base = (process.env.AI_BASE_URL || 'https://openrouter.ai/api/v1').replace(/\/$/, '');
      const response = await fetch(`${base}/chat/completions`, {
        method: 'POST', headers: { Authorization: `Bearer ${process.env.AI_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: process.env.AI_MODEL || 'meta-llama/llama-3.3-70b-instruct:free', temperature: 0.2, messages: [
          { role: 'system', content: 'Summarize Philippine university admissions and scholarship announcements for Grade 12 applicants. Prioritize official sources. Clearly label source-backed facts versus uncertain details. Never invent deadlines, eligibility, or dates. Tell students to confirm critical details on the linked official page.' },
          { role: 'user', content: JSON.stringify(unique.map(x => ({ ...x }))).slice(0, 16000) },
        ] }), signal: AbortSignal.timeout(12000),
      });
      if (response.ok) { const json = await response.json(); overview = String(json?.choices?.[0]?.message?.content || '').slice(0, 3500); }
    } catch { /* Updates remain available even if AI summarization is down. */ }
  }
  return { items: unique, overview, checkedAt: new Date().toISOString(), note: process.env.TAVILY_API_KEY ? 'Public web search and available RSS feeds checked.' : 'Available RSS feeds checked. Add TAVILY_API_KEY to enable broader web discovery.' };
}

export async function saveLatestUpdates(result: Awaited<ReturnType<typeof collectUpdates>>) {
  await ensureSchema();
  const sql = sqlClient();
  await sql`INSERT INTO northstar_updates (id, payload, checked_at) VALUES ('latest', ${JSON.stringify(result)}::jsonb, NOW())
    ON CONFLICT (id) DO UPDATE SET payload = EXCLUDED.payload, checked_at = NOW()`;
}
export async function readLatestUpdates() {
  await ensureSchema();
  const sql = sqlClient();
  const rows = await sql`SELECT payload FROM northstar_updates WHERE id = 'latest' LIMIT 1`;
  return rows[0]?.payload ?? null;
}
