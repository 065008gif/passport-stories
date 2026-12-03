import { NextResponse } from 'next/server';
import { readFeatured } from '@/lib/server/featured';

export const dynamic = 'force-dynamic';

/** The Latest Reels cards for the home page (cached for a minute at the edge). */
export async function GET() {
  return NextResponse.json({ items: await readFeatured() }, { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } });
}
