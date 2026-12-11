import { NextResponse } from 'next/server';

// Cloudflare 版：資料表結構改由 migrations/*.sql 管理
// （npx wrangler d1 migrations apply ai-task-dashboard --remote）
export async function GET() {
  return NextResponse.json({ message: 'Schema is managed by D1 migrations (see migrations/).' });
}
