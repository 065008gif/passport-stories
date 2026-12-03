/**
 * The home page's Latest Reels cards, editable from /admin > Reels. Saved as one JSON value in the
 * `settings` table (key `featured`). Until something is saved, the cards in src/data/featured.ts show.
 */
import { FEATURED, type Featured } from '@/data/featured';
import { getSetting, setSetting } from './store';

const KEY = 'featured';
const KINDS = new Set(['reel', 'post', 'short']);
const OK_HOST = /(^|\.)(instagram\.com|youtube\.com|youtu\.be)$/i;

export async function readFeatured(): Promise<Featured[]> {
  try {
    const s = await getSetting(KEY);
    if (!s) return FEATURED;
    const items = JSON.parse(s.value) as Featured[];
    return Array.isArray(items) && items.length ? items : FEATURED;
  } catch {
    return FEATURED;
  }
}

/** Checks every card; returns the cleaned list or an error message for the admin page. */
export function cleanFeatured(input: unknown): { items?: Featured[]; error?: string } {
  if (!Array.isArray(input)) return { error: 'Expected a list of cards.' };
  if (input.length < 1 || input.length > 12) return { error: 'Keep between 1 and 12 cards.' };
  const items: Featured[] = [];
  for (const [i, raw] of input.entries()) {
    const r = (raw || {}) as Record<string, unknown>;
    const n = i + 1;
    const kind = String(r.kind || '');
    const title = String(r.title || '').trim();
    const href = String(r.href || '').trim();
    const thumb = String(r.thumb || '').trim();
    if (!KINDS.has(kind)) return { error: `Card ${n}: pick Reel, Post or Short.` };
    if (title.length < 3 || title.length > 120) return { error: `Card ${n}: the title needs 3 to 120 characters.` };
    let u: URL;
    try {
      u = new URL(href);
    } catch {
      return { error: `Card ${n}: the link is not a full web address (it should start with https://).` };
    }
    if (u.protocol !== 'https:' || !OK_HOST.test(u.hostname)) return { error: `Card ${n}: the link must be an Instagram or YouTube address.` };
    if (kind === 'short' && !/youtu/i.test(u.hostname)) return { error: `Card ${n}: a Short needs a YouTube link.` };
    if (kind !== 'short' && !/instagram/i.test(u.hostname)) return { error: `Card ${n}: a Reel or Post needs an Instagram link.` };
    if (thumb) {
      try {
        if (new URL(thumb).protocol !== 'https:') throw new Error();
      } catch {
        return { error: `Card ${n}: the thumbnail must be a full https:// image address (or leave it empty).` };
      }
    }
    items.push({ kind: kind as Featured['kind'], title, href: u.toString(), ...(thumb ? { thumb } : {}) });
  }
  return { items };
}

export const saveFeatured = (items: Featured[]) => setSetting(KEY, JSON.stringify(items));
