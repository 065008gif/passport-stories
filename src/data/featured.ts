/**
 * The five cards under "Latest Reels" on the home page: two Instagram reels, one Instagram post and two
 * YouTube Shorts. To feature a new one, swap its `href` for the reel, post or short's own link and update
 * its title. A card without its own link opens the channel's page.
 */
import { site } from './site';

export type FeaturedKind = 'reel' | 'post' | 'short';

export interface Featured {
  kind: FeaturedKind;
  title: string;
  href: string;
  /** an optional picture for the card (a full https:// image address) */
  thumb?: string;
}

export const FEATURED: Featured[] = [
  { kind: 'reel', title: 'A school day in Japan, start to finish', href: site.social.instagram },
  { kind: 'reel', title: 'Three weddings, three continents', href: site.social.instagram },
  { kind: 'post', title: 'Who leaves work first?', href: site.social.instagram },
  { kind: 'short', title: 'How Amsterdam cycles to work', href: site.social.youtube },
  { kind: 'short', title: 'Where does dinner start early?', href: site.social.youtube },
];
