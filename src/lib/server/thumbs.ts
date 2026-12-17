/**
 * Thumbnail uploads for the Latest Reels cards (admin only).
 * Images go to a public Supabase Storage bucket called "thumbs"; the bucket is
 * created on the first upload if it does not exist yet.
 */
const URL_ = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const KEY = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const BUCKET = 'thumbs';
export const THUMB_TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
export const THUMB_MAX_BYTES = 4 * 1024 * 1024;

export const thumbsReady = () => Boolean(URL_ && KEY);

const headers = (extra: Record<string, string> = {}) => ({ apikey: KEY, Authorization: `Bearer ${KEY}`, ...extra });

async function ensureBucket() {
  const res = await fetch(`${URL_}/storage/v1/bucket`, {
    method: 'POST',
    cache: 'no-store',
    headers: headers({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ id: BUCKET, name: BUCKET, public: true }),
  });
  // 200 = created; 400/409 = it already exists. Anything else is a real problem.
  if (!res.ok && res.status !== 400 && res.status !== 409) throw new Error(`Storage ${res.status}: ${(await res.text()).slice(0, 200)}`);
}

export async function uploadThumb(bytes: ArrayBuffer, type: string): Promise<string> {
  const ext = THUMB_TYPES[type];
  const name = `reel-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const put = () =>
    fetch(`${URL_}/storage/v1/object/${BUCKET}/${name}`, {
      method: 'POST',
      cache: 'no-store',
      headers: headers({ 'Content-Type': type, 'x-upsert': 'true', 'cache-control': '31536000' }),
      body: bytes,
    });
  let res = await put();
  if (!res.ok) {
    await ensureBucket();
    res = await put();
  }
  if (!res.ok) throw new Error(`Storage ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return `${URL_}/storage/v1/object/public/${BUCKET}/${name}`;
}
