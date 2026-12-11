// 一次性搬圖：把資料庫裡還指向 Vercel Blob 的圖片複製到 R2，並把網址換成本站的 /api/images/...
// 只會處理 *.public.blob.vercel-storage.com 的網址；重複執行是安全的（已搬過的會跳過）。
import { NextResponse } from 'next/server';
import { sql, parseJsonArray } from '@/lib/db';
import { putImage } from '@/lib/storage';

export const dynamic = 'force-dynamic';

const BATCH = 20;

function isVercelBlob(url: unknown): url is string {
  if (typeof url !== 'string' || !url) return false;
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && u.hostname.endsWith('.public.blob.vercel-storage.com');
  } catch {
    return false;
  }
}

async function collectPending(): Promise<string[]> {
  const { rows: tasks } = await sql`SELECT image_url, image_urls FROM tasks`;
  const { rows: comments } = await sql`SELECT image_urls FROM comments`;
  const { rows: done } = await sql`SELECT old_url FROM image_migration`;
  const doneSet = new Set(done.map((r) => r.old_url as string));
  const all = new Set<string>();
  for (const t of tasks) {
    if (isVercelBlob(t.image_url)) all.add(t.image_url);
    for (const u of parseJsonArray(t.image_urls)) if (isVercelBlob(u)) all.add(u);
  }
  for (const c of comments) for (const u of parseJsonArray(c.image_urls)) if (isVercelBlob(u)) all.add(u);
  return [...all].filter((u) => !doneSet.has(u));
}

async function rewriteUrls(map: Map<string, string>) {
  if (map.size === 0) return;
  const swap = (u: unknown) => (typeof u === 'string' && map.has(u) ? map.get(u)! : u);
  const { rows: tasks } = await sql`SELECT id, image_url, image_urls FROM tasks`;
  for (const t of tasks) {
    const urls = parseJsonArray(t.image_urls);
    const newUrls = urls.map(swap);
    const newMain = swap(t.image_url);
    if (newMain !== t.image_url || JSON.stringify(newUrls) !== JSON.stringify(urls)) {
      await sql`UPDATE tasks SET image_url = ${newMain}, image_urls = ${JSON.stringify(newUrls)} WHERE id = ${t.id}`;
    }
  }
  const { rows: comments } = await sql`SELECT id, image_urls FROM comments`;
  for (const c of comments) {
    const urls = parseJsonArray(c.image_urls);
    const newUrls = urls.map(swap);
    if (JSON.stringify(newUrls) !== JSON.stringify(urls)) {
      await sql`UPDATE comments SET image_urls = ${JSON.stringify(newUrls)} WHERE id = ${c.id}`;
    }
  }
}

export async function GET() {
  const pending = await collectPending();
  return NextResponse.json({ pending: pending.length });
}

export async function POST() {
  // 先把之前已搬過、但資料庫還沒換掉的網址換掉
  const { rows: done } = await sql`SELECT old_url, new_url FROM image_migration`;
  await rewriteUrls(new Map(done.map((r) => [r.old_url as string, r.new_url as string])));

  const pending = await collectPending();
  const batch = pending.slice(0, BATCH);
  const map = new Map<string, string>();
  const failed: string[] = [];
  for (const oldUrl of batch) {
    try {
      const res = await fetch(oldUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const name = decodeURIComponent(new URL(oldUrl).pathname.split('/').pop() || 'image.jpg');
      const { url } = await putImage(name, await res.arrayBuffer(), res.headers.get('content-type') || undefined);
      await sql`INSERT OR IGNORE INTO image_migration (old_url, new_url) VALUES (${oldUrl}, ${url})`;
      map.set(oldUrl, url);
    } catch (e: any) {
      failed.push(`${oldUrl} (${e?.message || 'error'})`);
    }
  }
  await rewriteUrls(map);
  return NextResponse.json({ migrated: map.size, failed, remaining: pending.length - map.size });
}
