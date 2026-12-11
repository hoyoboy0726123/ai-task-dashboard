import { NextResponse } from 'next/server';
import { getEnv } from '@/lib/cf';

export async function GET() {
  const env = getEnv();
  return NextResponse.json({
    d1_connected: !!env.DB,
    r2_connected: !!env.IMAGES_BUCKET,
    telegram_configured: !!(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID),
    platform: 'cloudflare',
  });
}
