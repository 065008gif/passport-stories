'use client';

/**
 * HERO: The Culture Map. An illustrated world at night, driven by the scroll.
 *
 * Nothing plays on its own: the hero is a tall runway with a sticky stage,
 * and the scroll position is the camera. Scrolling down (and back up) moves
 * through one painted world:
 *
 *   0.00  the whole world at once: a hanami picnic under the cherry tree (Japan),
 *         the London Eye, the Eiffel Tower, the lantern bridge (China), the
 *         Opera House, an alpine village under the Matterhorn and an aurora
 *         (Switzerland), and the Supertrees of Gardens by the Bay (Singapore)
 *   0.00 to 0.55  the layers drift apart by depth as you scroll
 *   0.55  closing: the camera walks down the path, the banks part, lanterns
 *         rush up while the globe section rises over the hero on a cloud edge
 *
 * Performance: the SVG art (cultureWorld.tsx) never animates by itself, so
 * it only repaints when the camera moves. Everything alive is painted on two
 * canvases: the sky behind the art (gradient, stars, moon, shooting stars,
 * and an aurora over the alps) and the light in front of it (water waves and reflections, lantern glow,
 * sky lanterns, petals in depth of field, fireflies, mist, steam). Reduced motion: the camera follows the scroll, nothing else moves.
 */
import { useEffect, useRef, useState } from 'react';
import CultureWorld, { SPOTS } from '@/components/home/cultureWorld';
import { flagSrc } from '@/components/Flag';
import PlaneFlight, { planeCue, FLIGHT, PAGE_FROM } from '@/components/home/PlaneFlight';
import { jetSeam } from '@/components/home/jetSeam';
import { LM } from '@/components/home/cultureLandmarks';
import { track } from '@/lib/analytics';

const W = 1600;
const H = 900;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
/** 0 before a, rises to 1 by b, holds, falls back to 0 by d. */
const bump = (v: number, a: number, b: number, c: number, d: number) => (v <= a || v >= d ? 0 : v < b ? smooth((v - a) / (b - a)) : v <= c ? 1 : smooth((d - v) / (d - c)));

type Shot = { p: number; cx: number; cy: number; s: number };
type Lantern = { x: number; y: number; vy: number; ph: number; size: number; d: number; glow: number; hot: number; tilt: number };
type Petal = { x: number; y: number; vx: number; vy: number; a: number; va: number; rot: number; vr: number; size: number; d: number; sp: number; blur: boolean; flat: number; life: number; land: number };
type Star = { x: number; y: number; r: number; ph: number; sp: number; big: boolean };
type Fly = { x: number; y: number; vx: number; vy: number; ph: number; d: number };
type Puff = { x: number; y: number; t: number; d: number; s: number };
type Ring = { x: number; y: number; t: number; s: number };

/** The camera path through the world, keyed by scroll progress. */
/**
 * visW / visH: how much of the world shows at zoom 1 (preserveAspectRatio slice).
 * Wide, short windows crop the bottom of the world, so the overview zooms out a
 * little (the art is drawn wider than 1600 for this) and keeps the people, the
 * boat and the lake in frame; the close shots ease their zoom the same way.
 */
/**
 * The scroll is a journey across the world, all one continuous camera move (no stops, no zooming in and out
 * between places): from the full view, forward to the lantern bridge; left under the cherry blossom and up to
 * the Alps; down onto the lake and across the water to Sydney; up into London and Paris; down to Rome; then back
 * to exactly the opening view, where the headline returns. After a short pause the camera lifts into the sky
 * and the globe section takes over. Progress `u` below runs 0..1 across the journey (0..CLOSE_AT of the scroll).
 */
type Key = { u: number; cx: number; cy: number; z: number };
/**
 * The scroll story: the full view, then into the middle (China and Switzerland), out and into the left (Japan),
 * out and into the right (the UK, Australia, France and Italy), and back out to exactly the opening view.
 * Each place is a stop the scroll settles on; between two places the camera eases out a little and back in.
 */
const JOURNEY: Key[] = [
  { u: 0.0, cx: 800, cy: -1, z: 1 }, // the full view (cy -1: the overview's own framing)
  { u: 0.24, cx: 700, cy: 555, z: 1.75 }, // the middle: the lantern bridge and the Swiss village
  { u: 0.5, cx: 190, cy: 655, z: 1.65 }, // the left: the cherry blossom picnic
  { u: 0.76, cx: 1450, cy: 610, z: 1.38 }, // the right: London, Sydney, Paris, Rome
  { u: 1.0, cx: 800, cy: -1, z: 1 }, // the full view again
];
/** how long each stop holds (in journey progress, either side of its centre) */
const HOLD = 0.055;
/** the destination card for each stop (none on the full view) */
export const STOPS: { u: number; countries: { name: string; slug: string }[] }[] = [
  { u: 0.24, countries: [{ name: 'China', slug: 'china' }, { name: 'Switzerland', slug: 'switzerland' }] },
  { u: 0.5, countries: [{ name: 'Japan', slug: 'japan' }] },
  {
    u: 0.76,
    countries: [
      { name: 'United Kingdom', slug: 'united-kingdom' },
      { name: 'Australia', slug: 'australia' },
      { name: 'France', slug: 'france' },
      { name: 'Italy', slug: 'italy' },
    ],
  },
];
/** travel titles of the old journey (kept empty: the destination card replaces them) */
export const LABELS: { u0: number; u1: number; x: number; y: number; d: number; place: string; line: string }[] = [];
const PATH = (phone: boolean, visW: number, visH: number): Shot[] => {
  const so = Math.max(visW / 2100, Math.min(1, visH / (phone ? 780 : 1000)));
  const hw = visH / so;
  const co = Math.max(450, 836 - hw * 0.44);
  return JOURNEY.map((j) => ({
    p: j.u,
    cx: j.cx,
    cy: j.cy < 0 ? co : phone ? Math.min(j.cy, co + 80) : j.cy,
    s: so * (phone ? 1 + (j.z - 1) * 0.45 : j.z),
  }));
};
/** the journey uses the whole of the hero's scroll; the next step flies the plane to the globe (see PlaneFlight) */
const CLOSE_AT = 1;
/** where the scroll settles: each stop of the journey (the globe section's arrival is added after these) */
const SNAP_P = JOURNEY.map((j) => j.u * CLOSE_AT);
/** The scroll journey through the world (camera, travel titles, sky lift into the globe). Off: the hero is one
 *  still panorama and the page simply scrolls on to the next section. Set true to bring the journey back. */
const SCROLL_STORY = true;
/** Test: aurora curtains over the mountains, merging into the night sky. Set false to remove. */
const AURORA = true;
/** The mountain now stands on the left (peak moved from x 1602 to 400); the aurora moves with it, unchanged. */
const AURORA_SHIFT = -1202;
/** The scene used to slide with the mouse; it now stays still (only the boats and the scene's own life move). */
const POINTER_PARALLAX = false;
/** firework colour pairs: gold, rose, violet, ice, emerald, coral */
const FW_PAL: [string, string][] = [['#ffd86a', '#fff6d0'], ['#ff5fa8', '#ffd0ea'], ['#b48cff', '#ffffff'], ['#6ae8ff', '#e8fbff'], ['#5cf0a0', '#e8fff0'], ['#ff8a4a', '#ffe0a0']];

function cameraAt(P: number, path: Shot[]) {
  // stop to stop: each place holds still for a moment; between places the camera glides with a soft ease,
  // easing out a little (a gentle zoom out) on the way from one close up to the next
  const u = Math.min(1, Math.max(0, P / CLOSE_AT));
  let i = 0;
  while (i < path.length - 2 && path[i + 1].p - HOLD <= u) i++;
  const a = path[i];
  const b = path[i + 1];
  const t0 = a.p + (i === 0 ? 0.03 : HOLD);
  const t1 = b.p - (i + 1 === path.length - 1 ? 0.03 : HOLD);
  const t = Math.min(1, Math.max(0, (u - t0) / Math.max(1e-6, t1 - t0)));
  const e = t * t * t * (t * (t * 6 - 15) + 10);
  const la = Math.log(a.s);
  const lb = Math.log(b.s);
  // the dip: halfway between two close ups the zoom eases back toward the full view
  const lo = Math.log(path[0].s);
  const dip = i > 0 && i + 1 < path.length - 1 ? Math.max(0, (la + lb) / 2 - lo) * 0.72 * Math.sin(Math.PI * e) : 0;
  return { p: P, cx: a.cx + (b.cx - a.cx) * e, cy: a.cy + (b.cy - a.cy) * e, s: Math.exp(la + (lb - la) * e - dip) };
}

/* sky palettes: night (lanterns, mountains) and blossom (purplish pink) */
const SKY_NIGHT = ['#0a0526', '#1c0e4a', '#36186e', '#62288e', '#a0429e'];
const SKY_PINK = ['#260a3c', '#5c1a6c', '#a2338c', '#dc5aa6', '#ff9ccb'];
const SKY_STOPS = [0, 0.38, 0.66, 0.86, 1];
const hex = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const NIGHT_RGB = SKY_NIGHT.map(hex);
const PINK_RGB = SKY_PINK.map(hex);

/* fixed lights in the painting: [x, y, depth, size, warm?, reflect-from-y] */
/** the four flowers on the water, at the positions of the old floating lanterns (left to right: lotus, lily, lotus, lily) */
const FLOWERS: { x: number; y: number; s: number; kind: 'lotus' | 'lily'; seed: number }[] = [
  { x: 640, y: 728, s: 0.7, kind: 'lotus', seed: 3 },
  { x: 690, y: 748, s: 1, kind: 'lily', seed: 7 },
  { x: 905, y: 752, s: 0.9, kind: 'lotus', seed: 11 },
  { x: 960, y: 732, s: 0.75, kind: 'lily', seed: 17 },
];
const BRIDGE_LAMPS = [680, 740, 800, 860, 920].map((x) => [x, 524 + (1 - Math.pow((x - 800) / 170, 2)) * 26 + 14] as const);
const LIGHTS: { x: number; y: number; d: number; r: number; c: 0 | 1; ry: number; rl: number; tint?: 'v' | 't' }[] = [
  ...BRIDGE_LAMPS.map(([x, y]) => ({ x, y, d: 0.42, r: 0.78, c: 0 as const, ry: 652, rl: 80 })),
  { x: 801, y: 492, d: 0.42, r: 0.75, c: 1, ry: 660, rl: 70 },
  // street lamps on the city waterfront, reflected in the lake
  ...LM.lamps.map((x) => ({ x, y: 579, d: 0.25, r: 0.26, c: 1 as const, ry: 616, rl: 30 })),
  // the Eiffel Tower (gold), the London Eye (lavender), the Opera House (pearl sails, warm base)
  { x: LM.eiffel.x, y: 490, d: 0.25, r: 0.9, c: 1, ry: 618, rl: 130 },
  { x: LM.eye.x, y: LM.eye.y, d: 0.25, r: 1.2, c: 1, ry: 618, rl: 90 },
  { x: LM.opera.x, y: 536, d: 0.25, r: 1.35, c: 1, ry: 0, rl: 0 },
  { x: LM.opera.x - 40, y: 566, d: 0.25, r: 0.8, c: 1, ry: 0, rl: 0 },
  { x: LM.opera.x + 60, y: 568, d: 0.25, r: 0.7, c: 1, ry: 0, rl: 0 },
  { x: LM.opera.x - 70, y: 594, d: 0.25, r: 0.4, c: 1, ry: 616, rl: 60 },
  { x: LM.opera.x + 10, y: 593, d: 0.25, r: 0.45, c: 1, ry: 616, rl: 64 },
  { x: LM.opera.x + 90, y: 592, d: 0.25, r: 0.4, c: 1, ry: 616, rl: 56 },
  // the boats' lanterns, reflected in the lake
  ...LM.boats.filter((b) => b.kind === 'sampan').map((b) => ({ x: b.x, y: b.y - (b.kind === 'hoian' ? 30 : 14), d: b.d, r: b.kind === 'hoian' ? 0.75 : 0.35, c: 1 as const, ry: b.y + 4, rl: b.kind === 'hoian' ? 46 : 22 })),
  // windows in the Swiss village
  ...LM.village.chalets.flatMap(([x, y, w]) => [-0.25, 0.25].map((f) => ({ x: x + f * w, y: y - w * 0.62 * 0.86 + 3, d: 0.25, r: 0.18, c: 1 as const, ry: 0, rl: 0 }))),
  // the Colosseum's lit arcades and the lamps on its path
  ...([1330, 1400, 1470] as const).map((x) => ({ x, y: 800, d: 0.68, r: 0.75, c: 1 as const, ry: 0, rl: 0 })),
  ...LM.coloLamps.map(([x, y]) => ({ x, y: y - 20, d: 0.68, r: 0.35, c: 1 as const, ry: 0, rl: 0 })),
  ...([
    [712, 798, 0.7],
    [888, 798, 0.7],
    [640, 862, 0.95],
    [960, 862, 0.95],
  ] as const).map(([x, y, r]) => ({ x, y, d: 1, r, c: 1 as const, ry: 0, rl: 0 })),
  // a soft golden glow from the hearts of the two lotus flowers, reflected faintly
  ...FLOWERS.filter((f) => f.kind === 'lotus' && false).map((f) => ({ x: f.x, y: f.y - 8 * f.s, d: 1, r: f.s * 0.2, c: 1 as const, ry: f.y + 8 * f.s, rl: 16 * f.s })),
];

/* warm pools of light on the ground: [x, y, depth, rx, ry] */
const POOLS: [number, number, number, number, number][] = [
  [200, 800, 0.68, 380, 90],
  [800, 840, 1, 190, 100],
  [800, 604, 0.42, 200, 44],
  [LM.opera.x, 596, 0.25, 170, 8],
  [478, 588, 0.25, 110, 10],
  [1600, 598, 0.25, 360, 10],
  [LM.colosseum.x, 828, 0.68, 250, 44],
  [1150, 890, 0.68, 120, 22],
  [1500, 712, 0.68, 380, 14],
];

/* where the water shows, in world units (between the banks, around the path) */
const WATER: [number, number][] = [
  [-300, 618], [1900, 618], [1900, 688], [1720, 690], [1560, 692], [1420, 696], [1340, 702], [1220, 712], [1150, 730], [1100, 760], [1080, 820], [1040, 862], [992, 888], [900, 820], [852, 772], [748, 772], [700, 820], [648, 858],
  [600, 894], [560, 930], [548, 872], [534, 824], [500, 782], [462, 742], [380, 722], [200, 698], [-60, 710], [-300, 716],
];

/** the header's height in pixels (the --header variable is in rem), read from the hero's sticky stage */
const headerPx = () => parseFloat(getComputedStyle(document.querySelector('.culture-stage') ?? document.body).top) || 0;

export default function CultureHero({ onPick }: { onPick?: (slug: string) => void }) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const cam = useRef<SVGGElement>(null);
  const skyCv = useRef<HTMLCanvasElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const labelEls = useRef<(HTMLDivElement | null)[]>([]);
  const destEls = useRef<(HTMLDivElement | null)[]>([]);
  const [spot, setSpot] = useState<string | null>(null);
  const onPickRef = useRef(onPick);
  onPickRef.current = onPick;

  useEffect(() => {
    // The plane is handed between the hero and the globe by PlaneFlight (it lands on the globe).
    void jetSeam;
  }, []);

  /* One scroll, one step. Inside the story a turn of the mouse wheel (or a trackpad swipe) glides the page to
     the next stop: the middle, Japan, the right, the full view, then on to the globe. One gesture is one step: the
     wheel's coasting tail is ignored, so the page never fights your scroll. Touch, keys and the scroll bar scroll
     natively; once they come fully to rest between two stops, the page eases gently onto the nearer one. */
  useEffect(() => {
    const hero = root.current;
    const st = stage.current;
    if (!SCROLL_STORY || !hero || !st || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let anim = 0;
    let timer = 0;
    let busy = false;
    let touching = false;
    let lastWheel = 0;
    let gestureUsed = false;
    let lastMag = 0;
    let cue = 0;
    const points = () => {
      const top = hero.getBoundingClientRect().top + window.scrollY;
      const run = Math.max(1, hero.offsetHeight - st.offsetHeight);
      const ex = document.getElementById('explore');
      const pts = SNAP_P.map((p) => Math.max(0, top - headerPx() + p * run));
      if (ex) pts.push(ex.getBoundingClientRect().top + window.scrollY - headerPx());
      return pts;
    };
    const glide = (to: number, last: boolean, flightDur = 0) => {
      cancelAnimationFrame(anim);
      const y0 = window.scrollY;
      const d = to - y0;
      if (Math.abs(d) < 1) return;
      // the camera moves take a little over a second; the flight to the globe a touch longer
      const dur = flightDur || (last ? 1900 : 1150);
      const t0 = performance.now();
      busy = true;
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / dur);
        // with the plane: a smooth sine glide, so the globe rises evenly to meet it
        const e = flightDur ? (1 - Math.cos(Math.PI * t)) / 2 : t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        window.scrollTo({ top: y0 + d * e, behavior: 'instant' as ScrollBehavior });
        if (t < 1) anim = requestAnimationFrame(step);
        else busy = false;
      };
      anim = requestAnimationFrame(step);
    };
    const nearest = (pts: number[], y: number) => {
      let k = 0;
      for (let i = 1; i < pts.length; i++) if (Math.abs(pts[i] - y) < Math.abs(pts[k] - y)) k = i;
      return k;
    };
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      const pts = points();
      const y = window.scrollY;
      const lastIdx = pts.length - 1;
      const dir = Math.sign(e.deltaY);
      // outside the story the page scrolls as usual
      if (y < pts[0] - 2 || y > pts[lastIdx] + 2) return;
      if ((dir > 0 && y >= pts[lastIdx] - 2) || (dir < 0 && y <= pts[0] + 2) || dir === 0) return;
      e.preventDefault();
      const now = performance.now();
      const mag = Math.abs(e.deltaY);
      // a new gesture: a pause in the wheel, and not the dying tail of the last swipe (whose steps keep shrinking)
      const gap = now - lastWheel;
      const tail = gap < 700 && mag < lastMag * 0.85;
      const fresh = gap > 280 && !tail;
      lastWheel = now;
      lastMag = mag;
      if (fresh) gestureUsed = false;
      if (busy || gestureUsed || Math.abs(e.deltaY) < 2) return;
      gestureUsed = true;
      const k = nearest(pts, y);
      let to = k;
      if (dir > 0) to = pts[k] > y + 2 ? k : Math.min(lastIdx, k + 1);
      else to = pts[k] < y - 2 ? k : Math.max(0, k - 1);
      if (dir > 0 && to === lastIdx && Math.abs(y - pts[lastIdx - 1]) < 4) {
        // from the full view on to the globe: one even flight; the page starts sliding the globe up part way in and
        // arrives exactly as the plane touches down
        planeCue.at = performance.now();
        busy = true;
        cue = window.setTimeout(() => {
          busy = false;
          glide(pts[to], true, FLIGHT * (1 - PAGE_FROM));
        }, FLIGHT * PAGE_FROM);
        return;
      }
      glide(pts[to], to === lastIdx || k === lastIdx);
    };
    const settle = () => {
      if (touching || busy) return;
      const pts = points();
      const y = window.scrollY;
      if (y < pts[0] - 2 || y > pts[pts.length - 1] - 2) return;
      const k = nearest(pts, y);
      if (Math.abs(pts[k] - y) > 3) glide(pts[k], k === pts.length - 1);
    };
    const onScroll = () => {
      if (busy) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(settle, 260);
    };
    const onTouchStart = () => {
      touching = true;
      if (busy) {
        cancelAnimationFrame(anim);
        busy = false;
      }
    };
    const onTouchEnd = () => {
      touching = false;
      onScroll();
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      cancelAnimationFrame(anim);
      window.clearTimeout(timer);
      window.clearTimeout(cue);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, []);

  /* The title and globe drift up into place as the globe section's sky arrives
     (the sky itself never moves, so the two skies stay joined). */
  useEffect(() => {
    const ex = document.getElementById('explore');
    if (!ex || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const parts = Array.from(ex.querySelectorAll<HTMLElement>('.explore-sky > *'));
    if (!parts.length) return;
    let last = -1;
    let raf = 0;
    const update = () => {
      raf = 0;
      const t = clamp((window.innerHeight - ex.getBoundingClientRect().top) / (window.innerHeight * 0.9));
      const e = ease(t);
      if (Math.abs(e - last) < 0.002) return;
      last = e;
      parts.forEach((el, i) => {
        const ei = ease(clamp(t * 1.15 - i * 0.12));
        if (ei >= 0.999) {
          el.style.transform = '';
          el.style.opacity = '';
        } else {
          el.style.transform = `translate3d(0, ${((1 - ei) * 70).toFixed(1)}px, 0)`;
          el.style.opacity = ei.toFixed(3);
        }
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      parts.forEach((el) => {
        el.style.transform = '';
        el.style.opacity = '';
      });
    };
  }, []);

  useEffect(() => {
    const el = root.current;
    const st = stage.current;
    const sv = svg.current;
    const camG = cam.current;
    const canvas = cv.current;
    const skyCanvas = skyCv.current;
    if (!el || !st || !sv || !camG || !canvas || !skyCanvas) return;
    // the camera is applied to the whole SVG with a CSS transform (see applyCamera); the inner group stays put
    camG.removeAttribute('transform');
    const ctx = canvas.getContext('2d');
    const sky = skyCanvas.getContext('2d', { alpha: false });
    if (!ctx || !sky) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const phone = () => st.clientWidth < 768;
    const layers = Array.from(sv.querySelectorAll<SVGGElement>('[data-depth]')).map((g) => ({ g, d: parseFloat(g.dataset.depth || '0'), last: '' }));
    const bankL = sv.querySelector<SVGGElement>('#cw-bank-l');
    const bankR = sv.querySelector<SVGGElement>('#cw-bank-r');
    const fore = sv.querySelector<SVGGElement>('#cw-fore');

    /* ------------------------------ state ------------------------------ */
    let path = PATH(phone(), 1600, 900);
    const c = { ...path[0] };
    const ptr = { x: 0, y: 0, tx: 0, ty: 0, sx: -1, sy: -1, over: false };
    let Ps = -1;
    let lastP = 0;
    let vw = 1;
    let vh = 1;
    let dpr = 1;
    let k = 1;
    let ox = 0;
    let oy = 0;
    let raf = 0;
    let visible = true;
    let last = performance.now();
    let T = 0; // animation clock (seconds)
    let scrollPar = 0; // 0 to 1 while the scene is in view: layers drift apart by depth
    let wasRevealed = false;
    let camKey = '';
    let svgZ = 1.8;
    const vars: Record<string, string> = {};

    // the headline's fade lives on the headline itself: a variable set on the stage would make the browser
    // restyle every element of the painting (thousands) on each frame it changes
    const copyEl = st.querySelector<HTMLElement>('.culture-copy');
    const startEl = st.querySelector<HTMLElement>('.culture-start');
    const setVar = (n: string, v: string) => {
      if (vars[n] !== v) {
        vars[n] = v;
        (n === '--words' && copyEl ? copyEl : st).style.setProperty(n, v);
      }
    };

    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    const size = () => {
      vw = st.clientWidth;
      vh = st.clientHeight;
      dpr = Math.min(phone() ? 2 : 1.75, window.devicePixelRatio || 1);
      for (const cvs of [canvas, skyCanvas]) {
        cvs.width = Math.round(vw * dpr);
        cvs.height = Math.round(vh * dpr);
      }
      k = Math.max(vw / W, vh / H);
      ox = (vw - W * k) / 2;
      oy = (vh - H * k) / 2;
      svgZ = phone() ? 1.35 : 1.8;
      sv.style.width = `${(vw * svgZ).toFixed(0)}px`;
      sv.style.height = `${(vh * svgZ).toFixed(0)}px`;
      camKey = '';
      path = PATH(phone(), vw / k, vh / k);
      camKey = '';
    };
    size();

    const layerShift = (d: number) => ({ x: -ptr.x * d * 22, y: -ptr.y * d * 12 - scrollPar * d * 34 });
    // the sky (painted only on the canvas) trails the camera a little, for depth; everything else moves as one
    const skyLag = (d: number) => (d < 0.2 ? 0.12 : 0);
    const sx = (wx: number, d: number) => ox + k * ((wx - ptr.x * d * 22 + (c.cx - 800) * skyLag(d) - c.cx) * c.s + W / 2);
    const sy = (wy: number, d: number) => oy + k * ((wy - ptr.y * d * 12 - scrollPar * d * 34 + (c.cy - path[path.length - 1].cy) * skyLag(d) - c.cy) * c.s + H / 2);
    const toWorld = (x: number, y: number, d: number) => {
      const sh = layerShift(d);
      return { x: ((x - ox) / k - W / 2) / c.s + c.cx - sh.x, y: ((y - oy) / k - H / 2) / c.s + c.cy - sh.y };
    };

    /* ------------------------------ sprites ------------------------------ */
    const mk = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
      const cvs = document.createElement('canvas');
      cvs.width = w;
      cvs.height = h;
      draw(cvs.getContext('2d')!);
      return cvs;
    };
    const radial = (r: number, stops: [number, string][]) =>
      mk(r * 2, r * 2, (g) => {
        const grd = g.createRadialGradient(r, r, 0, r, r, r);
        stops.forEach(([o, col]) => grd.addColorStop(o, col));
        g.fillStyle = grd;
        g.fillRect(0, 0, r * 2, r * 2);
      });
    const halo = radial(64, [[0, 'rgba(255,236,170,1)'], [0.18, 'rgba(255,196,96,0.7)'], [0.5, 'rgba(255,120,50,0.22)'], [1, 'rgba(255,80,40,0)']]);
    const haloCool = radial(64, [[0, 'rgba(255,244,214,1)'], [0.2, 'rgba(255,206,120,0.55)'], [1, 'rgba(255,150,60,0)']]);
    const flame = radial(32, [[0, 'rgba(255,255,245,1)'], [0.35, 'rgba(255,224,140,0.9)'], [1, 'rgba(255,150,60,0)']]);
    const bokeh = radial(64, [[0, 'rgba(255,210,140,0.5)'], [0.7, 'rgba(255,170,100,0.4)'], [0.86, 'rgba(255,150,100,0.16)'], [1, 'rgba(255,140,90,0)']]);
    const starDot = radial(16, [[0, 'rgba(255,255,255,1)'], [0.25, 'rgba(230,225,255,0.85)'], [1, 'rgba(200,190,255,0)']]);
    const starBig = mk(64, 64, (g) => {
      const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      grd.addColorStop(0, 'rgba(255,255,255,1)');
      grd.addColorStop(0.12, 'rgba(235,230,255,0.9)');
      grd.addColorStop(0.4, 'rgba(190,170,255,0.18)');
      grd.addColorStop(1, 'rgba(160,140,255,0)');
      g.fillStyle = grd;
      g.fillRect(0, 0, 64, 64);
      g.fillStyle = 'rgba(255,255,255,0.85)';
      g.beginPath();
      g.moveTo(32, 2);
      g.lineTo(33.2, 30.8);
      g.lineTo(62, 32);
      g.lineTo(33.2, 33.2);
      g.lineTo(32, 62);
      g.lineTo(30.8, 33.2);
      g.lineTo(2, 32);
      g.lineTo(30.8, 30.8);
      g.closePath();
      g.fill();
    });
    const moonGlow = radial(128, [[0, 'rgba(255,250,235,0.55)'], [0.2, 'rgba(220,205,255,0.22)'], [0.55, 'rgba(170,140,255,0.08)'], [1, 'rgba(140,110,255,0)']]);
    const fireGlow = radial(24, [[0, 'rgba(250,255,200,1)'], [0.2, 'rgba(220,255,140,0.8)'], [1, 'rgba(170,255,90,0)']]);
    const mistSp = radial(64, [[0, 'rgba(214,200,255,0.55)'], [0.6, 'rgba(190,170,255,0.2)'], [1, 'rgba(170,150,255,0)']]);
    const steamSp = radial(32, [[0, 'rgba(255,250,245,0.7)'], [0.6, 'rgba(255,240,235,0.25)'], [1, 'rgba(255,240,235,0)']]);
    const haloViolet = radial(64, [[0, 'rgba(240,220,255,1)'], [0.22, 'rgba(180,130,255,0.6)'], [1, 'rgba(120,70,255,0)']]);
    const haloTeal = radial(64, [[0, 'rgba(220,255,255,1)'], [0.22, 'rgba(90,220,255,0.6)'], [1, 'rgba(40,140,255,0)']]);
    const auraRose = radial(64, [[0, 'rgba(255,40,170,0.9)'], [0.4, 'rgba(255,30,150,0.35)'], [1, 'rgba(255,0,120,0)']]);
    const auraViolet = radial(64, [[0, 'rgba(160,60,255,0.9)'], [0.4, 'rgba(140,40,255,0.35)'], [1, 'rgba(110,0,255,0)']]);
    const auraCyan = radial(64, [[0, 'rgba(0,210,255,0.85)'], [0.4, 'rgba(0,170,255,0.3)'], [1, 'rgba(0,120,255,0)']]);
    const pinkBloom = radial(128, [[0, 'rgba(255,120,190,0.55)'], [0.45, 'rgba(255,90,170,0.2)'], [1, 'rgba(255,60,150,0)']]);
    const sparkle = mk(32, 32, (g) => {
      const grd = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      grd.addColorStop(0, 'rgba(255,255,255,1)');
      grd.addColorStop(0.3, 'rgba(255,200,230,0.5)');
      grd.addColorStop(1, 'rgba(255,150,200,0)');
      g.fillStyle = grd;
      g.fillRect(0, 0, 32, 32);
      g.fillStyle = '#fff';
      g.fillRect(15.4, 2, 1.2, 28);
      g.fillRect(2, 15.4, 28, 1.2);
    });

    // cherry petals: a rounded petal with a notch, shaded from a deep base to a pale tip,
    // drawn sharp (mid ground) and soft (out of focus, close to the camera)
    const PETAL_COLS: [string, string, string][] = [
      ['#ff4f9c', '#ff9ccb', '#fff0f7'],
      ['#ff6fae', '#ffb8da', '#ffffff'],
      ['#e8388a', '#ff86bf', '#ffe2f0'],
      ['#ff86b8', '#ffd0e6', '#ffffff'],
    ];
    const petalShape = (g: CanvasRenderingContext2D, s: number, cols: [string, string, string], back: boolean) => {
      const grd = g.createLinearGradient(0, s, 0, -s);
      grd.addColorStop(0, back ? cols[0] : cols[0]);
      grd.addColorStop(0.45, back ? cols[0] : cols[1]);
      grd.addColorStop(1, back ? cols[1] : cols[2]);
      g.fillStyle = grd;
      g.beginPath();
      g.moveTo(0, s);
      g.bezierCurveTo(-s * 1.05, s * 0.45, -s * 0.95, -s * 0.85, -s * 0.2, -s);
      g.lineTo(0, -s * 0.7);
      g.lineTo(s * 0.2, -s);
      g.bezierCurveTo(s * 0.95, -s * 0.85, s * 1.05, s * 0.45, 0, s);
      g.fill();
      g.strokeStyle = back ? 'rgba(120,10,60,0.25)' : 'rgba(170,20,80,0.28)';
      g.lineWidth = s * 0.05;
      g.beginPath();
      g.moveTo(0, s * 0.9);
      g.quadraticCurveTo(s * 0.06, 0, 0, -s * 0.6);
      g.stroke();
    };
    const PS = 48;
    const petalSprites = PETAL_COLS.map((cols) =>
      [false, true].map((back) => {
        const sharp = mk(PS, PS, (g) => {
          g.translate(PS / 2, PS / 2);
          petalShape(g, PS * 0.42, cols, back);
        });
        // a soft copy: shrink, then let bilinear filtering blur it back up
        const tiny = mk(10, 10, (g) => g.drawImage(sharp, 0, 0, 10, 10));
        const soft = mk(PS, PS, (g) => {
          g.imageSmoothingQuality = 'high';
          g.drawImage(tiny, 0, 0, PS, PS);
        });
        return { sharp, soft };
      }),
    );

    /* ----------------------------- particles ----------------------------- */
    const lanterns: Lantern[] = [];
    // only the lanterns the couple on the bridge let go: a few, rising slowly and fading high up
    const newLantern = (low: boolean): Lantern => ({
      x: rand(700, 900),
      y: low ? rand(500, 516) : rand(200, 500),
      vy: rand(8, 13),
      ph: rand(0, Math.PI * 2),
      size: rand(0.8, 1.05),
      d: 0.42,
      glow: rand(0.8, 1),
      hot: 0,
      tilt: rand(-0.12, 0.12),
    });
    const nLanterns = reduce ? 4 : phone() ? 5 : 8;
    for (let i = 0; i < nLanterns; i++) lanterns.push(newLantern(false));
    lanterns.sort((a, b) => a.d - b.d);

    // fewer stars over the blossom and the bridge; the mountains keep their bright sky
    const stars: Star[] = Array.from({ length: phone() ? 160 : 280 }, () => {
      const big = Math.random() < 0.07;
      return { x: rand(-500, 2100), y: rand(-420, 560) * (Math.random() < 0.6 ? 0.7 : 1), r: big ? rand(10, 18) : rand(0.7, 1.9), ph: rand(0, 6.28), sp: rand(0.6, 2.6), big };
    }).filter((s) => s.x > 1150 || Math.random() < 0.3);
    let shoot: { x: number; y: number; vx: number; vy: number; t: number } | null = null;
    let nextShoot = 2;

    // the top edge of the green bank, left of the water (world units)
    const bankTop = (x: number) =>
      x < 200 ? 716 - (x + 300) * 0.034 : x < 380 ? 699 + (x - 200) * 0.13 : x < 500 ? 722 + (x - 380) * 0.5 : x < 548 ? 782 + (x - 500) * 1.9 : 872 + (x - 548) * 6.3;
    const petals: Petal[] = [];
    const addPetal = (x: number, y: number, d: number, kick = 0, blur = false) => {
      if (petals.length > 520) return;
      // petals live only over the green bank: anything spawned above it starts just inside its top edge
      if (x > 545) return;
      petals.push({
        x,
        y,
        vx: rand(6, 26) + kick * rand(-1, 0.4),
        vy: rand(4, 14) - kick * rand(0, 0.5),
        a: rand(0, 6.28),
        va: rand(1.8, 4.8) * (Math.random() < 0.5 ? -1 : 1),
        rot: rand(0, 6.28),
        vr: rand(-1.4, 1.4),
        size: rand(5, 8) * (blur ? rand(1.3, 1.9) : 1),
        d,
        sp: (Math.random() * PETAL_COLS.length) | 0,
        blur,
        flat: 0,
        life: 1,
        land: rand(bankTop(x) + 8, Math.min(900, bankTop(x) + 170)),
      });
    };
    // twinkles in the blossom canopy
    const TS = LM.treeScale;
    const tw = (x: number, y: number) => [x * TS - 60, 830 + (y - 830) * TS] as const;
    const canopy0 = [
      [-130, 470, 92, 70],
      [-20, 405, 120, 86],
      [115, 420, 118, 82],
      [225, 480, 78, 58],
      [-185, 545, 70, 52],
      [50, 500, 120, 70],
      [-65, 525, 95, 58],
    ];
    const canopy = canopy0.map(([x, y, rx, ry]) => [x * TS, 830 + (y - 830) * TS, rx * TS, ry * TS]);
    const twinkles = Array.from({ length: phone() ? 30 : 60 }, () => {
      const [x, y, rx, ry] = canopy[(Math.random() * canopy.length) | 0];
      const a = rand(0, 6.28);
      const r = Math.sqrt(Math.random()) * 0.85;
      return { x: x + Math.cos(a) * rx * r, y: y + Math.sin(a) * ry * r, ph: rand(0, 6.28), sp: rand(0.8, 2.2), s: rand(0.6, 1.2) };
    });

    const flies: Fly[] = Array.from({ length: reduce ? 0 : phone() ? 18 : 34 }, (_, i) => ({
      x: i < 24 ? rand(1200, 1880) : rand(-20, 500),
      y: i < 24 ? rand(610, 900) : rand(600, 820),
      vx: rand(-8, 8),
      vy: rand(-6, 6),
      ph: rand(0, 6.28),
      d: 0.68,
    }));
    const mists = Array.from({ length: 0 }, (_, i) => ({ x: rand(980, 1720), y: 628 + (i % 4) * 16 + rand(-6, 6), w: rand(260, 440), h: rand(30, 52), v: rand(5, 13), d: 0.6 }));
    const puffs: Puff[] = [];
    let puffT = 0;
    const fws: { x: number; y: number; px: number; py: number; vx: number; vy: number; life: number; c: string; s: number; drag: number; g: number; crackle?: boolean }[] = [];
    const rockets: { x: number; y: number; tx: number; ty: number; t: number; kind: number; pal: number }[] = [];
    const flashes: { x: number; y: number; life: number; c: string }[] = [];
    let fwT = 0.6;
    const rings: Ring[] = [];

    /* ------------------------------ camera ------------------------------ */
    const applyCamera = (closeP: number) => {
      const key = `${c.cx.toFixed(2)}|${c.cy.toFixed(2)}|${c.s.toFixed(4)}`;
      if (key !== camKey) {
        camKey = key;
        // the world is painted once at Z times the stage size; the camera is a composited transform of that
        // picture, so scrolling never repaints the illustration (screen = ox + k * ((wx - cx) * s + W / 2))
        const tx = ox + k * (W / 2 - c.cx * c.s) - c.s * ox;
        const ty = oy + k * (H / 2 - c.cy * c.s) - c.s * oy;
        sv.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${(c.s / svgZ).toFixed(5)})`;
      }
      const part = ease(clamp((closeP - 0.05) / 0.75));
      for (const L of layers) {
        const sh = layerShift(L.d);
        const t = `translate(${sh.x.toFixed(1)} ${sh.y.toFixed(1)})`;
        if (t !== L.last) {
          L.last = t;
          L.g.setAttribute('transform', t);
        }
      }
      const pt = part.toFixed(3);
      if (vars._part !== pt) {
        vars._part = pt;
        bankL?.setAttribute('transform', `translate(${(-part * 760).toFixed(1)} ${(part * 60).toFixed(1)})`);
        bankR?.setAttribute('transform', `translate(${(part * 760).toFixed(1)} ${(part * 60).toFixed(1)})`);
        if (fore) fore.style.opacity = String(1 - part * 0.9);
      }
      if (fore) {
        const sh = layerShift(1);
        const t = `translate(${sh.x.toFixed(1)} ${(sh.y + part * 260).toFixed(1)})`;
        if (fore.getAttribute('transform') !== t) fore.setAttribute('transform', t);
      }
      const uJ = clamp(Ps / CLOSE_AT);
      const words = reduce ? 1 - closeP : Math.max(1 - smooth(clamp(uJ / 0.05)), smooth(clamp((uJ - 0.93) / 0.05)));
      setVar('--words', words.toFixed(3));
      // travel titles: one at a time on its own stretch of the journey, beside its subject; constant size
      {
        const uL = clamp(Ps / CLOSE_AT);
        LABELS.forEach((L, i) => {
          const node = labelEls.current[i];
          if (!node) return;
          const span = L.u1 - L.u0;
          const fade = Math.min(0.03, span * 0.3);
          const v = reduce ? 0 : smooth(clamp((uL - L.u0) / fade)) * (1 - smooth(clamp((uL - (L.u1 - fade)) / fade)));
          const o = v.toFixed(3);
          if (node.dataset.o !== o) {
            node.dataset.o = o;
            node.style.opacity = o;
            node.style.setProperty('--v', o);
          }
          if (v > 0.001) {
            let x = sx(L.x, L.d);
            const y = sy(L.y, L.d);
            const half = (node.offsetWidth || 200) / 2 + 10;
            x = Math.min(vw - half, Math.max(half, x));
            const yy = Math.min(vh - 60, Math.max(90, y));
            node.style.transform = `translate3d(${x.toFixed(1)}px, ${yy.toFixed(1)}px, 0) translate(-50%, -50%)`;
          }
        });
      }
      // the destination card for the place in view: in as the camera arrives, out as it leaves
      STOPS.forEach((S, i) => {
        const node = destEls.current[i];
        if (!node) return;
        const v = reduce ? 0 : smooth(clamp((uJ - (S.u - HOLD - 0.07)) / 0.07)) * (1 - smooth(clamp((uJ - (S.u + HOLD)) / 0.06)));
        const o = v.toFixed(3);
        if (node.dataset.v !== o) {
          node.dataset.v = o;
          node.style.setProperty('--v', o);
          node.style.visibility = v > 0.001 ? 'visible' : 'hidden';
        }
      });
      // the scroll cue and the skip button are not shown any more, so their variables stay put (changing a
      // variable on the stage restyles the whole painting)
      setVar('--close', closeP.toFixed(3));
      const rv = words > 0.5 && closeP < 0.2;
      if (rv !== wasRevealed) {
        wasRevealed = rv;
        // toggled straight on the headline (no re-render, no restyle of the whole painting)
        copyEl?.classList.toggle('is-revealed', rv);
        startEl?.setAttribute('aria-hidden', String(rv));
      }
    };

    /* ------------------------------ drawing ------------------------------ */
    const drawSky = (pink: number, starVis: number, dt: number) => {
      sky.setTransform(dpr, 0, 0, dpr, 0, 0);
      const top = sy(-260, 0.02);
      const hor = sy(612, 0.02);
      const g = sky.createLinearGradient(0, top, 0, hor);
      for (let i = 0; i < SKY_STOPS.length; i++) {
        const a = NIGHT_RGB[i];
        const b = PINK_RGB[i];
        g.addColorStop(SKY_STOPS[i], `rgb(${Math.round(a[0] + (b[0] - a[0]) * pink)},${Math.round(a[1] + (b[1] - a[1]) * pink)},${Math.round(a[2] + (b[2] - a[2]) * pink)})`);
      }
      sky.fillStyle = g;
      sky.fillRect(0, 0, vw, vh);

      // aurora: soft green to violet curtains above the alps, fading into the sky
      if (AURORA && starVis > 0.1) {
        sky.globalCompositeOperation = 'screen';
        const bands = [
          { x0: 1300, x1: 2000, y: 470, h: 380, ph: 0, a: 1 },
          { x0: 1380, x1: 1980, y: 410, h: 300, ph: 2.1, a: 1 },
          { x0: 1330, x1: 1820, y: 490, h: 230, ph: 4.2, a: 0.8 },
          { x0: 1500, x1: 2000, y: 360, h: 220, ph: 5.3, a: 0.7 },
        ].map((b) => ({ ...b, x0: b.x0 + AURORA_SHIFT, x1: b.x1 + AURORA_SHIFT }));
        for (const b of bands) {
          const yb = sy(b.y, 0.05);
          const yt = sy(b.y - b.h, 0.05);
          const g = sky.createLinearGradient(0, yb + 30, 0, yt);
          g.addColorStop(0, 'rgba(20,230,140,0)');
          g.addColorStop(0.1, 'rgba(40,255,150,1)');
          g.addColorStop(0.3, 'rgba(30,235,180,0.78)');
          g.addColorStop(0.6, 'rgba(30,180,245,0.5)');
          g.addColorStop(0.85, 'rgba(40,110,240,0.18)');
          g.addColorStop(1, 'rgba(40,90,230,0)');
          sky.fillStyle = g;
          const step = 14;
          for (let x = b.x0; x < b.x1; x += step) {
            const f = (x - b.x0) / (b.x1 - b.x0);
            const edge = Math.sin(f * Math.PI);
            const ray = 0.45 + 0.55 * Math.abs(Math.sin(x * 0.05 + T * 1.1 + b.ph) * Math.sin(x * 0.011 - T * 0.4)) + 0.12 * Math.sin(x * 0.21 + T * 3);
            const wave = (xx: number) => Math.sin(xx * 0.006 + T * 0.35 + b.ph) * 34 + Math.sin(xx * 0.017 - T * 0.6) * 10;
            sky.globalAlpha = Math.max(0, b.a * edge * ray * starVis);
            const xa = sx(x, 0.05);
            const xb = sx(x + step + 1, 0.05);
            const da = (wave(x) * k * Math.sqrt(c.s));
            const db = (wave(x + step) * k * Math.sqrt(c.s));
            sky.beginPath();
            sky.moveTo(xa, yb + 30 + da);
            sky.lineTo(xb, yb + 30 + db);
            sky.lineTo(xb, yt + db * 0.6);
            sky.lineTo(xa, yt + da * 0.6);
            sky.closePath();
            sky.fill();
          }
        }
        sky.globalAlpha = 1;
        sky.globalCompositeOperation = 'source-over';
      }

      // the moon, high above the lake
      const mx = sx(1215, 0.04);
      const my = sy(150, 0.04);
      const mr = 26 * k * Math.sqrt(c.s);
      sky.globalCompositeOperation = 'lighter';
      sky.globalAlpha = 0.9 - pink * 0.35;
      sky.drawImage(moonGlow, mx - mr * 7, my - mr * 7, mr * 14, mr * 14);
      sky.globalAlpha = 1;
      sky.globalCompositeOperation = 'source-over';
      const md = sky.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, mr * 0.1, mx, my, mr);
      md.addColorStop(0, '#ffffff');
      md.addColorStop(0.7, '#fbf4ff');
      md.addColorStop(1, '#e2d6ff');
      sky.fillStyle = md;
      sky.beginPath();
      sky.arc(mx, my, mr, 0, Math.PI * 2);
      sky.fill();
      sky.fillStyle = 'rgba(150,130,200,0.16)';
      for (const [dx, dy, r] of [
        [0.3, -0.2, 0.22],
        [-0.25, 0.3, 0.16],
        [0.1, 0.42, 0.1],
      ]) {
        sky.beginPath();
        sky.arc(mx + dx * mr, my + dy * mr, r * mr, 0, Math.PI * 2);
        sky.fill();
      }

      // stars: brightest in the black sky, fading as it turns pink
      if (starVis > 0.02) {
        sky.globalCompositeOperation = 'lighter';
        const grow = Math.sqrt(c.s);
        for (const s of stars) {
          const x = sx(s.x, 0.03);
          const y = sy(s.y, 0.03);
          if (x < -20 || x > vw + 20 || y < -20 || y > hor) continue;
          const tw = reduce ? 0.8 : 0.55 + 0.45 * Math.sin(T * s.sp + s.ph);
          const fade = clamp((hor - y) / (vh * 0.25));
          sky.globalAlpha = starVis * tw * fade;
          if (s.big) {
            const r = s.r * (0.8 + tw * 0.4) * grow;
            sky.drawImage(starBig, x - r, y - r, r * 2, r * 2);
          } else {
            const r = s.r * 2.6 * grow;
            sky.drawImage(starDot, x - r, y - r, r * 2, r * 2);
          }
        }
        // a shooting star now and then
        if (!reduce) {
          nextShoot -= dt;
          if (!shoot && nextShoot < 0 && starVis > 0.5) {
            shoot = { x: rand(vw * 0.1, vw * 0.9), y: rand(0, vh * 0.25), vx: rand(-900, -500), vy: rand(260, 420), t: 0 };
            nextShoot = rand(4, 9);
          }
          if (shoot) {
            shoot.t += dt;
            shoot.x += shoot.vx * dt;
            shoot.y += shoot.vy * dt;
            const a = Math.sin(clamp(shoot.t / 0.9) * Math.PI) * starVis;
            const tl = sky.createLinearGradient(shoot.x, shoot.y, shoot.x - shoot.vx * 0.22, shoot.y - shoot.vy * 0.22);
            tl.addColorStop(0, `rgba(255,255,255,${a.toFixed(3)})`);
            tl.addColorStop(1, 'rgba(200,180,255,0)');
            sky.globalAlpha = 1;
            sky.strokeStyle = tl;
            sky.lineWidth = 2;
            sky.beginPath();
            sky.moveTo(shoot.x, shoot.y);
            sky.lineTo(shoot.x - shoot.vx * 0.22, shoot.y - shoot.vy * 0.22);
            sky.stroke();
            if (shoot.t > 0.9) shoot = null;
          }
        }
        sky.globalAlpha = 1;
        sky.globalCompositeOperation = 'source-over';
      }
    };

    const waterPath = () => {
      ctx.beginPath();
      WATER.forEach(([x, y], i) => (i ? ctx.lineTo(sx(x, 0.42), sy(y, 0.42)) : ctx.moveTo(sx(x, 0.42), sy(y, 0.42))));
      ctx.closePath();
    };

    const drawWater = (pink: number) => {
      ctx.save();
      waterPath();
      ctx.clip();
      const sc = k * c.s;
      // moving wave lines, denser and brighter near the horizon
      const rows = 34;
      for (let r = 0; r < rows; r++) {
        const f = r / rows;
        const wy = 614 + Math.pow(f, 1.5) * 330;
        const y = sy(wy, 0.42);
        if (y < -10 || y > vh + 10) continue;
        const speed = 10 + r * 1.6;
        const segLen = (24 + f * 70) * sc;
        const gap = 150 + (r % 3) * 37;
        const a = (0.1 + (1 - f) * 0.22) * (reduce ? 0.7 : 1);
        ctx.strokeStyle = `rgba(${Math.round(170 + pink * 60)},${Math.round(190 - pink * 50)},255,${(a * 1.25).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.7, (0.8 + f * 1.4) * sc * 0.55);
        ctx.beginPath();
        const off = ((r * 97 + T * speed * (r % 2 ? 1 : -0.6)) % gap + gap) % gap;
        for (let wx = -60 - gap + off; wx < 1700; wx += gap) {
          const yy = y + Math.sin(T * 1.6 + wx * 0.02 + r) * 1.4 * sc;
          const x0 = sx(wx, 0.42);
          if (x0 > vw || x0 + segLen < 0) continue;
          ctx.moveTo(x0, yy);
          ctx.quadraticCurveTo(x0 + segLen / 2, yy - 1.6 * sc, x0 + segLen, yy);
        }
        ctx.stroke();
      }
      // reflections: broken, shimmering columns of light under every lamp and the moon
      ctx.globalCompositeOperation = 'lighter';
      const col = (x: number, y0: number, len: number, d: number, w0: number, rgb: string, amp: number, seed: number) => {
        const n = Math.max(6, Math.round(len / 7));
        ctx.lineWidth = Math.max(1, 2.2 * sc * 0.6);
        for (let j = 0; j < n; j++) {
          const f = j / n;
          const wy = y0 + f * len;
          const wob = Math.sin(T * 2.4 + j * 0.9 + seed) * (2 + f * 6);
          const w = (w0 + f * w0 * 1.6) * (0.55 + 0.45 * Math.sin(T * 3.1 + j * 1.7 + seed * 3));
          const a = (1 - f) * amp * (0.6 + 0.4 * Math.sin(T * 4 + j + seed));
          if (a < 0.02) continue;
          ctx.strokeStyle = `rgba(${rgb},${a.toFixed(3)})`;
          ctx.beginPath();
          const xx = sx(x + wob, d);
          const yy = sy(wy, d);
          ctx.moveTo(xx - (w * sc) / 2, yy);
          ctx.lineTo(xx + (w * sc) / 2, yy);
          ctx.stroke();
        }
      };
      col(1215, 622, 230, 0.42, 22, '210,215,255', 0.5 * (1 - pink * 0.5), 1.3);
      LIGHTS.forEach((L, i) => L.rl > 0 && col(L.x, L.ry, L.rl, L.d === 1 ? 1 : 0.42, 7 * L.r + 3, L.tint === 'v' ? '190,140,255' : L.tint === 't' ? '90,220,255' : L.c ? '255,200,110' : '255,120,60', L.c ? 0.55 : 0.75, i * 2.1));
      // ripples
      for (let i = rings.length - 1; i >= 0; i--) {
        const g = rings[i];
        g.t += 0.016;
        if (g.t > 1.8) {
          rings.splice(i, 1);
          continue;
        }
        for (let j = 0; j < 2; j++) {
          const tt = g.t - j * 0.25;
          if (tt <= 0) continue;
          const rad = (8 + tt * 55) * sc * g.s;
          ctx.strokeStyle = `rgba(230,210,255,${((1 - tt / 1.8) * 0.6).toFixed(3)})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.ellipse(sx(g.x, 0.42), sy(g.y, 0.42), rad, rad * 0.18, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.restore();
    };

    const drawLantern = (L: Lantern, x: number, y: number, s: number, g: number, al = 1) => {
      if (L.d > 0.7) {
        const r = 36 * s;
        ctx.globalAlpha = (0.55 + Math.min(1, g) * 0.35) * al;
        ctx.drawImage(bokeh, x - r, y - r, r * 2, r * 2);
        ctx.globalAlpha = 1;
        return;
      }
      const hw = 90 * s * (0.75 + g * 0.5);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(1, 0.38 + g * 0.32) * al;
      ctx.drawImage(halo, x - hw / 2, y - hw / 2, hw, hw);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = al;
      const w = 8 * s;
      const h = 11 * s;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(L.tilt + Math.sin(L.ph * 0.7) * 0.05);
      const grd = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
      grd.addColorStop(0, '#e2401c');
      grd.addColorStop(0.4, '#ff9a2e');
      grd.addColorStop(0.82, '#ffe08a');
      grd.addColorStop(1, '#fffbe6');
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.moveTo(-w * 0.5, -h / 2);
      ctx.quadraticCurveTo(0, -h * 0.64, w * 0.5, -h / 2);
      ctx.quadraticCurveTo(w * 0.82, 0, w * 0.6, h / 2);
      ctx.quadraticCurveTo(0, h * 0.56, -w * 0.6, h / 2);
      ctx.quadraticCurveTo(-w * 0.82, 0, -w * 0.5, -h / 2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(140,40,20,0.3)';
      ctx.lineWidth = Math.max(0.5, s * 0.45);
      ctx.beginPath();
      ctx.moveTo(-w * 0.18, -h * 0.52);
      ctx.lineTo(-w * 0.22, h * 0.5);
      ctx.moveTo(w * 0.18, -h * 0.52);
      ctx.lineTo(w * 0.22, h * 0.5);
      ctx.stroke();
      const fl = 0.78 + Math.sin(T * 11 + L.ph * 5) * 0.12 + Math.sin(T * 27 + L.ph) * 0.08;
      const fr = 7.5 * s * fl;
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(flame, -fr, h * 0.32 - fr, fr * 2, fr * 2);
      ctx.restore();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    };

    const drawPetal = (pe: Petal, x: number, y: number, s: number) => {
      const flip = Math.cos(pe.a);
      const set = petalSprites[pe.sp][flip < 0 ? 1 : 0];
      const img = pe.blur ? set.soft : set.sharp;
      const sxl = Math.max(0.14, Math.abs(flip));
      const syl = pe.flat ? 0.38 : 0.75 + 0.25 * Math.abs(Math.sin(pe.a * 0.7));
      const cs = Math.cos(pe.rot);
      const sn = Math.sin(pe.rot);
      const z = (s * 2.2) / PS;
      ctx.setTransform(dpr * cs * sxl * z, dpr * sn * sxl * z, -dpr * sn * syl * z, dpr * cs * syl * z, dpr * x, dpr * y);
      ctx.globalAlpha = pe.life * (pe.blur ? 0.62 : 1);
      ctx.drawImage(img, -PS / 2, -PS / 2);
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!reduce) T += dt;
      const ph = phone();

      // scroll progress, eased with a frame-rate independent spring
      const r = el.getBoundingClientRect();
      const run = Math.max(1, el.offsetHeight - st.offsetHeight);
      // the stage is pinned just under the header, from the hero's top reaching it until the hero's end
      const stickTop = parseFloat(getComputedStyle(st).top) || 0;
      const P = SCROLL_STORY ? clamp((stickTop - r.top) / run) : 0;
      if (Ps < 0 || reduce) Ps = P;
      else Ps += (P - Ps) * (1 - Math.exp(-dt * 10));
      const speed = Math.abs(P - lastP) / Math.max(dt, 0.001);
      lastP = P;
      // no lift into the sky any more: the plane carries you on to the globe instead
      const closeP = 0;
      const blossom = 0.35 * (1 - closeP);
      const pink = 0.38 * (1 - closeP);
      scrollPar = 0;
      const starVis = 1 - pink * 0.6;

      // petal gusts carry the camera between moments; stronger when you scroll faster
      // a burst from the tree when you scroll into the blossom
      if (!reduce && speed > 0.01 && closeP < 0.2 && Math.random() < Math.min(0.3, speed * 1.2)) addPetal(...tw(rand(-220, 280), rand(360, 560)), 0.68, 20);

      ptr.x += (ptr.tx - ptr.x) * (1 - Math.exp(-dt * 4));
      ptr.y += (ptr.ty - ptr.y) * (1 - Math.exp(-dt * 4));

      // camera straight from the eased scroll: no second lag, no jitter
      const shot = reduce ? cameraAt(0, path) : cameraAt(Ps, path);
      let tcx = shot.cx;
      let tcy = shot.cy;
      let ts = shot.s;
      const q = ease(clamp(closeP / 0.9));
      // closing: the camera tilts up into the starry sky, where the globe section's sky takes over
      c.cx = tcx + (900 - tcx) * q;
      c.cy = tcy + (120 - tcy) * q;
      c.s = ts * (1 + q * 0.25);
      // never pan past the edges of the painting (it spans about -300 to 1900)
      const halfW = vw / k / (2 * c.s);
      if (halfW < 1080) c.cx = clamp(c.cx, -280 + halfW, 1880 - halfW);
      applyCamera(closeP);

      drawSky(pink, starVis, dt);

      // ---- the light canvas ----
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);
      const sc = k * c.s;

      drawWater(pink);

      // mist drifting over the alpine lake
      for (const m of mists) {
        if (!reduce) m.x += m.v * dt;
        if (m.x > 1800) m.x = 940;
        const x = sx(m.x, m.d);
        const y = sy(m.y, m.d);
        const w = m.w * sc;
        const h = m.h * sc;
        if (x + w / 2 < 0 || x - w / 2 > vw) continue;
        ctx.globalAlpha = 0.32 * clamp(Math.min(m.x - 940, 1800 - m.x) / 160);
        ctx.drawImage(mistSp, x - w / 2, y - h / 2, w, h);
      }
      ctx.globalAlpha = 1;

      // warm halos round every lamp and window, flickering; pools of light on the ground
      ctx.globalCompositeOperation = 'lighter';
      POOLS.forEach(([x, y, d, rx, ry], i) => {
        ctx.globalAlpha = (reduce ? 0.3 : 0.27 + Math.sin(T * 2.3 + i * 1.9) * 0.03) * (1 - closeP);
        ctx.drawImage(haloCool, sx(x, d) - rx * sc, sy(y, d) - ry * sc, rx * 2 * sc, ry * 2 * sc);
      });
      LIGHTS.forEach((L, i) => {
        const fl = reduce ? 0.9 : 0.78 + Math.sin(T * 7 + i * 1.7) * 0.1 + Math.sin(T * 17 + i) * 0.06;
        const hw = (L.c ? 72 : 84) * L.r * sc * fl * (spotHot('bridge') && L.d === 0.42 ? 1.4 : 1);
        ctx.globalAlpha = 0.5;
        ctx.drawImage(L.tint === 'v' ? haloViolet : L.tint === 't' ? haloTeal : L.c ? haloCool : halo, sx(L.x, L.d) - hw / 2, sy(L.y, L.d) - hw / 2, hw, hw);
      });
      // ---- landmarks: each has its own light and its own rhythm ----
      // London Eye: capsules riding the rim (they stay upright), lit lavender, ice blue, pink and white
      {
        const E = LM.eye;
        // always fully lit, hover or not
        const hot = true;
        const rot = reduce ? 0 : T * 0.05;
        const tones = ['#ffe0f4', '#ffffff', '#ffc4e8', '#d8f6ff'];
        // the whole wheel lit: a soft halo, glowing spokes, and a ring of bulbs changing colour around the rim
        const hx = sx(E.x, 0.25);
        const hy = sy(E.y, 0.25);
        const RR = E.r * sc;
        ctx.globalAlpha = hot ? 0.75 : 0.42;
        ctx.drawImage(pinkBloom, hx - RR * 1.6, hy - RR * 1.6, RR * 3.2, RR * 3.2);
        ctx.globalAlpha = hot ? 0.5 : 0.28;
        ctx.strokeStyle = '#ffc8ec';
        ctx.lineWidth = Math.max(0.6, 0.5 * sc);
        ctx.beginPath();
        for (let k = 0; k < 28; k++) {
          const a = (k / 28) * Math.PI * 2 + rot;
          ctx.moveTo(hx + Math.cos(a) * RR * 0.08, hy + Math.sin(a) * RR * 0.08);
          ctx.lineTo(hx + Math.cos(a) * RR * 0.95, hy + Math.sin(a) * RR * 0.95);
        }
        ctx.stroke();
        const bulbs = ['#ff4fb8', '#ffffff', '#ff9ae0', '#7ae8ff', '#ffd0f0'];
        for (let k = 0; k < 84; k++) {
          const a = (k / 84) * Math.PI * 2 + rot;
          const ci = (k + Math.floor(reduce ? 0 : T * 1.5)) % bulbs.length;
          ctx.globalAlpha = (hot ? 1 : 0.85) * (0.75 + 0.25 * Math.sin(T * 2 + k));
          ctx.fillStyle = bulbs[ci];
          ctx.beginPath();
          ctx.arc(hx + Math.cos(a) * RR, hy + Math.sin(a) * RR, Math.max(0.9, 1.2 * Math.sqrt(sc)), 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(hx + Math.cos(a) * RR * 0.93, hy + Math.sin(a) * RR * 0.93, Math.max(0.6, 0.8 * Math.sqrt(sc)), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = hot ? 1 : 0.8;
        ctx.drawImage(starBig, hx - 10 * sc, hy - 10 * sc, 20 * sc, 20 * sc);
        for (let k = 0; k < E.caps; k++) {
          const a = (k / E.caps) * Math.PI * 2 + rot;
          const px = sx(E.x + Math.cos(a) * (E.r + 4.8), 0.25);
          const py = sy(E.y + Math.sin(a) * (E.r + 4.8), 0.25);
          const w = 6.2 * sc;
          const h = 3.8 * sc;
          const pulse = 0.5 + 0.5 * Math.sin(T * 0.7 - k * 0.45);
          ctx.globalAlpha = (hot ? 0.55 : 0.22) + pulse * 0.25;
          ctx.drawImage(starDot, px - w * 1.6, py - w * 1.6, w * 3.2, w * 3.2);
          // a glass pod: pale shell, a band of windows, a highlight on the curved glass
          ctx.globalAlpha = 0.95;
          ctx.fillStyle = tones[k % 4];
          ctx.beginPath();
          ctx.ellipse(px, py, w / 2, h / 2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(96,110,200,0.6)';
          ctx.beginPath();
          ctx.ellipse(px, py + h * 0.04, w * 0.4, h * 0.22, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.9)';
          ctx.beginPath();
          ctx.ellipse(px - w * 0.14, py - h * 0.24, w * 0.16, h * 0.08, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        // a slow wave of light around the rim
        for (let k = 0; k < 48; k++) {
          const a = (k / 48) * Math.PI * 2 + rot;
          const wave = Math.pow(Math.max(0, Math.cos(a - T * 0.5)), 8);
          if (wave < 0.05 && !hot) continue;
          ctx.globalAlpha = Math.min(1, wave * 0.8 + (hot ? 0.35 : 0));
          ctx.fillStyle = k % 3 ? '#ffd8f0' : '#9aeeff';
          ctx.beginPath();
          ctx.arc(sx(E.x + Math.cos(a) * E.r, 0.25), sy(E.y + Math.sin(a) * E.r, 0.25), 1.4 * Math.sqrt(sc), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Eiffel Tower: a golden glow, and now and then (or on hover) its sparkle
      {
        const F = LM.eiffel;
        const cyc = T % 18;
        const env = spotHot('eiffel') ? 1 : 0.7 + 0.3 * Math.sin(cyc * 0.7);
        if (env > 0.01) {
          for (let i = 0; i < 38; i++) {
            const a = Math.max(0, Math.sin(T * 11 + i * 2.7));
            if (a < 0.45) continue;
            const f = (i * 0.6180339 + Math.floor(T * 4 + i) * 0.293) % 1;
            const yy = F.top + 8 + f * (F.base - F.top - 14);
            const half = 3 + F.w * Math.pow((yy - F.top) / (F.base - F.top), 1.9);
            const xx = F.x + ((((i * 0.734 + Math.floor(T * 4 + i) * 0.41) % 1) * 2 - 1) * half * 0.85);
            const s = 6 * Math.sqrt(sc) * a;
            ctx.globalAlpha = a * env;
            ctx.drawImage(sparkle, sx(xx, 0.25) - s, sy(yy, 0.25) - s, s * 2, s * 2);
          }
        }
        if (spotHot('eiffel')) {
          ctx.globalAlpha = 0.35;
          ctx.drawImage(haloCool, sx(F.x, 0.25) - 70 * sc, sy(470, 0.25) - 150 * sc, 140 * sc, 300 * sc);
        }
      }
      // Opera House: moonlit pearl on the sails, brighter on hover
      {
        const ox2 = sx(LM.opera.x, 0.25);
        const oy2 = sy(552, 0.25);
        ctx.globalAlpha = spotHot('opera') ? 0.5 : 0.3;
        ctx.drawImage(halo, ox2 - 130 * sc, oy2 - 50 * sc, 260 * sc, 100 * sc);
      }
      // Colosseum: warm light breathing slowly through the arcades, brighter on hover
      {
        const C = LM.colosseum;
        const hot = spotHot('colosseum');
        const br = 0.5 + 0.5 * Math.sin(T * 0.45);
        ctx.globalAlpha = (hot ? 0.55 : 0.18) + br * 0.1;
        ctx.drawImage(halo, sx(C.x - C.a * 0.55, 0.68) - C.a * 0.7 * sc, sy(C.y + C.h * 0.9, 0.68) - C.h * 0.5 * sc, C.a * 1.4 * sc, C.h * sc);
        ctx.drawImage(halo, sx(C.x, 0.68) - C.a * 0.6 * sc, sy(C.y + C.b + C.h * 0.6, 0.68) - C.h * 0.5 * sc, C.a * 1.2 * sc, C.h * sc);
      }
      // fireworks over Paris and London: rockets climb on glittering trails and open into big bright bursts
      // (peonies, gold willows, ringed chrysanthemums, crackling glitter), sometimes two or three at once
      if (!reduce) {
        fwT -= dt;
        if (fwT < 0) {
          const volley = Math.random() < 0.35 ? 2 + ((Math.random() * 2) | 0) : 1;
          fwT = volley > 1 ? 3.6 + Math.random() * 2 : 1.6 + Math.random() * 1.8;
          for (let v = 0; v < volley; v++) {
            const tx = rand(LM.opera.x - 70, 1840);
            rockets.push({ x: tx + rand(-12, 12), y: 590, tx, ty: rand(120, 230), t: -v * 0.25, kind: (Math.random() * 4) | 0, pal: (Math.random() * FW_PAL.length) | 0 });
          }
        }
      }
      const fdt = dt * 0.55; // fireworks drift and fall in slow motion
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.t += fdt;
        if (r.t < 0) continue;
        const u = Math.min(1, r.t / 1.1);
        const e = 1 - Math.pow(1 - u, 2.2);
        const x = r.x + (r.tx - r.x) * e;
        const y = 600 + (r.ty - 600) * e;
        // the rising trail
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = '#ffe6b0';
        ctx.lineWidth = Math.max(0.8, 1.1 * sc);
        ctx.beginPath();
        ctx.moveTo(sx(x, 0.2), sy(y, 0.2));
        ctx.lineTo(sx(x - (r.tx - r.x) * 0.04, 0.2), sy(y + 22, 0.2));
        ctx.stroke();
        if (Math.random() < 0.6) fws.push({ x: x + rand(-1, 1), y: y + rand(2, 10), px: x, py: y, vx: rand(-4, 4), vy: rand(4, 14), life: 0.45, c: '#ffd890', s: 0.6, drag: 2, g: 10 });
        if (u >= 1) {
          rockets.splice(i, 1);
          const [c1, c2] = FW_PAL[r.pal];
          flashes.push({ x: r.tx, y: r.ty, life: 1, c: c1 });
          const n = r.kind === 3 ? 90 : 72;
          for (let k = 0; k < n; k++) {
            const ang = (k / n) * Math.PI * 2 + Math.random() * 0.08;
            let sp = rand(66, 96);
            if (r.kind === 2 && k % 2) sp *= 0.55; // a ring inside the ring
            const willow = r.kind === 1;
            fws.push({ x: r.tx, y: r.ty, px: r.tx, py: r.ty, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: willow ? 1.6 : 1.15, c: willow ? '#ffd27a' : k % 3 === 0 ? c2 : c1, s: willow ? 0.9 : 1.15, drag: willow ? 1.9 : 1.5, g: willow ? 26 : 16, crackle: r.kind === 3 });
          }
        }
      }
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        f.life -= fdt * 2.2;
        if (f.life <= 0) {
          flashes.splice(i, 1);
          continue;
        }
        const R = 120 * sc;
        ctx.globalAlpha = f.life * 0.55;
        ctx.drawImage(halo, sx(f.x, 0.2) - R, sy(f.y, 0.2) - R, R * 2, R * 2);
      }
      for (let i = fws.length - 1; i >= 0; i--) {
        const p = fws[i];
        p.px = p.x;
        p.py = p.y;
        p.x += p.vx * fdt;
        p.y += p.vy * fdt;
        p.vx *= 1 - fdt * p.drag;
        p.vy = p.vy * (1 - fdt * p.drag) + p.g * fdt;
        p.life -= fdt / 1.9;
        if (p.life <= 0) {
          fws.splice(i, 1);
          continue;
        }
        const a = Math.min(1, p.life * 1.4);
        const twinkle = p.crackle && p.life < 0.55 ? (Math.sin(T * 60 + i * 7) > 0 ? 1.4 : 0.2) : 1;
        ctx.globalAlpha = Math.min(1, a * twinkle);
        ctx.strokeStyle = p.c;
        ctx.lineWidth = Math.max(0.9, 1.4 * sc * p.s);
        ctx.beginPath();
        ctx.moveTo(sx(p.x - p.vx * 0.12, 0.2), sy(p.y - p.vy * 0.12, 0.2));
        ctx.lineTo(sx(p.x, 0.2), sy(p.y, 0.2));
        ctx.stroke();
        const ss = 4.6 * Math.sqrt(sc) * p.s;
        ctx.drawImage(starDot, sx(p.x, 0.2) - ss, sy(p.y, 0.2) - ss, ss * 2, ss * 2);
      }
      // lotus flowers and water lilies where the floating lanterns used to be: bobbing gently, with ripples and reflections
      {
        const rr = (seed: number) => {
          let v = seed * 9301 + 49297;
          return () => ((v = (v * 9301 + 49297) % 233280) / 233280);
        };
        const petal = (bx: number, by: number, ang: number, len: number, w: number, c0: string, c1: string) => {
          const dx = Math.sin(ang);
          const dy = -Math.cos(ang);
          const tx = bx + dx * len;
          const ty = by + dy * len;
          const px = -dy;
          const py = dx;
          const g = ctx.createLinearGradient(bx, by, tx, ty);
          g.addColorStop(0, c0);
          g.addColorStop(0.55, c1);
          g.addColorStop(1, c1 === '#fff2fa' || c1 === '#fff0f8' ? '#ffb8ec' : c1);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.bezierCurveTo(bx + px * w + dx * len * 0.3, by + py * w + dy * len * 0.3, tx + px * w * 0.5 - dx * len * 0.18, ty + py * w * 0.5 - dy * len * 0.18, tx, ty);
          ctx.bezierCurveTo(tx - px * w * 0.5 - dx * len * 0.18, ty - py * w * 0.5 - dy * len * 0.18, bx - px * w + dx * len * 0.3, by - py * w + dy * len * 0.3, bx, by);
          ctx.fill();
          // the petal's edge, lit from within
          ctx.strokeStyle = 'rgba(255,60,190,0.9)';
          ctx.lineWidth = 0.75;
          ctx.stroke();
          ctx.strokeStyle = 'rgba(255,120,220,0.5)';
          ctx.lineWidth = 0.35;
          ctx.beginPath();
          ctx.moveTo(bx + dx * len * 0.15, by + dy * len * 0.15);
          ctx.quadraticCurveTo(bx + dx * len * 0.55 + px * w * 0.1, by + dy * len * 0.55 + py * w * 0.1, tx - dx * len * 0.08, ty - dy * len * 0.08);
          ctx.stroke();
        };
        const pad = (cx: number, cy: number, rx: number, ry: number, notch: number, shade: number) => {
          const g = ctx.createLinearGradient(cx, cy - ry, cx, cy + ry);
          g.addColorStop(0, shade > 0 ? '#4cffaa' : '#2cf08c');
          g.addColorStop(0.55, '#14b46a');
          g.addColorStop(1, '#0f5a3c');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.ellipse(cx, cy, rx, ry, 0, notch + 0.22, notch - 0.22 + Math.PI * 2);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = 'rgba(200,255,220,0.65)';
          ctx.lineWidth = 0.5;
          for (let k = 0; k < 13; k++) {
            const a = notch + 0.35 + (k / 12) * (Math.PI * 2 - 0.7);
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.quadraticCurveTo(cx + Math.cos(a) * rx * 0.5, cy + Math.sin(a) * ry * 0.6, cx + Math.cos(a) * rx * 0.92, cy + Math.sin(a) * ry * 0.92);
            ctx.stroke();
          }
          // a moonlit rim on the far edge, slightly curled
          ctx.strokeStyle = 'rgba(230,255,240,0.9)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, ry, 0, Math.PI * 1.05, Math.PI * 1.95);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(8,40,28,0.6)';
          ctx.beginPath();
          ctx.ellipse(cx, cy + 0.6, rx, ry, 0, Math.PI * 0.1, Math.PI * 0.9);
          ctx.stroke();
        };
        const lotus = (r: () => number, hot: boolean, pi = 0) => {
          pad(-5, 4, 24, 7, Math.PI * (0.2 + r() * 0.3), 1);
          // palettes: rose, orchid, blush
          const pal = [
            ['#ff0a84', '#ff52c4'],
            ['#8a1aff', '#c46aff'],
            ['#ff2a5a', '#ff8ab8'],
          ][pi % 3];
          r();
          const [deep, mid] = pal;
          const tw = (r() - 0.5) * 0.14;
          // outer open petals, resting on the pad
          [-1.62, -1.3, 1.3, 1.62].forEach((a) => petal(0, 0, a + tw, 16, 5, deep, mid));
          // the back ring
          [-1.0, -0.66, -0.3, 0.3, 0.66, 1.0].forEach((a) => petal(0, -2, a + tw, 17, 4.8, deep, mid));
          // a warm golden glow in the heart
          ctx.globalCompositeOperation = 'lighter';

          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = 1;
          // inner cup, seed pod with stamens, then the front petals curling over it
          [-0.4, -0.12, 0.12, 0.4].forEach((a) => petal(0, -3, a + tw, 15, 4.2, mid, '#ff9ae0'));
          ctx.fillStyle = '#ffe68a';
          for (let k = 0; k < 14; k++) {
            const a2 = (k / 14) * Math.PI * 2;
            ctx.beginPath();
            ctx.arc(Math.cos(a2) * 4.4, -10 + Math.sin(a2) * 1.6, 0.55, 0, Math.PI * 2);
            ctx.fill();
          }
          const pod = ctx.createRadialGradient(0, -10.5, 0.3, 0, -10, 3.8);
          pod.addColorStop(0, '#fff6c0');
          pod.addColorStop(1, '#f2b82a');
          ctx.fillStyle = pod;
          ctx.beginPath();
          ctx.ellipse(0, -10, 3.6, 1.7, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#b8801a';
          for (let k = 0; k < 6; k++) {
            ctx.beginPath();
            ctx.arc(-2.2 + k * 0.9, -10.2 + (k % 2) * 0.5, 0.33, 0, Math.PI * 2);
            ctx.fill();
          }
          [-0.5, -0.18, 0.18, 0.5].forEach((a) => petal(0, 1, a + tw, 13, 5, deep, mid));
          [-1.2, 1.2].forEach((a) => petal(0, 2, a * 1.05 + tw, 15, 4.6, deep, mid));
        };
        const lily = (r: () => number) => {
          pad(10, 4, 14, 4.2, Math.PI * (1.2 + r() * 0.3), -1);
          pad(-3, 2, 22, 6.6, Math.PI * (0.15 + r() * 0.4), 1);
          const warm = r() < 0.5;
          const pinkTip = warm ? '#ff7ad0' : '#ffb84a';
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.7;
          ctx.drawImage(halo, -13, -18, 26, 22);
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = 1;
          // an open star of narrow petals, seen from above at a low angle
          const ring = (n: number, len: number, w: number, lift: number, off: number, c0: string, c1: string) => {
            const order = Array.from({ length: n }, (_, k) => k).sort((a, b) => Math.sin(((a + off) / n) * Math.PI * 2) - Math.sin(((b + off) / n) * Math.PI * 2));
            for (const k of order) {
              const a = ((k + off) / n) * Math.PI * 2;
              const ex = Math.cos(a) * len;
              const ey = Math.sin(a) * len * 0.32 - lift;
              petal(0, -lift * 0.4, Math.atan2(ex, -ey), Math.hypot(ex, ey), w, c0, c1);
            }
          };
          ring(12, 17, 3.3, 1.4, r(), warm ? '#ff2a9a' : '#ff7a1a', pinkTip);
          ring(10, 13, 3, 4.4, r() + 0.5, warm ? '#ff8ad0' : '#ffc060', '#fff4f8');
          ring(7, 8.5, 2.5, 7.2, r(), '#ffffff', '#fff6ea');
          ctx.fillStyle = '#ffe066';
          ctx.beginPath();
          ctx.ellipse(0, -6.6, 3.4, 1.6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffb02a';
          for (let k = 0; k < 6; k++) {
            ctx.beginPath();
            ctx.arc(-2 + k * 0.8, -7.2 - (k % 2) * 0.5, 0.4, 0, Math.PI * 2);
            ctx.fill();
          }
        };
        const hotW = spotHot('water');
        FLOWERS.forEach((F, i) => {
          const bob = reduce ? 0 : Math.sin(T * 1.05 + i * 1.7) * 0.9 * F.s;
          const sway = reduce ? 0 : Math.sin(T * 0.7 + i) * 0.03;
          const px = sx(F.x, 1);
          const py = sy(F.y + bob, 1);
          const k = sc * F.s * 1.35;
          const pulse = 0.85 + 0.15 * Math.sin(T * 1.3 + i * 2);
          ctx.globalCompositeOperation = 'lighter';
          // a faint magical glow on the water around the flower, and a golden trail of reflected light
          // a vivid coloured aura: rose, violet, or electric cyan for the lilies
          const aura = F.kind === 'lotus' ? (i === 0 ? auraRose : auraViolet) : auraCyan;
          ctx.globalAlpha = 0.95 * pulse;
          ctx.drawImage(aura, px - 50 * k, py - 34 * k, 100 * k, 60 * k);
          ctx.drawImage(aura, px - 30 * k, py - 30 * k, 60 * k, 42 * k);
          ctx.globalAlpha = 0.6 * pulse;
          ctx.drawImage(pinkBloom, px - 30 * k, py - 26 * k, 60 * k, 40 * k);

          // sparks circling the flower
          for (let sp = 0; sp < 6; sp++) {
            const ang = T * (0.6 + sp * 0.07) + sp * 1.05 + i;
            const twk = Math.pow(Math.max(0, Math.sin(T * 3 + sp * 2.1 + i)), 3);
            if (twk < 2) continue; // no white sparks
            ctx.globalAlpha = twk * 0.35;
            const ss = (2.6 + (sp % 3)) * k;
            ctx.drawImage(starDot, px + Math.cos(ang) * 26 * k - ss, py - 10 * k + Math.sin(ang) * 9 * k - ss, ss * 2, ss * 2);
          }
          ctx.globalAlpha = 0.35 * pulse;
          ctx.drawImage(halo, px - 26 * k, py - 4 * k, 52 * k, 14 * k);
          // ripples spreading from the flower, in rose and gold
          ctx.lineWidth = 0.9;
          for (let r = 0; r < 3; r++) {
            const ph = (T * 0.22 + r / 3 + i * 0.27) % 1;
            ctx.strokeStyle = r % 2 ? '#ffd890' : '#ff9ad0';
            ctx.globalAlpha = 0.42 * (1 - ph);
            ctx.beginPath();
            ctx.ellipse(px, py + 3 * k, (24 + ph * 30) * k, (6 + ph * 7) * k, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.globalCompositeOperation = 'source-over';
          // a soft reflection below
          ctx.save();
          ctx.translate(px, py + 10 * k);
          ctx.scale(k, -k * 0.5);
          ctx.globalAlpha = 0.24;
          if (F.kind === 'lotus') lotus(rr(F.seed), false, i === 0 ? 0 : 1);
          else lily(rr(F.seed));
          ctx.restore();
          // the flower
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(sway);
          ctx.scale(k, k);
          ctx.globalAlpha = 1;
          if (F.kind === 'lotus') lotus(rr(F.seed), hotW, i === 0 ? 0 : 1);
          else lily(rr(F.seed));
          ctx.restore();
        });
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'lighter';
      }
      // boats on the lake: a Hoi An lantern boat, a Thai floating-market boat, a small sampan further back
      for (const B of LM.boats) {
        const t0 = B.x * 0.013;
        // the two travelling boats loop end to end (below); the sampan only drifts a little on the current
        let bx = B.x + (reduce ? 0 : Math.sin(T * 0.035 + t0) * (B.kind === 'sampan' ? 6 : 5));
        let fa = 1;
        let dirNow: 1 | -1 = B.dir;
        let byy = B.y;
        let kk = 1;
        if (B.kind === 'hoian') {
          // a loop from the bridge all the way to the Paris buildings at the far end and back: it rises into the
          // open water behind the Colosseum and grows a little smaller as it sails away, turning at each end
          const ph = reduce ? Math.PI * 0.6 : T * 0.05 + 0.4;
          bx = 1030 + ((1 - Math.cos(ph)) / 2) * 570; // turns back as it nears the buildings beside the Eiffel Tower
          dirNow = Math.sin(ph) >= 0 ? 1 : -1;
          byy = 688 - smooth(clamp((bx - 1030) / 280)) * 36;
          kk = 1 - 0.18 * clamp((bx - 1030) / 500);
        } else if (B.kind === 'thai') {
          // a loop from the bridge to the lady with the red umbrella under the cherry tree and back
          const ph = reduce ? Math.PI * 0.6 : T * 0.04 + 0.6;
          bx = 500 - ((1 - Math.cos(ph)) / 2) * 560;
          dirNow = Math.sin(ph) >= 0 ? -1 : 1;
        }
        if (fa <= 0.01) continue;
        const bob = reduce ? 0 : Math.sin(T * 0.9 + t0) * 0.35;
        const tilt = reduce ? 0 : Math.sin(T * 0.7 + t0) * 0.007;
        const k = (B.len / 100) * kk; // drawings below are for a 100-unit boat
        const px = sx(bx, B.d);
        const py = sy(byy + bob, B.d);
        // the cherry tree's trunk stands in front of the lake: the boats pass behind it
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, vw, vh);
        const trunk: [number, number][] = [[-22, 832], [-12, 760], [-33, 700], [3, 640], [17, 600], [17, 546], [39, 546], [41, 600], [35, 650], [25, 700], [25, 770], [23, 832]];
        trunk.map(([tx, ty]) => tw(tx, ty)).forEach(([tx, ty], j) => (j ? ctx.lineTo(sx(tx, 0.68), sy(ty, 0.68)) : ctx.moveTo(sx(tx, 0.68), sy(ty, 0.68))));
        ctx.closePath();
        ctx.clip('evenodd');
        const hull = () => {
          ctx.beginPath();
          if (B.kind === 'hoian') {
            ctx.moveTo(-56, -15);
            ctx.quadraticCurveTo(-50, 3, -34, 4);
            ctx.lineTo(36, 4);
            ctx.quadraticCurveTo(52, 2, 58, -18);
            ctx.lineTo(54, -9);
            ctx.quadraticCurveTo(0, -5, -52, -8);
          } else if (B.kind === 'thai') {
            ctx.moveTo(-54, -8);
            ctx.quadraticCurveTo(-46, 2, -32, 3);
            ctx.lineTo(34, 3);
            ctx.quadraticCurveTo(48, 1, 55, -9);
            ctx.lineTo(50, -5);
            ctx.quadraticCurveTo(0, -3, -50, -5);
          } else {
            ctx.moveTo(-52, -10);
            ctx.quadraticCurveTo(-44, 3, -30, 4);
            ctx.lineTo(32, 4);
            ctx.quadraticCurveTo(46, 2, 52, -11);
            ctx.lineTo(48, -6);
            ctx.quadraticCurveTo(0, -4, -48, -6);
          }
          ctx.closePath();
        };
        // the reflection and ripples
        ctx.save();
        ctx.translate(px, py);
        ctx.scale(sc * k * dirNow, -sc * k);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = (0.26) * fa;
        ctx.fillStyle = '#1a1030';
        hull();
        ctx.fill();
        ctx.restore();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = '#d8c8ff';
        ctx.lineWidth = 0.8;
        for (let r = 0; r < 3; r++) {
          const ph = (T * 0.35 + r / 3 + t0) % 1;
          ctx.globalAlpha = (0.28 * (1 - ph)) * fa;
          ctx.beginPath();
          ctx.ellipse(px, py + 2 * sc, (B.len * 0.55 + ph * 30) * sc, (3 + ph * 4) * sc, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalCompositeOperation = 'source-over';
        // the boat itself, drawn in its own units: bow toward +x, waterline at y = 0
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(tilt);
        ctx.scale(sc * k * dirNow, sc * k);
        ctx.globalAlpha = (1) * fa;
        const wood = ctx.createLinearGradient(0, -16, 0, 4);
        wood.addColorStop(0, B.kind === 'thai' ? '#e0975a' : '#9a5a32');
        wood.addColorStop(0.55, B.kind === 'thai' ? '#a85e30' : '#6a3420');
        wood.addColorStop(1, '#2e1612');
        ctx.fillStyle = wood;
        hull();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,214,160,0.55)';
        ctx.lineWidth = 0.9;
        ctx.stroke();
        const person = (x: number, y: number, h: number, coat: string, hat: 'non' | 'ngob' | 'none', sit = false) => {
          ctx.fillStyle = coat;
          ctx.beginPath();
          if (sit) ctx.ellipse(x, y - h * 0.28, h * 0.2, h * 0.3, 0, 0, Math.PI * 2);
          else ctx.ellipse(x, y - h * 0.45, h * 0.13, h * 0.42, 0, 0, Math.PI * 2);
          ctx.fill();
          const hy = y - (sit ? h * 0.66 : h * 0.92);
          ctx.fillStyle = '#efcaa8';
          ctx.beginPath();
          ctx.arc(x, hy, h * 0.1, 0, Math.PI * 2);
          ctx.fill();
          if (hat !== 'none') {
            const w = hat === 'ngob' ? h * 0.42 : h * 0.3;
            ctx.fillStyle = hat === 'ngob' ? '#e8c878' : '#f2e2b8';
            ctx.beginPath();
            ctx.moveTo(x - w, hy - h * 0.02);
            ctx.lineTo(x, hy - h * (hat === 'ngob' ? 0.16 : 0.24));
            ctx.lineTo(x + w, hy - h * 0.02);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = 'rgba(140,100,50,0.7)';
            ctx.lineWidth = 0.5;
            ctx.stroke();
          } else {
            ctx.fillStyle = '#1a1214';
            ctx.beginPath();
            ctx.arc(x, hy - h * 0.03, h * 0.1, Math.PI, Math.PI * 2);
            ctx.fill();
          }
        };
        const lantern = (x: number, y: number, r: number, c: string) => {
          ctx.fillStyle = '#c89a4a';
          ctx.fillRect(x - r * 0.45, y - r * 1.15, r * 0.9, r * 0.3);
          ctx.fillRect(x - r * 0.45, y + r * 0.85, r * 0.9, r * 0.3);
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.ellipse(x, y, r * 0.95, r, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(120,40,20,0.45)';
          ctx.lineWidth = 0.4;
          ctx.beginPath();
          ctx.moveTo(x, y - r);
          ctx.lineTo(x, y + r);
          ctx.moveTo(x - r * 0.5, y - r * 0.85);
          ctx.quadraticCurveTo(x - r * 0.75, y, x - r * 0.5, y + r * 0.85);
          ctx.moveTo(x + r * 0.5, y - r * 0.85);
          ctx.quadraticCurveTo(x + r * 0.75, y, x + r * 0.5, y + r * 0.85);
          ctx.stroke();
          ctx.strokeStyle = '#e8b040';
          ctx.beginPath();
          ctx.moveTo(x, y + r * 1.15);
          ctx.lineTo(x, y + r * 2);
          ctx.stroke();
        };
        const glows: [number, number, number][] = [];
        if (B.kind === 'hoian') {
          // red and gold trim, and the painted eye at the bow that watches over the boat
          ctx.strokeStyle = '#d32f2f';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(-50, -8.5);
          ctx.quadraticCurveTo(0, -4.5, 52, -9.5);
          ctx.stroke();
          ctx.strokeStyle = '#ffcf6a';
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(-48, -6.5);
          ctx.quadraticCurveTo(0, -2.6, 50, -7.5);
          ctx.stroke();
          ctx.fillStyle = '#fff6e8';
          ctx.beginPath();
          ctx.ellipse(46, -6, 3.2, 1.8, -0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#1a1214';
          ctx.beginPath();
          ctx.arc(46.8, -6, 1.1, 0, Math.PI * 2);
          ctx.fill();
          // the woven bamboo canopy
          const roof = ctx.createLinearGradient(0, -30, 0, -6);
          roof.addColorStop(0, '#7a5232');
          roof.addColorStop(1, '#3e2414');
          ctx.fillStyle = '#20120c';
          ctx.fillRect(-22, -14, 40, 8);
          ctx.fillStyle = roof;
          ctx.beginPath();
          ctx.moveTo(-26, -10);
          ctx.bezierCurveTo(-26, -32, 22, -32, 22, -10);
          ctx.lineTo(18, -10);
          ctx.bezierCurveTo(18, -27, -22, -27, -22, -10);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = 'rgba(240,200,140,0.45)';
          ctx.lineWidth = 0.45;
          for (let j = 0; j < 6; j++) {
            ctx.beginPath();
            ctx.moveTo(-26 + j * 0.6, -12 - j * 3.2);
            ctx.quadraticCurveTo(-2, -32 + j * 0.2, 22 - j * 0.6, -12 - j * 3.2);
            ctx.stroke();
          }
          // passengers under the canopy, one setting a paper lantern on the water
          person(-8, -7, 15, '#e0407a', 'none', true);
          person(4, -7, 15, '#2f8a7a', 'none', true);
          lantern(30, 1, 2.4, '#ff8a3a');
          glows.push([30, 1, 0.8]);
          // the boatwoman at the stern with her oar
          person(-44, -9, 24, '#3a4a9a', 'non');
          ctx.strokeStyle = '#c8a060';
          ctx.lineWidth = 1;
          ctx.beginPath();
          const sw = reduce ? 0 : Math.sin(T * 1.2 + t0) * 3;
          ctx.moveTo(-38 + sw, -26);
          ctx.lineTo(-56 - sw, 4);
          ctx.stroke();
          // poles and the strings of silk lanterns
          ctx.strokeStyle = '#3e2414';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(-50, -12);
          ctx.lineTo(-50, -40);
          ctx.moveTo(52, -14);
          ctx.lineTo(52, -44);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(255,220,160,0.7)';
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(-50, -40);
          ctx.quadraticCurveTo(-26, -26, -2, -31);
          ctx.quadraticCurveTo(26, -24, 52, -44);
          ctx.stroke();
          const cols = ['#ff3b3b', '#ffcf3a', '#ff8a2a', '#ff5fa8', '#c84aff', '#ff3b3b', '#ffcf3a', '#ff8a2a', '#ff5fa8'];
          const pts: [number, number][] = [[-44, -35], [-36, -31.5], [-26, -30], [-15, -30.5], [-4, -31], [10, -29.5], [24, -29.5], [36, -33], [46, -39]];
          pts.forEach(([lx, ly], j) => {
            const swing = reduce ? 0 : Math.sin(T * 1.6 + j) * 0.6;
            lantern(lx + swing, ly + 5, 3, cols[j]);
            glows.push([lx + swing, ly + 5, 1]);
          });
        } else if (B.kind === 'thai') {
          // baskets of fruit and flowers, a vendor in a wide ngob hat, a paddle
          // a soft warm light over the market goods so the boat reads on the dark water
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.45 * fa;
          ctx.drawImage(halo, -40, -30, 80, 34);
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = fa;
          ctx.strokeStyle = '#ffd890';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(-50, -5.5);
          ctx.quadraticCurveTo(0, -3.4, 50, -5.5);
          ctx.stroke();
          ctx.fillStyle = '#d8a656';
          for (const bxx of [-22, -6, 10, 26]) {
            ctx.beginPath();
            ctx.ellipse(bxx, -6, 7, 2.6, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          const fruit = ['#ff9a2a', '#ffd24a', '#6ac04a', '#e53935', '#6a2a6a', '#ff6aa8', '#ffffff'];
          let fi = 0;
          for (const bxx of [-22, -6, 10, 26]) {
            for (let j = 0; j < 7; j++) {
              ctx.fillStyle = fruit[(fi++ + j) % fruit.length];
              ctx.beginPath();
              ctx.arc(bxx - 5 + (j % 4) * 3.2, -8 - (j > 3 ? 2.6 : 0.6), 2, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          // a small paper umbrella over the fruit
          ctx.strokeStyle = '#3e2414';
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(14, -8);
          ctx.lineTo(14, -26);
          ctx.stroke();
          ctx.fillStyle = '#e8302a';
          ctx.beginPath();
          ctx.moveTo(2, -24);
          ctx.quadraticCurveTo(14, -34, 26, -24);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,240,200,0.7)';
          ctx.lineWidth = 0.4;
          for (const u of [6, 10, 18, 22]) {
            ctx.beginPath();
            ctx.moveTo(14, -30);
            ctx.lineTo(u, -24.6);
            ctx.stroke();
          }
          person(-40, -5, 20, '#2a3a8a', 'ngob', true);
          ctx.strokeStyle = '#c8a060';
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          const sw = reduce ? 0 : Math.sin(T * 1.4 + t0) * 4;
          ctx.moveTo(-34 + sw, -14);
          ctx.lineTo(-24 - sw, 6);
          ctx.stroke();
          lantern(48, -16, 2.4, '#ffb03a');
          ctx.strokeStyle = '#3e2414';
          ctx.beginPath();
          ctx.moveTo(48, -8);
          ctx.lineTo(48, -20);
          ctx.stroke();
          glows.push([48, -16, 0.8]);
        } else {
          // a small covered sampan with a single lantern
          ctx.fillStyle = '#3e2414';
          ctx.beginPath();
          ctx.moveTo(-18, -7);
          ctx.bezierCurveTo(-18, -24, 16, -24, 16, -7);
          ctx.closePath();
          ctx.fill();
          person(-38, -8, 22, '#4a3a6a', 'non');
          lantern(38, -16, 3.4, '#ffb03a');
          glows.push([38, -16, 1]);
        }
        ctx.restore();
        // lantern glow, and its trail of light on the water
        ctx.globalCompositeOperation = 'lighter';
        for (const [gx, gy, gs] of glows) {
          const wx = px + gx * sc * k * dirNow;
          const wy = py + gy * sc * k;
          const fl = 0.75 + 0.25 * Math.sin(T * 7 + gx);
          const R = 9 * sc * k * gs;
          ctx.globalAlpha = (0.85 * fl) * fa;
          ctx.drawImage(halo, wx - R, wy - R, R * 2, R * 2);
          ctx.globalAlpha = (0.3 * fl) * fa;
          ctx.drawImage(halo, wx - R * 0.6, py + 2 * sc, R * 1.2, R * 2.6);
        }
        ctx.globalAlpha = 1;
        ctx.restore();
      }
      // the Swiss flag on its pole, fluttering
      {
        const fl = LM.village.flag;
        const fw = 16;
        const fh = 11.5;
        const wav = (u: number) => (reduce ? 0 : Math.sin(T * 4.2 - u * 5) * 1.3 * u + Math.sin(T * 7 - u * 9) * 0.35 * u);
        const P2 = (u: number, v: number) => [sx(fl.x + 0.8 + u * fw * (1 - Math.abs(wav(u)) * 0.02), 0.25), sy(fl.top + 1 + v * fh + wav(u), 0.25)] as const;
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        const n = 10;
        for (let j = 0; j < n; j++) {
          const u0 = j / n;
          const u1 = (j + 1) / n;
          const slope = wav(u1) - wav(u0);
          const lum = 1 - Math.max(-0.25, Math.min(0.25, slope * 0.9));
          ctx.fillStyle = `rgb(${Math.round(226 * lum)},${Math.round(40 * lum)},${Math.round(44 * lum)})`;
          const [a1, a2] = P2(u0, 0);
          const [b1, b2] = P2(u1, 0);
          const [c1, c2] = P2(u1, 1);
          const [d1, d2] = P2(u0, 1);
          ctx.beginPath();
          ctx.moveTo(a1, a2);
          ctx.lineTo(b1 + 0.4, b2);
          ctx.lineTo(c1 + 0.4, c2);
          ctx.lineTo(d1, d2);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = '#ffffff';
        const bar = (u0: number, u1: number, v0: number, v1: number) => {
          ctx.beginPath();
          const steps = 4;
          for (let j = 0; j <= steps; j++) {
            const [x, y] = P2(u0 + ((u1 - u0) * j) / steps, v0);
            j ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
          }
          for (let j = steps; j >= 0; j--) {
            const [x, y] = P2(u0 + ((u1 - u0) * j) / steps, v1);
            ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.fill();
        };
        bar(0.41, 0.59, 0.2, 0.8);
        bar(0.25, 0.75, 0.4, 0.6);
        ctx.globalCompositeOperation = 'lighter';
      }
      // people walking: on the city waterfront and to the Colosseum
      {
        ctx.globalCompositeOperation = 'source-over';
        const person = (x: number, y: number, d: number, h: number, coat: string, skin: string, hair: string, dir: number, ph: number, a: number) => {
          if (a <= 0.02) return;
          const px = sx(x, d);
          const py = sy(y, d);
          const s = h * sc;
          const st = Math.sin(ph) * s * 0.1;
          ctx.globalAlpha = a;
          ctx.strokeStyle = '#2a1d30';
          ctx.lineWidth = Math.max(0.8, s * 0.09);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(px, py - s * 0.46);
          ctx.lineTo(px + st, py);
          ctx.moveTo(px, py - s * 0.46);
          ctx.lineTo(px - st, py);
          ctx.stroke();
          ctx.fillStyle = coat;
          ctx.beginPath();
          ctx.ellipse(px, py - s * 0.62, s * 0.13, s * 0.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = coat;
          ctx.lineWidth = Math.max(0.7, s * 0.07);
          ctx.beginPath();
          ctx.moveTo(px, py - s * 0.74);
          ctx.lineTo(px - st * 0.8 * dir, py - s * 0.48);
          ctx.stroke();
          ctx.fillStyle = skin;
          ctx.beginPath();
          ctx.arc(px + dir * s * 0.01, py - s * 0.89, s * 0.085, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = hair;
          ctx.beginPath();
          ctx.arc(px, py - s * 0.91, s * 0.085, Math.PI * (dir > 0 ? 0.95 : 1.05), Math.PI * (dir > 0 ? 2.25 : 1.75) + (dir > 0 ? 0 : 0.5));
          ctx.fill();
        };
        const coats = ['#ff8a5c', '#7a5ae0', '#2fb0a0', '#e0407a', '#ffd27a', '#3a62c8'];
        const skins = ['#efcaa8', '#d6a07a', '#c88a64', '#f2d0b2'];
        // the city waterfront street: pedestrians appear from behind the Opera House podium
        const clipX = sx(LM.opera.right, 0.25);
        ctx.save();
        ctx.beginPath();
        ctx.rect(clipX, 0, vw, vh);
        ctx.clip();
        for (let i = 0; i < 3; i++) {
          const x0 = LM.road.x0;
          const span = LM.road.x1 - x0;
          const u = (T * (3.6 + i * 1.1) + i * 173) % (span * 2);
          const dir = u < span ? 1 : -1;
          const x = dir > 0 ? x0 + u : LM.road.x1 - (u - span);
          person(x, 591, 0.25, 12, coats[i], skins[i], '#2a1a14', dir, T * 6 + i, 1);
        }
        // a red double-decker bus, driving slowly along the waterfront
        {
          const span = LM.road.x1 + 60 - (LM.road.x0 - 80);
          const bxw = reduce ? 1720 : LM.road.x0 - 80 + ((T * 11 + 300) % span);
          const bL = 30;
          const bH = 15;
          const px0 = sx(bxw - bL / 2, 0.25);
          const px1 = sx(bxw + bL / 2, 0.25);
          const pyB = sy(LM.road.y + 2.6, 0.25);
          const w2 = px1 - px0;
          const hh = bH * sc;
          ctx.globalAlpha = 1;
          // body
          const bg = ctx.createLinearGradient(0, pyB - hh, 0, pyB);
          bg.addColorStop(0, '#ff4a4a');
          bg.addColorStop(0.55, '#d81e2a');
          bg.addColorStop(1, '#8a1020');
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.roundRect(px0, pyB - hh, w2, hh * 0.9, [hh * 0.18, hh * 0.24, hh * 0.06, hh * 0.06]);
          ctx.fill();
          // windows, upper and lower deck, warm inside
          const win = (y0: number, y1: number) => {
            const n = 6;
            for (let k = 0; k < n; k++) {
              const wx = px0 + w2 * (0.05 + (k * 0.82) / n);
              ctx.fillStyle = k === n - 1 ? '#3a3050' : '#ffe2a0';
              ctx.fillRect(wx, pyB - hh * y0, w2 * 0.11, hh * (y0 - y1));
            }
          };
          win(0.86, 0.62);
          win(0.48, 0.26);
          // windscreen, cream band, destination blind and headlight
          ctx.fillStyle = '#bfe0ff';
          ctx.fillRect(px1 - w2 * 0.07, pyB - hh * 0.48, w2 * 0.06, hh * 0.24);
          ctx.fillStyle = '#f2e2c4';
          ctx.fillRect(px0, pyB - hh * 0.56, w2, hh * 0.05);
          ctx.fillStyle = '#1a1424';
          ctx.fillRect(px1 - w2 * 0.2, pyB - hh * 0.92, w2 * 0.16, hh * 0.08);
          ctx.fillStyle = '#ffdf80';
          ctx.fillRect(px1 - w2 * 0.19, pyB - hh * 0.91, w2 * 0.14, hh * 0.05);
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.9;
          ctx.drawImage(haloCool, px1 - hh * 0.5, pyB - hh * 0.5, hh, hh * 0.7);
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = 1;
          ctx.fillStyle = 'rgba(20,10,30,0.45)';
          ctx.beginPath();
          ctx.ellipse(px0 + w2 / 2, pyB + hh * 0.04, w2 * 0.55, hh * 0.08, 0, 0, Math.PI * 2);
          ctx.fill();
          // wheels
          ctx.fillStyle = '#151020';
          for (const f of [0.2, 0.8]) {
            ctx.beginPath();
            ctx.arc(px0 + w2 * f, pyB - hh * 0.08, hh * 0.13, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#b8b0c8';
          for (const f of [0.2, 0.8]) {
            ctx.beginPath();
            ctx.arc(px0 + w2 * f, pyB - hh * 0.08, hh * 0.05, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
        // visitors strolling to the Colosseum along the stone path
        for (let i = 0; i < 2; i++) {
          const u = (T * 0.02 + i * 0.5) % 2;
          const t = u < 1 ? u : 2 - u;
          const x = 996 + t * 70;
          const y = 882 - Math.sin(t * Math.PI) * 6 - t * 24;
          person(x, y, 0.68, 26, coats[i + 2], skins[i + 1], '#1a1214', u < 1 ? 1 : -1, T * 5.5 + i * 2, clamp(Math.min(t, 1 - t) / 0.06));
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'lighter';
      }
      // the blossom glows from within, and sparkles
      const bx = sx(20, 0.68);
      const by = sy(470, 0.68);
      ctx.globalAlpha = 0.22 + blossom * 0.22 + (spotHot('blossom') ? 0.15 : 0);
      ctx.drawImage(pinkBloom, bx - 420 * sc, by - 260 * sc, 840 * sc, 520 * sc);
      for (const t of twinkles) {
        const a = Math.pow(Math.max(0, Math.sin(T * t.sp + t.ph)), 6);
        if (a < 0.05) continue;
        const s = 9 * t.s * Math.sqrt(sc);
        ctx.globalAlpha = a;
        ctx.drawImage(sparkle, sx(t.x, 0.68) - s, sy(t.y, 0.68) - s, s * 2, s * 2);
      }
      // fireflies over the meadow and under the tree
      for (const f of flies) {
        f.vx += rand(-20, 20) * dt;
        f.vy += rand(-20, 20) * dt;
        f.vx *= 0.98;
        f.vy *= 0.98;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        if (f.x < 1180 && f.x > 620) f.vx += 30 * dt * (f.x > 900 ? 1 : -1);
        if (f.x > 1100) {
          f.x = clamp(f.x, 1180, 1890);
          f.y = clamp(f.y, 620 - (f.x - 1180) * 0.04, 920);
        } else f.y = clamp(f.y, 600, 920);
        const a = Math.pow(Math.max(0, Math.sin(T * 1.3 + f.ph)), 3);
        if (a < 0.03) continue;
        const s = 10 * Math.sqrt(sc);
        ctx.globalAlpha = a * (spotHot('jetty') ? 1 : 0.85);
        ctx.drawImage(fireGlow, sx(f.x, f.d) - s, sy(f.y, f.d) - s, s * 2, s * 2);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';

      // steam from the teapot and the cup on the jetty
      if (!reduce) {
        puffT -= dt;
        if (puffT < 0) {
          puffT = 0.14;
          puffs.push({ x: 284 + rand(-3, 3), y: 750, t: 0, d: 0.68, s: 1 });
          if (Math.random() < 0.45) {
            const [cx2, cy2] = LM.village.chimneys[(Math.random() * LM.village.chimneys.length) | 0];
            puffs.push({ x: cx2 + rand(-1, 1), y: cy2 - 2, t: 0, d: 0.25, s: 0.36 });
          }
        }
      }
      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i];
        p.t += dt;
        if (p.t > 2.6) {
          puffs.splice(i, 1);
          continue;
        }
        const rr = (4 + p.t * 9) * p.s * sc;
        ctx.globalAlpha = 0.5 * Math.sin((p.t / 2.6) * Math.PI) * (spotHot('tea') ? 1.4 : 1);
        ctx.drawImage(steamSp, sx(p.x + Math.sin(p.t * 2.4 + i) * 4 * p.s, p.d) - rr, sy(p.y - p.t * 22 * p.s, p.d) - rr, rr * 2, rr * 2);
      }
      ctx.globalAlpha = 1;

      // sky lanterns: far ones small and sharp, near ones soft bokeh; stream up while closing
      const rush = 1 + closeP * 5;
      for (const L of lanterns) {
        if (!reduce) {
          L.y -= L.vy * dt * rush * (0.6 + L.d * 0.6);
          L.ph += dt * 0.8;
          L.x += (Math.sin(L.ph * 0.6) * 6 + (L.x < 800 ? -4 : 4)) * dt;
        }
        const x = sx(L.x + Math.sin(L.ph) * 8, L.d);
        const y = sy(L.y, L.d);
        if (ptr.over && ptr.sx >= 0) {
          const dd = Math.hypot(x - ptr.sx, y - ptr.sy);
          const near = dd < 90 ? 1 - dd / 90 : 0;
          L.hot += (near - L.hot) * Math.min(1, dt * 6);
          if (near > 0) L.x += ((x - ptr.sx) / (dd || 1)) * near * dt * 30;
        } else L.hot *= 0.95;
        if (L.y < 140 || y < -120) {
          Object.assign(L, newLantern(true));
          continue;
        }
        const fadeIn = clamp((516 - L.y) / 30);
        const fadeOut = clamp((L.y - 140) / 220);
        drawLantern(L, x, y, L.size * sc * (0.45 + L.d * 0.9), clamp(L.glow + L.hot * 0.8, 0, 1.7), fadeIn * fadeOut);
      }

      // petals: from the canopy, in depth (back, mid, out-of-focus front), on a swirling wind
      if (!reduce) {
        const rate = ((ph ? 2.2 : 4.5) + blossom * (ph ? 7 : 12)) * (1 - closeP) * 0.62;
        let n = rate * dt;
        while (n > 0) {
          if (Math.random() < n) {
            const dd = Math.random();
            // from the blossom canopy, drifting down onto the bank
            addPetal(...tw(rand(-220, 290), rand(380, 580)), dd < 0.25 ? 0.6 : 0.68);
          }
          n -= 1;
        }
        // a steady drift over the picnic carpet and the rest of the green bank
        let m = rate * 0.15 * dt;
        while (m > 0) {
          if (Math.random() < m) {
            const bx = rand(120, 530);
            addPetal(bx, bankTop(bx) + rand(4, 50), 0.68);
          }
          m -= 1;
        }
        if (false && Math.random() < dt * (0.25 + blossom * 1.2) * (1 - closeP) * 0.6) addPetal(...tw(rand(-300, 320), rand(380, 560)), 0.95, 0, true);
      }
      const wind = 4 + Math.sin(T / 2.3) * 6 + Math.max(0, Math.sin(T / 5.1)) * 8;
      for (let i = petals.length - 1; i >= 0; i--) {
        const pe = petals[i];
        if (pe.flat) {
          // resting on the grass, then fading
          pe.flat += dt;
          pe.life = clamp(1 - (pe.flat - 5) / 3) * (1 - closeP);
          if (pe.life <= 0) {
            petals.splice(i, 1);
            continue;
          }
        } else if (!reduce) {
          // petals drift over the green bank; the wind turns back before the water
          const target = wind + Math.sin(pe.y * 0.02 + T * 1.1 + pe.rot) * 16;
          pe.vx += (target - pe.vx) * Math.min(1, dt * 0.9);
          pe.vy += (16 + Math.sin(pe.a * 2) * 12 + Math.cos(pe.x * 0.015 + T) * 6 - pe.vy) * Math.min(1, dt * 1.2);
          pe.x += pe.vx * dt;
          pe.y += pe.vy * dt;
          pe.a += pe.va * dt;
          pe.rot += pe.vr * dt;
          // land on the water, or settle on the grass
          if (pe.y >= pe.land) {
            pe.flat = 0.001;
            pe.a = 0;
            pe.y = pe.land;
          }
          if (pe.x > 660) pe.life -= dt * 0.8;
          // never over the mountain or the Swiss houses: a petal drifting in front of them fades away at once
          // strictly over the green bank: a petal that drifts off it (above the top edge or past the shore) is gone
          if (pe.x > 560 || (pe.y < bankTop(pe.x) + 2 && pe.x > 330)) pe.life -= dt * 4;
        }
        const x = sx(pe.x, pe.d);
        const y = sy(pe.y, pe.d);
        if (pe.life <= 0 || y > vh + 80 || x < -120 || x > vw + 160 || pe.y > 960) {
          petals.splice(i, 1);
          continue;
        }
        drawPetal(pe, x, y, pe.size * sc);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalAlpha = 1;

      if (visible) raf = requestAnimationFrame(frame);
    };
    let hoverId = '';
    const spotHot = (id: string) => hoverId === id;
    const wake = () => {
      if (!raf && visible) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    /* ---------------------------- interactions ---------------------------- */
    let lastPetal = 0;
    const spotOf = (t: EventTarget | null) => (t instanceof Element ? (t.closest('[data-spot]') as SVGGElement | null) : null);
    const placeTip = (x: number, y: number, b: DOMRect, above = false) => {
      if (tip.current) tip.current.style.transform = `translate(${Math.min(x + 16, b.width - 260)}px, ${above ? Math.max(8, y - 96) : y + 18}px)`;
    };

    const onMove = (e: PointerEvent) => {
      const b = st.getBoundingClientRect();
      ptr.sx = e.clientX - b.left;
      ptr.sy = e.clientY - b.top;
      ptr.over = true;
      if (POINTER_PARALLAX && e.pointerType === 'mouse') {
        ptr.tx = (ptr.sx / b.width) * 2 - 1;
        ptr.ty = (ptr.sy / b.height) * 2 - 1;
      }
      const sEl = spotOf(e.target);
      const id = sEl?.dataset.spot ?? null;
      hoverId = id ?? '';
      setSpot((cur) => (cur === id ? cur : id));
      if (st.dataset.hover !== hoverId) st.dataset.hover = hoverId;
      if (id) placeTip(ptr.sx, ptr.sy, b);
      if (id === 'blossom' && performance.now() - lastPetal > 40) {
        lastPetal = performance.now();
        const w = toWorld(ptr.sx, ptr.sy, 0.68);
        addPetal(w.x, w.y, 0.68, 30);
      }
      const w = toWorld(ptr.sx, ptr.sy, 0.42);
      if (w.y > 618 && w.y < 860 && (rings.length === 0 || rings[rings.length - 1].t > 0.3)) rings.push({ x: w.x, y: w.y, t: 0, s: 1 });
      wake();
    };
    const onLeave = () => {
      ptr.tx = 0;
      ptr.ty = 0;
      ptr.over = false;
      ptr.sx = -1;
      hoverId = '';
      st.dataset.hover = '';
      setSpot(null);
    };
    const onDown = (e: PointerEvent) => {
      const sEl = spotOf(e.target);
      if (!sEl) return;
      const id = sEl.dataset.spot!;
      const b = st.getBoundingClientRect();
      ptr.sx = e.clientX - b.left;
      ptr.sy = e.clientY - b.top;
      hoverId = id;
      setSpot(id);
      st.dataset.hover = id;
      placeTip(ptr.sx, ptr.sy, b, true);
      track('hero_spot_touched', { spot: id });
      if (id === 'blossom') {
        const w = toWorld(ptr.sx, ptr.sy, 0.68);
        for (let i = 0; i < 26; i++) addPetal(w.x + rand(-30, 30), w.y + rand(-20, 20), 0.68, 40);
      }
      wake();
    };
    const onClick = (e: MouseEvent) => {
      const sEl = spotOf(e.target);
      if (!sEl || !matchMedia('(hover: hover)').matches) return;
      const spt = SPOTS[sEl.dataset.spot!];
      if (spt?.slug) onPickRef.current?.(spt.slug);
    };

    /* ------------------------------ lifecycle ------------------------------ */
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      wake();
    });
    io.observe(st);
    const ro = new ResizeObserver(() => {
      size();
      wake();
    });
    ro.observe(st);
    const onScroll = () => wake();
    st.addEventListener('pointermove', onMove);
    st.addEventListener('pointerleave', onLeave);
    st.addEventListener('pointerdown', onDown);
    st.addEventListener('click', onClick);
    window.addEventListener('scroll', onScroll, { passive: true });
    wake();

    return () => {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(raf);
      st.removeEventListener('pointermove', onMove);
      st.removeEventListener('pointerleave', onLeave);
      st.removeEventListener('pointerdown', onDown);
      st.removeEventListener('click', onClick);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const info = spot ? SPOTS[spot] : null;


  return (
    <section ref={root} className={`culture-hero relative${SCROLL_STORY ? ' culture-hero--story' : ' culture-hero--still'}`} aria-labelledby="hero-title">
      <div ref={stage} className="culture-stage">
        <canvas ref={skyCv} aria-hidden className="culture-sky" />
        <svg ref={svg} className="culture-svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" role="img" aria-label="An illustrated world at night: sky lanterns rising over a bridge, tea under glowing cherry blossoms, the Matterhorn under the stars above a misty alpine lake, a pagoda and a palace on the skyline.">
          <g ref={cam}>
            <CultureWorld />
          </g>
        </svg>
        <canvas ref={cv} aria-hidden className="culture-canvas" />
        <div aria-hidden className="culture-vignette" />

        {/* before the journey: a quiet invitation to scroll */}
        <div className="culture-start" aria-hidden="false">
          <p className="culture-start-cue">
            <span className="culture-start-line" aria-hidden />
            Scroll to explore
          </p>
        </div>

        {/* the story: a label pinned to each landmark */}
        {LABELS.map((L, i) => (
          <div
            key={L.place}
            ref={(n) => {
              labelEls.current[i] = n;
            }}
            className="culture-label"
            aria-hidden
          >
            <span className="culture-label-place">{L.place}</span>
            <span className="culture-label-rule" />
            <span className="culture-label-line">{L.line}</span>
          </div>
        ))}
        {/* the destination card: which countries are in view, bottom left */}
        {STOPS.map((S, i) => (
          <div
            key={S.u}
            ref={(n) => {
              destEls.current[i] = n;
            }}
            className="culture-dest"
            style={{ visibility: 'hidden' }}
            aria-hidden
          >
            <span className="culture-dest-kicker">
              <span className="culture-dest-pin" />
              Now exploring
            </span>
            <ul className="culture-dest-list">
              {S.countries.map((c, j) => (
                <li key={c.slug} style={{ ['--i' as string]: j }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={flagSrc(c.slug)} alt="" width={26} height={26} className="culture-dest-flag" />
                  <span>{c.name}</span>
                </li>
              ))}
            </ul>
            <span className="culture-dest-hint">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10" />
                <path d="M12 9.5a1.5 1.5 0 0 1 3 0V11" />
                <path d="M15 10.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-.6a5 5 0 0 1-4-2l-2.6-3.5a1.5 1.5 0 0 1 2.3-1.9L9 15" />
              </svg>
              <span className="hover">Hover a landmark to explore · click to fly there</span>
              <span className="touch">Tap a landmark to explore</span>
            </span>
          </div>
        ))}
        {/* a quiet way past the journey */}
        <button
          type="button"
          className="culture-skip"
          hidden={!SCROLL_STORY}
          onClick={() => {
            const h = root.current;
            if (h) window.scrollTo({ top: h.offsetTop + h.offsetHeight - window.innerHeight, behavior: 'smooth' });
          }}
        >
          Skip the journey ↓
        </button>

        {/* the words, once the whole world is in view */}
        <div className="culture-copy">
          <h1 id="hero-title" className="culture-title">
            Explore Cultures, <span>Uncover Curiosities.</span>
          </h1>
        </div>

        {/* a place label that follows the hand */}
        <div ref={tip} className={`culture-tip ${info ? 'is-on' : ''}`} role="status" aria-live="polite">
          {info && (
            <>
              <span className="culture-tip-label">{info.label}</span>
              <span className="culture-tip-place">{info.place}</span>
              {info.slug && (
                <button
                  type="button"
                  className="culture-tip-go"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPick?.(info.slug!);
                  }}
                >
                  Find it on the globe →
                </button>
              )}
            </>
          )}
        </div>
      </div>
      <PlaneFlight />
    </section>
  );
}
