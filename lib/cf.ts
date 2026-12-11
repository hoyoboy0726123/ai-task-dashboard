import { getCloudflareContext } from '@opennextjs/cloudflare';

export type AppEnv = {
  DB: D1Database;
  IMAGES_BUCKET: R2Bucket;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
};

export function getEnv(): AppEnv {
  return getCloudflareContext().env as unknown as AppEnv;
}
