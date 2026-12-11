// 取代 @vercel/postgres：用同樣的 sql`...` 寫法，背後改成 Cloudflare D1 (SQLite)
import { getEnv } from './cf';

type Row = Record<string, any>;

function normalize(v: unknown): unknown {
  if (v === undefined) return null;
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (v instanceof Date) return v.toISOString();
  if (v !== null && typeof v === 'object') return JSON.stringify(v);
  return v;
}

export async function sql(strings: TemplateStringsArray, ...values: unknown[]): Promise<{ rows: Row[] }> {
  let query = '';
  strings.forEach((s, i) => {
    query += s;
    if (i < values.length) query += `?${i + 1}`;
  });
  const result = await getEnv().DB.prepare(query).bind(...values.map(normalize)).all<Row>();
  return { rows: result.results ?? [] };
}

// SQLite 版的「現在時間」，存成 ISO 格式（含 Z），前端 new Date() 才不會時區錯亂
export const NOW = () => new Date().toISOString();

export function parseJsonArray(v: unknown): any[] {
  if (Array.isArray(v)) return v;
  if (typeof v === 'string' && v) {
    try {
      const parsed = JSON.parse(v);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}
