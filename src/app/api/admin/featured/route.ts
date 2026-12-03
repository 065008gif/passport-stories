import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { ADMIN_COOKIE, NotConfigured, isAdmin } from '@/lib/server/store';
import { cleanFeatured, readFeatured, saveFeatured } from '@/lib/server/featured';

export const dynamic = 'force-dynamic';
const guard = async () => isAdmin((await cookies()).get(ADMIN_COOKIE)?.value);

export async function GET() {
  if (!(await guard())) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 });
  return NextResponse.json({ items: await readFeatured() });
}

export async function PUT(req: Request) {
  if (!(await guard())) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as { items?: unknown };
  const { items, error } = cleanFeatured(body.items);
  if (!items) return NextResponse.json({ error }, { status: 400 });
  try {
    await saveFeatured(items);
    return NextResponse.json({ ok: true, items });
  } catch (e) {
    return NextResponse.json({ error: e instanceof NotConfigured ? e.message : 'Could not save. Check the Setup tab.' }, { status: e instanceof NotConfigured ? 503 : 500 });
  }
}
