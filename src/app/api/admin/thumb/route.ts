import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { ADMIN_COOKIE, isAdmin } from '@/lib/server/store';
import { THUMB_MAX_BYTES, THUMB_TYPES, thumbsReady, uploadThumb } from '@/lib/server/thumbs';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (!isAdmin((await cookies()).get(ADMIN_COOKIE)?.value)) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 });
  if (!thumbsReady()) return NextResponse.json({ error: 'Uploads need the database. Add SUPABASE_URL and SUPABASE_SECRET_KEY.' }, { status: 503 });
  const form = await req.formData().catch(() => null);
  const file = form?.get('file');
  if (!file || typeof file === 'string') return NextResponse.json({ error: 'Choose an image first.' }, { status: 400 });
  if (!THUMB_TYPES[file.type]) return NextResponse.json({ error: 'Use a JPG, PNG or WebP image.' }, { status: 400 });
  if (file.size > THUMB_MAX_BYTES) return NextResponse.json({ error: 'That image is over 4 MB. Use a smaller one.' }, { status: 400 });
  try {
    const url = await uploadThumb(await file.arrayBuffer(), file.type);
    return NextResponse.json({ url });
  } catch {
    return NextResponse.json({ error: 'Could not upload. Check the Setup tab.' }, { status: 500 });
  }
}
