// 取代 @vercel/blob：圖片存到 Cloudflare R2，網址由本站 /api/images/... 提供
import { getEnv } from './cf';

function safeName(name: string) {
  const base = (name || 'upload.jpg').split(/[\\/]/).pop() || 'upload.jpg';
  return base.replace(/[^\w.\-]+/g, '_').slice(-80);
}

export async function putImage(
  name: string,
  data: Blob | ArrayBuffer | ReadableStream,
  contentType?: string,
): Promise<{ url: string; key: string }> {
  const key = `uploads/${crypto.randomUUID()}-${safeName(name)}`;
  const type = contentType || (data instanceof Blob ? data.type : '') || 'image/jpeg';
  await getEnv().IMAGES_BUCKET.put(key, data as any, { httpMetadata: { contentType: type } });
  return { url: `/api/images/${key}`, key };
}
