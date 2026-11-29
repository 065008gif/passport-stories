/**
 * Landmarks and landscape for the Culture Map hero, drawn as static SVG
 * (anything that moves is painted on the light canvas by CultureHero).
 * Left: the cherry garden and hanami picnic, a natural far shore under the mountain.
 * Right: London (the Eye, terraces, a waterfront street with a bus), Gardens by the Bay,
 * Paris and the Eiffel Tower on the skyline; the Opera House on the waterfront;
 * the Colosseum on the near bank.
 * The positions below are shared with CultureHero through LM.
 */
import React from 'react';
import { Person, Sitter, LOOKS } from './cultureFigures';

function rnd(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/* shared geometry (world units) */
export const LM = {
  eye: { x: 1158, y: 460, r: 100, caps: 40 },
  eiffel: { x: 1576, base: 600, top: 304, w: 56 },
  opera: { x: 1382, base: 578, k: 0.3, right: 1530 },
  village: {
    chalets: [
      [416, 594, 44],
      [482, 586, 58],
      [550, 590, 44],
    ] as [number, number, number][],
    chimneys: [
      [425, 557],
      [494, 538],
      [559, 553],
    ] as [number, number][],
    flag: { x: 446, base: 598, top: 540 },
  },
  // street lamps on the waterfront street
  lamps: [1540, 1600, 1660, 1720, 1790, 1860],
  /** the cherry tree's size (1 = its original size); it scales about the foot of its trunk at world (0, 830) */
  treeScale: 0.86,
  road: { y: 600, x0: 1496, x1: 1960 },
  colosseum: { x: 1420, y: 716, a: 136, b: 36, h: 98 },
  boats: [
    // drawn back to front: the little sampan far out, then the two travelling boats
    { kind: 'sampan', x: 1720, y: 630, len: 42, dir: -1, d: 0.42 },
    { kind: 'hoian', x: 1178, y: 688, len: 132, dir: 1, d: 0.42 },
    { kind: 'thai', x: 410, y: 676, len: 176, dir: -1, d: 0.42 },
  ] as { kind: 'hoian' | 'thai' | 'sampan'; x: number; y: number; len: number; dir: 1 | -1; d: number }[],
  coloLamps: [
    [1178, 738],
    [1350, 722],
    [1520, 716],
    [1690, 710],
    [1860, 708],
    [1074, 852],
    [1812, 842],
  ] as [number, number][],
};

export function LandmarkDefs() {
  return (
    <>
      <linearGradient id="lm-eye-rim" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset=".35" stopColor="#ff8ad6" />
        <stop offset=".7" stopColor="#ff4fb4" />
        <stop offset="1" stopColor="#ffb4e6" />
      </linearGradient>
      <linearGradient id="lm-eye-leg" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#fff4fb" />
        <stop offset="1" stopColor="#c86aa8" />
      </linearGradient>
      <linearGradient id="lm-eiffel" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#a8561a" />
        <stop offset=".3" stopColor="#f2b04a" />
        <stop offset=".5" stopColor="#ffe9a6" />
        <stop offset=".7" stopColor="#f6b648" />
        <stop offset="1" stopColor="#8e4414" />
      </linearGradient>
      <pattern id="lm-lattice" width="5" height="5" patternUnits="userSpaceOnUse">
        <path d="M0,0 L5,5 M5,0 L0,5" stroke="#5e2808" strokeWidth=".6" opacity=".55" />
      </pattern>
      <linearGradient id="lm-sail" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset=".3" stopColor="#fbf5ea" />
        <stop offset=".65" stopColor="#e6dcf4" />
        <stop offset="1" stopColor="#b6b4ea" />
      </linearGradient>
      <linearGradient id="lm-sail-shade" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#cfc6f0" />
        <stop offset=".6" stopColor="#929ddc" />
        <stop offset="1" stopColor="#6c7ac4" />
      </linearGradient>
      <linearGradient id="lm-glass" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffcf7a" />
        <stop offset="1" stopColor="#c86a3a" />
      </linearGradient>
      <linearGradient id="lm-podium" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f0cfa6" />
        <stop offset="1" stopColor="#9a6a54" />
      </linearGradient>
      <linearGradient id="lm-quay" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8a7aa8" />
        <stop offset="1" stopColor="#3e3462" />
      </linearGradient>
      <linearGradient id="lm-roof-paris" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#9aa0d4" />
        <stop offset="1" stopColor="#4a4a86" />
      </linearGradient>
      <linearGradient id="lm-facade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f2d6bc" />
        <stop offset="1" stopColor="#a8808e" />
      </linearGradient>
      <linearGradient id="lm-wood" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#c47a42" />
        <stop offset=".55" stopColor="#94522a" />
        <stop offset="1" stopColor="#5c2e18" />
      </linearGradient>
      <linearGradient id="lm-forecourt" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2e2858" />
        <stop offset=".55" stopColor="#4a3c86" />
        <stop offset="1" stopColor="#7a68b0" />
      </linearGradient>
      <linearGradient id="lm-gold-reflect" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffd27a" stopOpacity=".8" />
        <stop offset="1" stopColor="#ffd27a" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="lm-haussmann" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f6e4cc" />
        <stop offset="1" stopColor="#c8a0a0" />
      </linearGradient>
      <linearGradient id="lm-clock" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#f6d49a" />
        <stop offset=".6" stopColor="#d8a868" />
        <stop offset="1" stopColor="#8a6a5a" />
      </linearGradient>
      <linearGradient id="op-sail-lit" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fffaf0" />
        <stop offset=".45" stopColor="#fbe6cc" />
        <stop offset="1" stopColor="#efc89e" />
      </linearGradient>
      <linearGradient id="op-sail-shade" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f2d8bc" />
        <stop offset="1" stopColor="#c89a78" />
      </linearGradient>
      <linearGradient id="op-glass" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffd88a" />
        <stop offset="1" stopColor="#c8782e" />
      </linearGradient>
      <linearGradient id="op-podium" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#d8a872" />
        <stop offset=".6" stopColor="#b07c50" />
        <stop offset="1" stopColor="#7a5236" />
      </linearGradient>
      <linearGradient id="lm-park" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3a8a74" />
        <stop offset="1" stopColor="#1a4a48" />
      </linearGradient>
      <linearGradient id="lm-terrace" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#62bc8a" />
        <stop offset=".45" stopColor="#2f7f62" />
        <stop offset="1" stopColor="#184a44" />
      </linearGradient>
      <linearGradient id="lm-garden" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2a9a82" />
        <stop offset=".3" stopColor="#1c6e66" />
        <stop offset=".7" stopColor="#154650" />
        <stop offset="1" stopColor="#0e2c3a" />
      </linearGradient>
      <linearGradient id="lm-st-trunk" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#34266a" />
        <stop offset=".35" stopColor="#6a4ab8" />
        <stop offset=".55" stopColor="#2a8ab0" />
        <stop offset="1" stopColor="#221a52" />
      </linearGradient>
      <radialGradient id="lm-st-top" cx=".45" cy=".4" r=".7">
        <stop offset="0" stopColor="#c8fff8" />
        <stop offset=".35" stopColor="#3fd0ff" />
        <stop offset=".75" stopColor="#7a4ae6" />
        <stop offset="1" stopColor="#3a1e8a" />
      </radialGradient>
      <linearGradient id="lm-st-under" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6a3ae0" />
        <stop offset=".6" stopColor="#3a2aa0" />
        <stop offset="1" stopColor="#1c1e6a" />
      </linearGradient>
      <radialGradient id="lm-arch-lit" cx=".5" cy=".75" r=".8">
        <stop offset="0" stopColor="#fff2c0" />
        <stop offset=".45" stopColor="#ffbe5a" />
        <stop offset="1" stopColor="#b85a2a" />
      </radialGradient>
      <linearGradient id="lm-arch-dark" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2a1426" />
        <stop offset="1" stopColor="#5a2a34" />
      </linearGradient>
      <linearGradient id="lm-colo-wall" gradientUnits="userSpaceOnUse" x1="1284" y1="0" x2="1556" y2="0">
        <stop offset="0" stopColor="#f6cf92" />
        <stop offset=".35" stopColor="#e8b06e" />
        <stop offset=".7" stopColor="#cf8e5a" />
        <stop offset="1" stopColor="#8a5a62" />
      </linearGradient>
      <linearGradient id="lm-colo-shade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff0d0" stopOpacity=".25" />
        <stop offset=".6" stopColor="#7a4a6a" stopOpacity="0" />
        <stop offset="1" stopColor="#3a1e4a" stopOpacity=".55" />
      </linearGradient>
      <linearGradient id="lm-colo-inner" gradientUnits="userSpaceOnUse" x1="1300" y1="0" x2="1540" y2="0">
        <stop offset="0" stopColor="#d89c66" />
        <stop offset="1" stopColor="#8a5a5a" />
      </linearGradient>
      <radialGradient id="lm-cavea" cx=".5" cy=".62" r=".6">
        <stop offset="0" stopColor="#8a4e4a" />
        <stop offset=".6" stopColor="#c28658" />
        <stop offset="1" stopColor="#e6b078" />
      </radialGradient>
      <radialGradient id="lm-plaza" cx=".5" cy=".5" r=".5">
        <stop offset="0" stopColor="#e8d0b4" />
        <stop offset=".75" stopColor="#c8ac9c" />
        <stop offset="1" stopColor="#8e7a8e" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="lm-bank-r" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3a9a6e" />
        <stop offset=".35" stopColor="#24785a" />
        <stop offset=".75" stopColor="#17504a" />
        <stop offset="1" stopColor="#0e3038" />
      </linearGradient>
      <pattern id="lm-cobble" width="7" height="5" patternUnits="userSpaceOnUse">
        <rect width="7" height="5" fill="#9a7e72" />
        <rect x=".4" y=".4" width="3" height="2" rx=".8" fill="#e2c8aa" />
        <rect x="3.9" y=".4" width="2.7" height="2" rx=".8" fill="#d6b898" />
        <rect x="-1.4" y="2.9" width="3.4" height="1.8" rx=".8" fill="#dcc0a0" />
        <rect x="2.4" y="2.9" width="3.2" height="1.8" rx=".8" fill="#e8d0b2" />
        <rect x="6" y="2.9" width="3" height="1.8" rx=".8" fill="#dcc0a0" />
      </pattern>
      <radialGradient id="lm-plaza-light" cx=".5" cy=".3" r=".7">
        <stop offset="0" stopColor="#ffd890" stopOpacity=".35" />
        <stop offset=".6" stopColor="#ffd890" stopOpacity=".08" />
        <stop offset="1" stopColor="#3a2a4a" stopOpacity=".35" />
      </radialGradient>
      <pattern id="lm-gingham" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="skewX(-18)">
        <rect width="16" height="16" fill="#fff1e2" />
        <rect width="8" height="16" fill="#e2466c" opacity=".42" />
        <rect width="16" height="8" fill="#e2466c" opacity=".42" />
      </pattern>
      <pattern id="lm-weave" width="4" height="4" patternUnits="userSpaceOnUse">
        <rect width="4" height="4" fill="#c58a46" />
        <path d="M0,2 L4,2 M2,0 L2,4" stroke="#8a5424" strokeWidth=".7" />
      </pattern>
    </>
  );
}

/* ================================ LONDON EYE ================================ */
export function LondonEye() {
  const { x, y, r } = LM.eye;
  const truss: string[] = [];
  for (let k = 0; k <= 96; k++) {
    const a = (k / 96) * Math.PI * 2;
    const rr = k % 2 ? r - 6 : r;
    truss.push(`${k ? 'L' : 'M'}${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`);
  }
  return (
    <g data-spot="londoneye" className="cw-spot">
      {/* back stays */}
      <path d={`M${x},${y} L${x + r * 0.7},602 M${x},${y} L${x + r * 0.46},602`} stroke="#c8baff" strokeWidth=".9" opacity=".55" />
      {/* the wheel: soft light, cable spokes, a double rim joined by a truss */}
      <circle cx={x} cy={y} r={r} fill="none" stroke="#ff5fb8" strokeWidth="12" opacity=".22" />
      <circle cx={x} cy={y} r={r - 2} fill="#ff6ac0" opacity=".06" />
      {Array.from({ length: 64 }, (_, k) => {
        const a = (k / 64) * Math.PI * 2;
        const off = k % 2 ? 3.4 : -3.4;
        return <line key={k} x1={x + off} y1={y} x2={x + Math.cos(a) * (r - 6)} y2={y + Math.sin(a) * (r - 6)} stroke={k % 2 ? '#ffe0f2' : '#ffa8dc'} strokeWidth=".42" opacity=".75" />;
      })}
      {Array.from({ length: 32 }, (_, k) => {
        const a = (k / 32) * Math.PI * 2;
        return <line key={`m${k}`} x1={x + Math.cos(a) * (r - 6)} y1={y + Math.sin(a) * (r - 6)} x2={x + Math.cos(a) * r} y2={y + Math.sin(a) * r} stroke="#ffe8f6" strokeWidth=".9" />;
      })}
      <circle cx={x} cy={y} r={r} fill="none" stroke="url(#lm-eye-rim)" strokeWidth="2.6" />
      <circle cx={x} cy={y} r={r - 6} fill="none" stroke="#ff7ac8" strokeWidth="1.6" />
      <circle cx={x} cy={y} r={r + 1.4} fill="none" stroke="#ffffff" strokeWidth=".5" opacity=".7" />
      <path d={truss.join(' ')} fill="none" stroke="#ffe4f4" strokeWidth=".6" opacity=".85" />
      {/* the A-frame and hub */}
      <path d={`M${x - r * 0.84},604 L${x - r * 0.75},604 L${x + 1.5},${y + 3} L${x - 2.5},${y - 1.5} Z`} fill="url(#lm-eye-leg)" />
      <path d={`M${x - r * 0.44},604 L${x - r * 0.37},604 L${x + 2.5},${y + 4} L${x},${y} Z`} fill="url(#lm-eye-leg)" opacity=".85" />
      {[0.12, 0.3, 0.48, 0.66, 0.82].map((f, i, arr) => {
        const yy = 604 - f * (604 - y);
        const nx = arr[i + 1];
        const y2 = nx ? 604 - nx * (604 - y) : yy;
        return (
          <g key={f}>
            <line x1={x - r * 0.8 * (1 - f)} y1={yy} x2={x - r * 0.4 * (1 - f)} y2={yy} stroke="#e8e0ff" strokeWidth=".9" opacity=".85" />
            {nx && <line x1={x - r * 0.8 * (1 - f)} y1={yy} x2={x - r * 0.4 * (1 - nx)} y2={y2} stroke="#d8ccff" strokeWidth=".6" opacity=".7" />}
          </g>
        );
      })}
      <path d={`M${x - r * 0.9},604 L${x - r * 0.3},604 L${x - r * 0.32},598 L${x - r * 0.88},598 Z`} fill="#6a5a9a" />
      <circle cx={x} cy={y} r="11" fill="#ff9ad8" opacity=".4" />
      <circle cx={x} cy={y} r="8.5" fill="#fff0f8" stroke="#c84a98" strokeWidth="1.2" />
      <circle cx={x} cy={y} r="5.6" fill="none" stroke="#9a8ad8" strokeWidth=".8" />
      <circle cx={x} cy={y} r="3.4" fill="#ffffff" />
      {/* boarding pier */}
      <path d={`M${x - 16},${y + r + 3} L${x + 16},${y + r + 3} L${x + 20},${y + r + 9} L${x - 20},${y + r + 9} Z`} fill="#8e7cd0" />
      <path d={`M${x - 16},${y + r + 3} L${x + 16},${y + r + 3}`} stroke="#fff0c8" strokeWidth="1" />
    </g>
  );
}

/* ================================ EIFFEL TOWER ================================ */
export function EiffelTower() {
  const { x: X, base: B, top: TOP, w: W } = LM.eiffel;
  const Ht = B - TOP;
  const hw = (y: number) => 2.6 + W * Math.pow(Math.max(0, y - TOP) / Ht, 1.85);
  const y1 = B - 0.2 * Ht; // first floor
  const y2 = B - 0.41 * Ht; // second floor
  const legW = (y: number) => hw(y) * 0.3 + 2.4;
  const f = (n: number) => n.toFixed(1);
  const ys = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, k) => a + ((b - a) * k) / n);
  // a leg below the first floor: outer edge, then the inner edge back up (side -1 left, +1 right; k shrinks the back pair)
  const leg = (side: number, k = 1, lift = 0) => {
    const yy = ys(y1 + 4, B, 14);
    const outer = yy.map((y) => `${f(X + side * hw(y) * k)},${f(y - lift)}`);
    const inner = [...yy].reverse().map((y) => `${f(X + side * (hw(y) * k - legW(y) * k))},${f(y - lift)}`);
    return `M${outer.join(' L')} L${inner.join(' L')} Z`;
  };
  const legLattice = (side: number) => {
    const yy = ys(y1 + 6, B - 1, 16);
    return yy
      .map((y, i) => {
        const o = X + side * hw(y);
        const inr = X + side * (hw(y) - legW(y));
        return `${i ? 'L' : 'M'}${f(i % 2 ? o : inr)},${f(y)}`;
      })
      .join(' ') + ' ' + yy.filter((_, i) => i % 2 === 0).map((y) => `M${f(X + side * hw(y))},${f(y)} L${f(X + side * (hw(y) - legW(y)))},${f(y)}`).join(' ');
  };
  // the grand arch between the front legs
  const archL = X - (hw(B) - legW(B));
  const archR = X + (hw(B) - legW(B));
  const archTop = y1 + 12;
  const arch = (o: number) => `M${f(archL + o)},${B} C${f(archL + o + 2)},${f(archTop + 20)} ${f(X - (archR - archL) * 0.25)},${f(archTop + o)} ${f(X)},${f(archTop + o)} C${f(X + (archR - archL) * 0.25)},${f(archTop + o)} ${f(archR - o - 2)},${f(archTop + 20)} ${f(archR - o)},${B}`;
  // the middle section: two piers with the open window between them
  const mid = ys(y2 + 2, y1 - 2, 12);
  const midOuter = `M${mid.map((y) => `${f(X - hw(y))},${f(y)}`).join(' L')} L${[...mid].reverse().map((y) => `${f(X + hw(y))},${f(y)}`).join(' L')} Z`;
  const winTop = y2 + 12;
  const midWin = `M${f(X - hw(y1) * 0.42)},${f(y1 - 2)} L${f(X - hw(winTop) * 0.34)},${f(winTop + 8)} Q${f(X)},${f(winTop - 6)} ${f(X + hw(winTop) * 0.34)},${f(winTop + 8)} L${f(X + hw(y1) * 0.42)},${f(y1 - 2)} Z`;
  const midLat = mid
    .map((y, i) => {
      const a = X - hw(y);
      const b = X - hw(y) * 0.42;
      return `${i ? 'L' : 'M'}${f(i % 2 ? a : b)},${f(y)}`;
    })
    .join(' ') + ' ' + mid.map((y, i) => `${i ? 'L' : 'M'}${f(i % 2 ? X + hw(y) : X + hw(y) * 0.42)},${f(y)}`).join(' ');
  // the upper shaft: four piers rising together, braced in belts
  const up = ys(TOP + 4, y2 - 2, 26);
  const shaft = `M${up.map((y) => `${f(X - hw(y))},${f(y)}`).join(' L')} L${[...up].reverse().map((y) => `${f(X + hw(y))},${f(y)}`).join(' L')} Z`;
  const slit = `M${up.slice(4).map((y) => `${f(X - hw(y) * 0.3)},${f(y)}`).join(' L')} L${[...up.slice(4)].reverse().map((y) => `${f(X + hw(y) * 0.3)},${f(y)}`).join(' L')} Z`;
  const upLat = [-1, 1]
    .map((side) => up.map((y, i) => `${i ? 'L' : 'M'}${f(X + side * hw(y) * (i % 2 ? 1 : 0.32))},${f(y)}`).join(' '))
    .join(' ');
  const belts = ys(TOP + 20, y2 - 8, 6).map((y) => `M${f(X - hw(y))},${f(y)} L${f(X + hw(y))},${f(y)}`).join(' ');
  const deck = (y: number, ext: number, h: number, arches: boolean) => {
    const w = hw(y) + ext;
    const n = Math.max(4, Math.round((w * 2) / 4.2));
    return (
      <g>
        <path d={`M${f(X - w)},${f(y)} L${f(X + w)},${f(y)} L${f(X + w - 2)},${f(y + 2.2)} L${f(X - w + 2)},${f(y + 2.2)} Z`} fill="#5a2408" opacity=".7" />
        <rect x={X - w} y={y - h} width={w * 2} height={h} fill="url(#lm-eiffel)" />
        <rect x={X - w} y={y - h} width={w * 2} height={h} fill="#7a3410" opacity=".35" />
        {arches
          ? Array.from({ length: n }, (_, k) => {
              const ax = X - w + 1.6 + (k * (w * 2 - 3.2)) / n;
              const aw = ((w * 2 - 3.2) / n) * 0.7;
              return <path key={k} d={`M${f(ax)},${f(y - 1)} L${f(ax)},${f(y - h * 0.55)} Q${f(ax + aw / 2)},${f(y - h * 0.95)} ${f(ax + aw)},${f(y - h * 0.55)} L${f(ax + aw)},${f(y - 1)} Z`} fill="#ffe7a0" />;
            })
          : Array.from({ length: n }, (_, k) => <rect key={k} x={X - w + 1.6 + (k * (w * 2 - 3.2)) / n} y={y - h * 0.7} width="1.3" height={h * 0.45} fill="#ffe2a0" />)}
        <path d={`M${f(X - w - 1)},${f(y - h)} L${f(X + w + 1)},${f(y - h)}`} stroke="#fff4cc" strokeWidth="1.1" />
        <path d={`M${f(X - w - 1)},${f(y - h - 2.4)} L${f(X + w + 1)},${f(y - h - 2.4)}`} stroke="#ffe6a8" strokeWidth=".5" opacity=".8" />
      </g>
    );
  };
  return (
    <g data-spot="eiffel" className="cw-spot">
      {/* a warm glow behind the ironwork */}
      <path d={`M${f(X - hw(B) - 6)},${B} L${f(X)},${TOP - 30} L${f(X + hw(B) + 6)},${B} Z`} fill="#ffc45a" opacity=".07" />
      {/* the back pair of legs, seen through the arch */}
      <path d={leg(-1, 0.66, 3)} fill="#7a3410" />
      <path d={leg(1, 0.66, 3)} fill="#7a3410" />
      {/* upper shaft */}
      <path d={shaft} fill="url(#lm-eiffel)" />
      <path d={slit} fill="#2a1438" opacity=".55" />
      <path d={shaft} fill="url(#lm-lattice)" />
      <path d={upLat} fill="none" stroke="#8a3c10" strokeWidth=".55" opacity=".85" />
      <path d={belts} stroke="#ffe7a8" strokeWidth=".7" opacity=".85" />
      {/* middle section */}
      <path d={midOuter} fill="url(#lm-eiffel)" />
      <path d={midWin} fill="#2a1438" opacity=".6" />
      <path d={midOuter} fill="url(#lm-lattice)" />
      <path d={midLat} fill="none" stroke="#8a3c10" strokeWidth=".7" opacity=".85" />
      {/* the front legs, each a lattice truss */}
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <path d={leg(sd)} fill="url(#lm-eiffel)" />
          <path d={leg(sd)} fill="url(#lm-lattice)" />
          <path d={legLattice(sd)} fill="none" stroke="#8a3c10" strokeWidth=".75" opacity=".85" />
          <path d={`M${ys(y1 + 4, B, 14).map((y) => `${f(X + sd * hw(y))},${f(y)}`).join(' L')}`} fill="none" stroke={sd < 0 ? '#fff6d0' : '#ffd27a'} strokeWidth={sd < 0 ? 1.3 : 0.9} />
          <rect x={X + sd * hw(B) - (sd < 0 ? 0 : legW(B))} y={B - 4} width={legW(B)} height="4" fill="#6a2c0c" />
        </g>
      ))}
      {/* the grand arch */}
      <path d={arch(0)} fill="none" stroke="#ffe7a8" strokeWidth="1.6" />
      <path d={arch(4)} fill="none" stroke="#d88a2a" strokeWidth="1" />
      {Array.from({ length: 15 }, (_, k) => {
        const t = (k + 1) / 16;
        const ang = Math.PI * t;
        const rx = (archR - archL) / 2;
        const cxA = (archR + archL) / 2;
        const ry = B - archTop;
        const px = cxA - Math.cos(ang) * rx;
        const py = B - Math.sin(ang) * ry;
        return <path key={k} d={`M${f(px)},${f(py)} L${f(px + Math.cos(ang) * 3)},${f(py + Math.sin(ang) * 3.6)}`} stroke="#ffd27a" strokeWidth=".6" />;
      })}
      {/* edges catching the light */}
      <path d={`M${up.map((y) => `${f(X - hw(y))},${f(y)}`).join(' L')} L${mid.map((y) => `${f(X - hw(y))},${f(y)}`).join(' L')}`} fill="none" stroke="#fff6d0" strokeWidth="1.1" />
      <path d={`M${up.map((y) => `${f(X + hw(y))},${f(y)}`).join(' L')} L${mid.map((y) => `${f(X + hw(y))},${f(y)}`).join(' L')}`} fill="none" stroke="#ffcf6a" strokeWidth=".8" opacity=".8" />
      {deck(y1, 9, 11, true)}
      {deck(y2, 6, 7, false)}
      {/* the summit: the top floor, the lantern and the antenna */}
      <rect x={X - 7} y={TOP - 7} width="14" height="7" fill="#7a3410" />
      {[-5, -2, 1, 4].map((d) => (
        <rect key={d} x={X + d} y={TOP - 5.5} width="1.6" height="3.4" fill="#fff0b8" />
      ))}
      <path d={`M${X - 8},${TOP - 7} L${X + 8},${TOP - 7}`} stroke="#fff4cc" strokeWidth="1" />
      <path d={`M${X - 4},${TOP - 7} L${X - 3},${TOP - 15} L${X + 3},${TOP - 15} L${X + 4},${TOP - 7} Z`} fill="url(#lm-eiffel)" />
      <path d={`M${X - 3},${TOP - 15} Q${X},${TOP - 21} ${X + 3},${TOP - 15} Z`} fill="#ffe7a8" />
      <path d={`M${X},${TOP - 19} L${X},${TOP - 44}`} stroke="#fff3c4" strokeWidth="1.4" strokeLinecap="round" />
      <path d={`M${X - 1.4},${TOP - 30} L${X + 1.4},${TOP - 30} M${X - 1},${TOP - 37} L${X + 1},${TOP - 37}`} stroke="#fff3c4" strokeWidth=".7" />
      <circle cx={X} cy={TOP - 45} r="1.6" fill="#ff6a5a" />
      {Array.from({ length: 9 }, (_, k) => {
        const tx = X - hw(B) + 4 + k * ((hw(B) * 2 - 8) / 8);
        const tr = 4.5 + (k % 3);
        return (
          <g key={k}>
            <circle cx={tx} cy={B - tr * 0.5} r={tr} fill="#1c4a42" />
            <circle cx={tx - tr * 0.3} cy={B - tr * 0.9} r={tr * 0.55} fill="#3e8a6a" opacity=".8" />
          </g>
        );
      })}
    </g>
  );
}

/* ================================ OPERA HOUSE ================================ */
/* Drawn in the coordinates of a reference night photograph (podium top at y 515, shells from x 280 to 1110)
   and placed in the scene by one transform. Each sail is two curved faces meeting at a ridge; the lit face
   is floodlit warm ivory, the other in softer shadow, both lined with the chevron tile ribs. */
type Pt = [number, number];
type Face = { pts: Pt[]; apex: Pt; base: [Pt, Pt]; lit: boolean };
const OPERA_FACES: Face[] = [
  // the low sail on the left, pointing out over the water
  { pts: [[282, 365], [330, 364], [380, 369], [418, 378], [398, 412], [372, 446], [346, 478], [322, 436], [300, 398]], apex: [282, 365], base: [[418, 378], [346, 478]], lit: true },
  { pts: [[418, 378], [424, 430], [434, 498], [346, 478], [372, 446], [398, 412]], apex: [418, 378], base: [[434, 498], [346, 478]], lit: false },
  // the second sail
  { pts: [[405, 315], [452, 321], [500, 334], [532, 346], [508, 402], [484, 456], [462, 506], [440, 448], [420, 380]], apex: [405, 315], base: [[532, 346], [462, 506]], lit: true },
  { pts: [[532, 346], [544, 420], [556, 514], [462, 506], [484, 456], [508, 402]], apex: [532, 346], base: [[556, 514], [462, 506]], lit: false },
  // the tallest sail
  { pts: [[496, 238], [562, 268], [622, 318], [672, 366], [722, 404], [684, 450], [640, 490], [592, 516], [560, 440], [532, 346]], apex: [496, 238], base: [[722, 404], [592, 516]], lit: true },
  { pts: [[722, 404], [722, 500], [592, 516], [640, 490], [684, 450]], apex: [722, 404], base: [[722, 500], [592, 516]], lit: false },
  // the great sail that turns back toward the land
  { pts: [[722, 404], [792, 376], [860, 366], [926, 370], [906, 412], [880, 458], [856, 516], [784, 506], [722, 500]], apex: [926, 370], base: [[722, 404], [856, 516]], lit: true },
  { pts: [[722, 404], [784, 506], [722, 500]], apex: [722, 404], base: [[784, 506], [722, 500]], lit: false },
  // the restaurant sails at the far end
  { pts: [[866, 437], [910, 440], [950, 462], [968, 528], [930, 510], [896, 480]], apex: [866, 437], base: [[950, 462], [968, 528]], lit: true },
  { pts: [[950, 462], [1000, 441], [1060, 433], [1110, 432], [1082, 460], [1040, 496], [992, 530], [968, 528]], apex: [1110, 432], base: [[950, 462], [992, 530]], lit: true },
];

function OperaArt({ people = true }: { people?: boolean }) {
  const f = (n: number) => n.toFixed(1);
  const path = (pts: Pt[]) => `M${pts.map(([x, y]) => `${f(x)},${f(y)}`).join(' L')} Z`;
  const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  return (
    <g>
      {/* glowing glass beneath the shells */}
      <path d="M262,470 L340,470 L440,500 L560,512 L720,504 L860,512 L960,524 L1106,440 L1112,532 L262,520 Z" fill="url(#op-glass)" />
      {Array.from({ length: 40 }, (_, k) => (
        <path key={k} d={`M${270 + k * 21},520 l0,-22`} stroke="#6a3a1a" strokeWidth="1.4" opacity=".45" />
      ))}
      {/* the podium: sandstone walls with rows of lit windows, steps down to the right, the quay below */}
      <path d="M240,514 L996,514 L1180,552 L1180,578 L240,578 Z" fill="url(#op-podium)" />
      <path d="M240,514 L996,514" stroke="#ffe2b0" strokeWidth="2.4" />
      {Array.from({ length: 12 }, (_, k) => (
        <path key={k} d={`M${996 + k * 15},${514 + k * 3.2} L${1180},${514 + k * 3.2 + 4}`} stroke="#f2d0a0" strokeWidth="1.3" opacity=".55" />
      ))}
      <rect x="240" y="536" width="760" height="5" fill="#7a5034" opacity=".6" />
      {Array.from({ length: 46 }, (_, k) => (
        <rect key={k} x={256 + k * 16.4} y={556} width="7" height="9" rx="1" fill={k % 5 === 2 ? '#fff4d0' : '#ffc860'} opacity={k % 7 === 3 ? 0.4 : 0.95} />
      ))}
      {Array.from({ length: 20 }, (_, k) => (
        <rect key={k} x={300 + k * 36} y={522} width="18" height="7" fill="#ffd27a" opacity=".85" />
      ))}
      <path d="M220,578 L1180,578 L1180,600 L220,600 Z" fill="#3a2a40" />
      <path d="M220,578 L1180,578" stroke="#c8a070" strokeWidth="2" />
      {Array.from({ length: 48 }, (_, k) => (
        <circle key={k} cx={230 + k * 20} cy={590} r="2.4" fill="#ffe2a0" />
      ))}
      {/* the sails */}
      {OPERA_FACES.map((fc, i) => {
        const [b0, b1] = fc.base;
        const ribs = Array.from({ length: 9 }, (_, k) => {
          const p = lerp(b0, b1, (k + 1) / 10);
          return `M${f(fc.apex[0])},${f(fc.apex[1])} L${f(p[0])},${f(p[1])}`;
        }).join(' ');
        const rows = Array.from({ length: 7 }, (_, k) => {
          const t = (k + 1) / 8;
          const a = lerp(fc.apex, b0, t);
          const b = lerp(fc.apex, b1, t);
          return `M${f(a[0])},${f(a[1])} L${f(b[0])},${f(b[1])}`;
        }).join(' ');
        return (
          <g key={i}>
            <path d={path(fc.pts)} fill={fc.lit ? 'url(#op-sail-lit)' : 'url(#op-sail-shade)'} />
            <path d={ribs} stroke={fc.lit ? '#d8b490' : '#b48a68'} strokeWidth="1.1" opacity=".55" />
            <path d={rows} stroke={fc.lit ? '#e0c09c' : '#b48a68'} strokeWidth=".8" opacity=".45" />
            <path d={path(fc.pts)} fill="none" stroke={fc.lit ? '#fff8ec' : '#e8c8a0'} strokeWidth={fc.lit ? 2.6 : 1.6} strokeLinejoin="round" />
          </g>
        );
      })}
      {/* the deep shadow where the sails overlap */}
      <path d="M418,378 L432,400 L434,498 L420,496 Z M532,346 L546,372 L556,514 L540,512 Z M722,404 L736,430 L722,500 Z" fill="#7a4a3a" opacity=".35" />
      {people && (
        <g transform="translate(0 0)">
          <Person x={300} y={578} h={34} l={LOOKS.sydney} pose="walk" />
          <Person x={330} y={578} h={32} l={LOOKS.visitorB} />
          <Person x={1120} y={560} h={32} l={LOOKS.visitorC} pose="point" facing={-1} />
          <Person x={1150} y={566} h={30} l={LOOKS.londonerCoat} pose="walk" />
        </g>
      )}
    </g>
  );
}

const operaTransform = () => `translate(${LM.opera.x} ${LM.opera.base}) scale(${LM.opera.k}) translate(-690 -515)`;

export function OperaHouse() {
  return (
    <g data-spot="opera" className="cw-spot">
      <g transform={operaTransform()}>
        <OperaArt />
      </g>
    </g>
  );
}

/* the Opera House, the London Eye and the Eiffel Tower mirrored in the lake */
export function OperaReflection() {
  const E = LM.eye;
  const mirror = 606 * 2 + 18;
  return (
    <g>
      <g opacity=".36" transform={`translate(0 ${mirror}) scale(1 -1) ${operaTransform()}`}>
        <OperaArt people={false} />
      </g>
      {/* the London Eye */}
      <g opacity=".2" transform={`translate(0 ${mirror}) scale(1 -1)`}>
        <circle cx={E.x} cy={E.y} r={E.r} fill="none" stroke="#ff9ad8" strokeWidth="3" />
        <circle cx={E.x} cy={E.y} r={E.r - 6} fill="none" stroke="#ff6ac0" strokeWidth="1.4" />
        {Array.from({ length: 24 }, (_, i) => {
          const a = (i / 24) * Math.PI * 2;
          return <line key={i} x1={E.x} y1={E.y} x2={E.x + Math.cos(a) * E.r} y2={E.y + Math.sin(a) * E.r} stroke="#ffc0e6" strokeWidth=".6" />;
        })}
      </g>
      {/* the Eiffel Tower's golden glow */}
      <path d={`M${LM.eiffel.x - 40},612 L${LM.eiffel.x},${612 + 170} L${LM.eiffel.x + 40},612 Z`} fill="url(#lm-gold-reflect)" opacity=".5" />
    </g>
  );
}

/* ================================ SWISS VILLAGE ================================ */
export function SwissVillage() {
  const { flag } = LM.village;
  return (
    <g data-spot="alps" className="cw-spot">
      <path d="M350,606 C380,592 420,578 470,572 C520,566 566,572 600,588 C614,594 626,600 640,606 Z" fill="url(#lm-terrace)" />
      <path d="M350,606 C380,592 420,578 470,572 C520,566 566,572 600,588 C614,594 626,600 640,606" fill="none" stroke="#c8ffd8" strokeWidth="1.3" opacity=".55" />
      <path d="M404,604 C420,596 440,590 462,586 C486,582 506,582 530,580" fill="none" stroke="#ecdcb4" strokeWidth="2.2" strokeLinecap="round" opacity=".9" />
      <Pine x={372} y={600} h={22} />
      <Pine x={388} y={598} h={15} />
      <Pine x={566} y={584} h={22} />
      <Pine x={586} y={590} h={26} />
      <Pine x={608} y={598} h={18} />
      {[
        [418, 592, '#ff6a8a'],
        [492, 584, '#ffd25a'],
        [548, 582, '#ffffff'],
      ].map(([sx, sy, c], i) => (
        <g key={i}>
          <ellipse cx={sx as number} cy={sy as number} rx="6" ry="3.4" fill="#2a6a4a" />
          {[-3, 0, 3, -1.5, 1.5].map((d, k) => (
            <circle key={k} cx={(sx as number) + d} cy={(sy as number) - 2 - (k > 2 ? 1.6 : 0)} r=".9" fill={c as string} />
          ))}
        </g>
      ))}
      {LM.village.chalets.map(([x, y, w], i) => (
        <Chalet key={i} x={x} y={y} w={w} />
      ))}
      {LM.village.chimneys.map(([x, y], i) => (
        <g key={i}>
          <rect x={x - 2.2} y={y} width="4.4" height="8" fill="#7a7490" />
          <rect x={x - 2.8} y={y - 1} width="5.6" height="1.6" fill="#4a4460" />
        </g>
      ))}
      <rect x={flag.x - 0.9} y={flag.top} width="1.8" height={flag.base - flag.top} fill="#f1e8da" />
      <circle cx={flag.x} cy={flag.top - 1} r="1.3" fill="#ffd27a" />
      <Person x={458} y={600} h={27} l={LOOKS.dirndl} pose="wave" facing={-1} />
      <Person x={516} y={598} h={28} l={LOOKS.swissMan} pose="point" facing={-1} />
      <Person x={530} y={598} h={18} l={LOOKS.swissChild} pose="wave" />
      <Person x={588} y={598} h={26} l={LOOKS.dirndl} pose="hold" facing={-1} />
    </g>
  );
}

function Pine({ x, y, h }: { x: number; y: number; h: number }) {
  return (
    <g>
      <rect x={x - h * 0.04} y={y - h * 0.18} width={h * 0.08} height={h * 0.18} fill="#4a2e22" />
      {[0, 1, 2].map((k) => {
        const ty = y - h * 0.15 - k * h * 0.26;
        const w = h * (0.36 - k * 0.08);
        return (
          <g key={k}>
            <path d={`M${x - w},${ty} L${x},${ty - h * 0.42} L${x + w},${ty} Z`} fill={k === 2 ? '#2a6a50' : '#1f5240'} />
            <path d={`M${x - w},${ty} L${x},${ty - h * 0.42}`} stroke="#7ad0a0" strokeWidth=".8" opacity=".55" />
            <path d={`M${x},${ty - h * 0.42} L${x + w},${ty} L${x + w * 0.2},${ty} Z`} fill="#0e2e28" opacity=".35" />
          </g>
        );
      })}
    </g>
  );
}

function Chalet({ x, y, w }: { x: number; y: number; w: number }) {
  const h = w * 0.62;
  const st = h * 0.3;
  const roofH = w * 0.36;
  const left = x - w / 2;
  const right = x + w / 2;
  const eave = w * 0.14;
  const wins = w > 46 ? 3 : 2;
  return (
    <g>
      <ellipse cx={x} cy={y + 1.5} rx={w * 0.68} ry="3.2" fill="#0b2a22" opacity=".45" />
      {/* stone ground floor and timber upper floor */}
      <rect x={left} y={y - st} width={w} height={st} fill="#9490b0" />
      {Array.from({ length: Math.round(w / 7) }, (_, k) => (
        <path key={k} d={`M${left + k * 7 + (k % 2) * 2},${y - st} L${left + k * 7 + (k % 2) * 2},${y - st / 2} M${left + k * 7 + 3.5},${y - st / 2} L${left + k * 7 + 3.5},${y}`} stroke="#6a6488" strokeWidth=".6" />
      ))}
      <path d={`M${left},${y - st / 2} L${right},${y - st / 2}`} stroke="#6a6488" strokeWidth=".6" />
      <rect x={left} y={y - h} width={w} height={h - st} fill="url(#lm-wood)" />
      {Array.from({ length: Math.floor((h - st) / 3.2) }, (_, k) => (
        <path key={k} d={`M${left},${y - h + 3.2 * (k + 1)} L${right},${y - h + 3.2 * (k + 1)}`} stroke="#4a2412" strokeWidth=".45" opacity=".55" />
      ))}
      {/* gable and roof */}
      <path d={`M${left},${y - h} L${x},${y - h - roofH * 0.82} L${right},${y - h} Z`} fill="url(#lm-wood)" />
      <path d={`M${left - eave},${y - h + 2} L${x},${y - h - roofH} L${right + eave},${y - h + 2} L${right + eave - 3},${y - h + 4} L${x},${y - h - roofH + 4} L${left - eave + 3},${y - h + 4} Z`} fill="#4e2618" />
      <path d={`M${left - eave},${y - h + 2} L${x},${y - h - roofH}`} stroke="#c89070" strokeWidth="1.2" />
      <path d={`M${x},${y - h - roofH} L${right + eave},${y - h + 2}`} stroke="#2a120a" strokeWidth="1.2" />
      <path d={`M${left - eave + 3},${y - h + 4} L${x},${y - h - roofH + 4} L${right + eave - 3},${y - h + 4}`} fill="none" stroke="#f6ead8" strokeWidth=".9" strokeDasharray="1.6 1.4" />
      {/* gable window */}
      <rect x={x - 3} y={y - h - roofH * 0.42} width="6" height="6" rx="1" fill="#ffd77a" />
      {/* balcony with geraniums */}
      <rect x={left - 2} y={y - h * 0.56} width={w + 4} height="2" fill="#3e1c0e" />
      {Array.from({ length: Math.round(w / 3) + 1 }, (_, k) => (
        <rect key={k} x={left - 1.5 + k * 3} y={y - h * 0.56 - 5} width=".9" height="5" fill="#f2e4cc" opacity=".85" />
      ))}
      <rect x={left - 2} y={y - h * 0.56 - 6} width={w + 4} height="1.2" fill="#f2e4cc" />
      {Array.from({ length: Math.round(w / 2.6) }, (_, k) => (
        <circle key={k} cx={left + 1 + k * 2.6} cy={y - h * 0.56 - 7.4 - (k % 2) * 0.8} r="1.3" fill={k % 3 ? '#ff3b4a' : '#ff8aa0'} />
      ))}
      {/* lit windows with green shutters */}
      {Array.from({ length: wins }, (_, k) => {
        const wx = left + ((k + 0.5) * w) / wins;
        return (
          <g key={k}>
            <rect x={wx - 3.2} y={y - h * 0.86} width="6.4" height="7" fill="#ffd77a" />
            <path d={`M${wx},${y - h * 0.86} L${wx},${y - h * 0.86 + 7} M${wx - 3.2},${y - h * 0.86 + 3.5} L${wx + 3.2},${y - h * 0.86 + 3.5}`} stroke="#8a4a26" strokeWidth=".6" />
            <rect x={wx - 6} y={y - h * 0.86} width="2.4" height="7" fill="#2e7d32" />
            <rect x={wx + 3.6} y={y - h * 0.86} width="2.4" height="7" fill="#2e7d32" />
            {k !== Math.floor(wins / 2) && <rect x={wx - 3} y={y - st + 2} width="6" height="6" fill="#ffcf6a" opacity=".9" />}
          </g>
        );
      })}
      <rect x={x - 3.5} y={y - st + 1} width="7" height={st - 1} rx="1" fill="#4a2010" />
      <circle cx={x + 2} cy={y - st / 2} r=".7" fill="#ffd27a" />
    </g>
  );
}

/* ================================ CITY ================================ */
/* a London terrace: brick or stucco, sash windows, a parapet and chimney pots */
function Terrace({ x, w, h, y = 600, tone = 0, seed = 1 }: { x: number; w: number; h: number; y?: number; tone?: number; seed?: number }) {
  const r = rnd(seed * 7919 + 13);
  const face = ['#9a5a5e', '#e2cdb8', '#7a5a7a', '#c98a6a'][tone % 4];
  const dark = ['#6a3a48', '#a8908e', '#54405e', '#8a5a52'][tone % 4];
  const cols = Math.max(2, Math.floor(w / 6));
  const rows = Math.max(1, Math.floor((h - 6) / 7));
  return (
    <g>
      <rect x={x} y={y - h} width={w} height={h} fill={face} />
      <rect x={x + w * 0.62} y={y - h} width={w * 0.38} height={h} fill={dark} opacity=".45" />
      <rect x={x - 0.8} y={y - h - 2} width={w + 1.6} height="2.2" fill="#f2e2cc" opacity=".8" />
      <path d={`M${x},${y - h - 2} L${x + w * 0.12},${y - h - 6} L${x + w * 0.88},${y - h - 6} L${x + w},${y - h - 2} Z`} fill="#4a4a7e" />
      {Array.from({ length: Math.max(1, Math.floor(w / 14)) }, (_, k) => {
        const cx = x + 5 + k * 14 + r() * 3;
        return (
          <g key={k}>
            <rect x={cx - 2.4} y={y - h - 11} width="4.8" height="6" fill={dark} />
            <rect x={cx - 2.8} y={y - h - 12} width="5.6" height="1.4" fill="#e8d6c0" opacity=".8" />
            {[-1.3, 0, 1.3].map((d) => (
              <rect key={d} x={cx + d - 0.45} y={y - h - 14} width=".9" height="2.2" fill="#c8704a" />
            ))}
          </g>
        );
      })}
      {Array.from({ length: rows }, (_, rr) =>
        Array.from({ length: cols }, (_, cc) => {
          const lit = r() < 0.55;
          const wx = x + 2 + cc * ((w - 4) / cols) + ((w - 4) / cols - 2.6) / 2;
          const wy = y - h + 4 + rr * 7;
          return (
            <g key={`${rr}-${cc}`}>
              <rect x={wx} y={wy} width="2.6" height="4" fill={lit ? '#ffd88a' : '#3a2a4a'} />
              {lit && <rect x={wx} y={wy + 1.9} width="2.6" height=".35" fill="#a8703a" />}
              <rect x={wx - 0.4} y={wy + 4} width="3.4" height=".5" fill="#f2e2cc" opacity=".6" />
            </g>
          );
        }),
      )}
      <rect x={x + w * 0.4} y={y - 5} width="3" height="5" rx="1.4" fill="#2a1e3a" />
      <path d={`M${x},${y - h} L${x},${y}`} stroke="#ffe8d0" strokeWidth=".6" opacity=".5" />
    </g>
  );
}

/* a Parisian block: stone façade, shopfront arcade, iron balconies, slate mansard with dormers */
function Haussmann({ x, w, h, y = 600, seed = 1 }: { x: number; w: number; h: number; y?: number; seed?: number }) {
  const r = rnd(seed * 3571 + 7);
  const cols = Math.max(2, Math.floor(w / 6.4));
  const cw = w / cols;
  const roofH = h * 0.26;
  const top = y - h;
  const floors = 4;
  const fh = (h - h * 0.2) / floors;
  return (
    <g>
      <rect x={x} y={top} width={w} height={h} fill="url(#lm-haussmann)" />
      <rect x={x + w * 0.7} y={top} width={w * 0.3} height={h} fill="#6a4a6a" opacity=".22" />
      {/* ground floor shops */}
      {Array.from({ length: cols }, (_, c) => (
        <path key={c} d={`M${x + c * cw + cw * 0.15},${y} L${x + c * cw + cw * 0.15},${y - h * 0.13} Q${x + c * cw + cw * 0.5},${y - h * 0.19} ${x + c * cw + cw * 0.85},${y - h * 0.13} L${x + c * cw + cw * 0.85},${y} Z`} fill={r() < 0.7 ? '#ffd27a' : '#4a3048'} />
      ))}
      <rect x={x} y={y - h * 0.2} width={w} height="1.2" fill="#fff0dc" opacity=".8" />
      {/* tall windows, warm or dark */}
      {Array.from({ length: floors }, (_, f) =>
        Array.from({ length: cols }, (_, c) => {
          const lit = r() < 0.5;
          const wx = x + c * cw + cw * 0.3;
          const wy = y - h * 0.2 - (f + 1) * fh + fh * 0.2;
          return <rect key={`${f}-${c}`} x={wx} y={wy} width={cw * 0.4} height={fh * 0.62} fill={lit ? '#ffdc94' : '#3e2c4a'} />;
        }),
      )}
      {/* wrought-iron balconies on the second and top floors */}
      {[1, 3].map((f) => {
        const by = y - h * 0.2 - f * fh + fh * 0.05;
        return (
          <g key={f}>
            <rect x={x - 0.6} y={by} width={w + 1.2} height=".9" fill="#2a2038" />
            {Array.from({ length: Math.floor(w / 1.6) }, (_, k) => (
              <rect key={k} x={x + k * 1.6} y={by - 2} width=".3" height="2" fill="#2a2038" opacity=".8" />
            ))}
          </g>
        );
      })}
      <rect x={x - 1.2} y={top - 1.6} width={w + 2.4} height="1.8" fill="#fff0dc" />
      {/* mansard roof and dormers */}
      <path d={`M${x - 1},${top - 1.6} L${x + 2.5},${top - roofH} L${x + w - 2.5},${top - roofH} L${x + w + 1},${top - 1.6} Z`} fill="url(#lm-roof-paris)" />
      {Array.from({ length: cols }, (_, c) => {
        const dx = x + c * cw + cw * 0.3;
        return (
          <g key={c}>
            <rect x={dx} y={top - roofH * 0.75} width={cw * 0.4} height={roofH * 0.5} fill={r() < 0.45 ? '#ffe2a0' : '#2e2848'} />
            <path d={`M${dx - 0.6},${top - roofH * 0.75} L${dx + cw * 0.2},${top - roofH * 0.95} L${dx + cw * 0.4 + 0.6},${top - roofH * 0.75} Z`} fill="#e8dcf0" opacity=".7" />
          </g>
        );
      })}
      {Array.from({ length: Math.max(1, Math.floor(w / 16)) }, (_, k) => (
        <g key={k}>
          <rect x={x + 6 + k * 16} y={top - roofH - 4} width="4" height="4" fill="#e8d6c4" />
          {[0.6, 2.2, 3.4].map((d) => (
            <rect key={d} x={x + 6 + k * 16 + d - 0.3} y={top - roofH - 6} width=".7" height="2" fill="#c8704a" />
          ))}
        </g>
      ))}
    </g>
  );
}

/* far-off city silhouettes behind the right skyline: towers, domes and spires in two hazy layers */
export function DistantCity() {
  const r = rnd(2026);
  const layer = (x0: number, x1: number, base: number, hMin: number, hMax: number, fill: string, lit: number, seed: number) => {
    const rr = rnd(seed);
    const parts: React.ReactNode[] = [];
    let x = x0;
    let k = 0;
    while (x < x1) {
      const w = 10 + rr() * 22;
      const h = hMin + rr() * (hMax - hMin);
      const kind = rr();
      const top = base - h;
      let d = `M${x.toFixed(1)},${base} L${x.toFixed(1)},${top.toFixed(1)} L${(x + w).toFixed(1)},${top.toFixed(1)} L${(x + w).toFixed(1)},${base} Z`;
      if (kind < 0.14) d += ` M${(x + w * 0.2).toFixed(1)},${top.toFixed(1)} A${(w * 0.3).toFixed(1)},${(w * 0.32).toFixed(1)} 0 0 1 ${(x + w * 0.8).toFixed(1)},${top.toFixed(1)} Z M${(x + w / 2 - 0.6).toFixed(1)},${(top - w * 0.32).toFixed(1)} l1.2,0 l0,-8 l-1.2,0 Z`;
      else if (kind < 0.26) d += ` M${(x + w * 0.3).toFixed(1)},${top.toFixed(1)} L${(x + w / 2).toFixed(1)},${(top - h * 0.45).toFixed(1)} L${(x + w * 0.7).toFixed(1)},${top.toFixed(1)} Z`;
      else if (kind < 0.42) d += ` M${(x + w * 0.15).toFixed(1)},${top.toFixed(1)} L${(x + w * 0.15).toFixed(1)},${(top - h * 0.16).toFixed(1)} L${(x + w * 0.85).toFixed(1)},${(top - h * 0.16).toFixed(1)} L${(x + w * 0.85).toFixed(1)},${top.toFixed(1)} Z`;
      parts.push(<path key={`b${k}`} d={d} fill={fill} />);
      const nWin = Math.floor((w * h) / 140 * lit);
      for (let i = 0; i < nWin; i++) {
        parts.push(<rect key={`w${k}-${i}`} x={x + 2 + rr() * (w - 4)} y={top + 3 + rr() * (h - 6)} width="1.4" height="1.6" fill={rr() < 0.8 ? '#ffd88a' : '#bfe6ff'} opacity={0.5 + rr() * 0.4} />);
      }
      x += w + rr() * 3;
      k++;
    }
    return parts;
  };
  void r;
  return (
    <g>
      <g opacity=".75">{layer(960, 1900, 615, 40, 150, '#5a4a9e', 0.25, 77)}</g>
      <g>{layer(980, 1900, 615, 24, 92, '#3e3080', 0.55, 91)}</g>
    </g>
  );
}

/* London round the Eye (with a clock tower by the water), Paris round the Eiffel Tower */
export function CityBack() {
  return (
    <g>
      {/* a soft rise of land behind the city */}
      <path d="M940,604 C1040,588 1160,580 1280,582 C1420,584 1560,574 1700,566 C1800,562 1860,562 1900,562 L1900,606 L940,606 Z" fill="url(#lm-park)" opacity=".9" />
      {/* the Victorian clock tower */}
      <g>
        <rect x="1020" y="512" width="16" height="88" fill="url(#lm-clock)" />
        {Array.from({ length: 8 }, (_, k) => (
          <rect key={k} x={1022.2 + (k % 2) * 6.2} y={524 + Math.floor(k / 2) * 18} width="2.6" height="10" fill="#ffd88a" opacity=".85" />
        ))}
        {[1021, 1024, 1027, 1030, 1033].map((x) => (
          <rect key={x} x={x} y="512" width=".5" height="88" fill="#6a4a3a" opacity=".5" />
        ))}
        <rect x="1018" y="492" width="20" height="20" fill="url(#lm-clock)" />
        <circle cx="1028" cy="502" r="7" fill="#fff4d0" />
        <circle cx="1028" cy="502" r="7" fill="none" stroke="#8a6a3a" strokeWidth="1" />
        <path d="M1028,502 L1028,497.2 M1028,502 L1031.4,503.4" stroke="#3a2a1a" strokeWidth=".9" strokeLinecap="round" />
        <path d="M1017,492 L1039,492 L1036,486 L1020,486 Z" fill="#c89a5a" />
        <path d="M1020,486 L1028,456 L1036,486 Z" fill="#5a5a8a" />
        <path d="M1028,456 L1028,446" stroke="#ffd88a" strokeWidth="1.2" />
        {[1021, 1035].map((x) => (
          <path key={x} d={`M${x - 1.6},486 L${x},474 L${x + 1.6},486 Z`} fill="#5a5a8a" />
        ))}
      </g>
      {/* London terraces */}
      {(
        [
          [1040, 20, 26, 1],
          [1062, 22, 34, 0],
          [1086, 26, 24, 3],
          [1214, 22, 30, 1],
          [1238, 26, 22, 0],
        ] as [number, number, number, number][]
      ).map(([x, w, h, t], i) => (
        <Terrace key={i} x={x} w={w} h={h} tone={t} seed={i + 3} />
      ))}
      {/* Paris */}
      {(
        [
          [1636, 28, 30],
          [1666, 34, 38],
          [1702, 26, 32],
          [1752, 34, 40],
          [1788, 30, 34],
          [1822, 36, 42],
          [1860, 32, 32],
        ] as [number, number, number][]
      ).map(([x, w, h], i) => (
        <Haussmann key={i} x={x} w={w} h={h} seed={i + 11} />
      ))}
      {/* a church spire among the Paris roofs */}
      <path d="M1736,600 L1736,552 L1742,540 L1748,552 L1748,600 Z" fill="#d8c0c8" />
      <path d="M1738,548 L1742,512 L1746,548 Z" fill="#8a7aa8" />
      <path d="M1742,512 L1742,500" stroke="#e8d8e8" strokeWidth="1.2" />
      <circle cx="1742" cy="566" r="2.6" fill="#ffe8a8" />
    </g>
  );
}

/* the waterfront street in front of the city: pavement, kerb, railing, quay wall and lamps */
export function CityWaterfront() {
  return (
    <g>
      <path d="M880,596 C940,592 980,592 1020,592 L1960,592 L1960,604 L880,604 Z" fill="#2c2448" />
      <path d="M880,592 C940,589 980,589 1020,589 L1960,589 L1960,593 L880,595 Z" fill="#c4b0e6" opacity=".55" />
      <path d="M1020,598 L1960,598" stroke="#f2e6c8" strokeWidth=".5" strokeDasharray="5 4" opacity=".5" />
      <path d="M880,604 L1960,604 L1960,612 L880,612 Z" fill="#45387a" />
      <path d="M880,604.4 L1960,604.4" stroke="#efe4ff" strokeWidth="1" opacity=".75" />
      {Array.from({ length: 55 }, (_, k) => (
        <path key={k} d={`M${884 + k * 20},605 l0,7`} stroke="#33296a" strokeWidth=".6" />
      ))}
      <path d="M1496,604 L1960,604" stroke="#8a7ab0" strokeWidth=".8" opacity=".6" />
      {[1620, 1660, 1700, 1760, 1800, 1850, 1890].map((x, i) => (
        <g key={`t${x}`}>
          <rect x={x - 0.6} y={583} width="1.2" height="6" fill="#3a2a30" />
          <ellipse cx={x} cy={580} rx={5 + (i % 2)} ry="5.4" fill="#1e5a48" />
          <ellipse cx={x - 1.4} cy={578} rx="3" ry="2.6" fill="#4a9a70" opacity=".7" />
        </g>
      ))}
      {LM.lamps.map((x) => (
        <g key={x}>
          <rect x={x - 0.45} y={580} width=".9" height="11" fill="#2a2038" />
          <path d={`M${x - 1.7},${580} L${x + 1.7},${580} L${x + 1.1},${577.4} L${x - 1.1},${577.4} Z`} fill="#fff0c4" />
          <circle cx={x} cy={579} r="3.8" fill="#ffd27a" opacity=".2" />
        </g>
      ))}
      <Person x={1640} y={591} h={12} l={LOOKS.londoner} pose="walk" />
      <Person x={1530} y={591} h={12} l={LOOKS.londonerCoat} />
      <Person x={1538} y={591} h={11.5} l={LOOKS.visitorA} pose="point" facing={-1} />
      <Person x={1720} y={591} h={12} l={LOOKS.visitorB} pose="hold" />
      <Person x={1830} y={591} h={12} l={LOOKS.sydney} pose="walk" facing={-1} />
    </g>
  );
}

/* the natural far shore on the left, below the mountain: meadows and trees, no buildings */
export function LeftShore() {
  const trees: [number, number][] = [
    [-270, 12], [-226, 9], [-180, 13], [-110, 10], [-60, 12], [-10, 9], [50, 14], [110, 10], [170, 12], [232, 9], [290, 13], [350, 9],
    [410, 12], [466, 10], [520, 13], [580, 9], [640, 12], [700, 10], [760, 13], [820, 9], [870, 11],
  ];
  return (
    <g>
      <path d="M-300,598 C-120,584 80,580 280,588 C420,594 520,588 640,584 C760,580 860,586 940,596 L940,606 L-300,606 Z" fill="url(#lm-park)" />
      <path d="M-300,598 C-120,584 80,580 280,588 C420,594 520,588 640,584 C760,580 860,586 940,596" fill="none" stroke="#a8f0d0" strokeWidth="1" opacity=".35" />
      {trees.filter(([x]) => x < 340 || x > 650).map(([x, rr], i) => (
        <g key={i}>
          <rect x={x - 0.9} y={598 - rr * 0.6} width="1.8" height={rr * 0.6} fill="#2a1e30" />
          <path d={`M${x - rr},${598 - rr * 0.55} C${x - rr * 1.05},${598 - rr * 1.6} ${x - rr * 0.2},${598 - rr * 2.1} ${x + rr * 0.2},${598 - rr * 1.9} C${x + rr},${598 - rr * 1.85} ${x + rr * 1.1},${598 - rr} ${x + rr},${598 - rr * 0.55} Z`} fill={i % 3 ? '#1d5a4c' : '#24685a'} />
          <path d={`M${x - rr * 0.8},${598 - rr * 1.1} C${x - rr * 0.7},${598 - rr * 1.7} ${x - rr * 0.1},${598 - rr * 1.95} ${x + rr * 0.25},${598 - rr * 1.8}`} fill="none" stroke="#7ad8b0" strokeWidth="1.1" opacity=".5" />
          {i % 4 === 1 && <circle cx={x + rr * 0.3} cy={598 - rr * 1.2} r={rr * 0.22} fill="#ffb8d8" opacity=".55" />}
        </g>
      ))}
      <path d="M-300,603 L940,603 L940,610 L-300,610 Z" fill="#1c4a46" />
      <path d="M-300,603 L940,603" stroke="#9ef0c8" strokeWidth=".9" opacity=".35" />
      {[60, 260, 470, 700].map((x) => (
        <ellipse key={x} cx={x} cy={605} rx="6" ry="2.4" fill="#6a5a8a" />
      ))}
    </g>
  );
}

/* ================================ COLOSSEUM ================================ */
function Cypress({ x, y, h }: { x: number; y: number; h: number }) {
  return (
    <g>
      <path d={`M${x},${y - h} C${x - h * 0.09},${y - h * 0.7} ${x - h * 0.11},${y - h * 0.25} ${x - h * 0.06},${y} L${x + h * 0.06},${y} C${x + h * 0.11},${y - h * 0.25} ${x + h * 0.09},${y - h * 0.7} ${x},${y - h} Z`} fill="#17352c" />
      <path d={`M${x},${y - h} C${x - h * 0.09},${y - h * 0.7} ${x - h * 0.11},${y - h * 0.25} ${x - h * 0.06},${y}`} fill="none" stroke="#6ac898" strokeWidth=".9" opacity=".5" />
    </g>
  );
}

export function Colosseum() {
  const { x: cx, y: cy, a: A, b: B, h: H } = LM.colosseum;
  const P = (rf: number, th: number, dy = 0) => [cx + A * rf * Math.cos(th), cy + B * rf * Math.sin(th) + dy] as const;
  const fmt = (pt: readonly [number, number]) => `${pt[0].toFixed(1)},${pt[1].toFixed(1)}`;
  const PI = Math.PI;
  const r = rnd(1414);
  // height of the outer wall around the front: whole on the left, broken and stepped down on the right
  const BREAK0 = 0.22 * PI;
  const BREAK1 = 0.42 * PI;
  const jag = Array.from({ length: 41 }, () => r());
  const hOuter = (th: number) => {
    if (th >= BREAK1) return H;
    if (th < BREAK0) return 0;
    const f = (th - BREAK0) / (BREAK1 - BREAK0);
    const step = H * 0.09;
    const v = H * (0.48 + 0.52 * f);
    const idx = Math.floor(f * 40);
    return Math.round(v / step) * step + (jag[idx] - 0.5) * 3;
  };
  const sample = (t0: number, t1: number, n: number) => Array.from({ length: n + 1 }, (_, k) => t0 + ((t1 - t0) * k) / n);
  // the front face of a ring wall between two angles, with a height function
  const face = (rf: number, t0: number, t1: number, hf: (t: number) => number, n = 90) => {
    const ts = sample(t0, t1, n);
    const top = ts.map((t) => fmt(P(rf, t, H - hf(t))));
    const bot = [...ts].reverse().map((t) => fmt(P(rf, t, H)));
    return `M${top.join(' L')} L${bot.join(' L')} Z`;
  };
  const ring = (rf: number, dy: number) => {
    const ts = sample(0, 2 * PI, 96);
    return `M${ts.map((t) => fmt(P(rf, t, dy))).join(' L')} Z`;
  };
  const arcPath = (rf: number, t0: number, t1: number, dy: (t: number) => number, n = 60) => `M${sample(t0, t1, n).map((t) => fmt(P(rf, t, dy(t)))).join(' L')}`;
  // tiers of the outer wall (fractions of the height): three arcades and the attic
  const TIERS = [0, 0.27, 0.51, 0.74, 1];
  const BAYS = 20; // bays across the front half
  const arches: React.ReactNode[] = [];
  const pilasters: string[] = [];
  const windows: React.ReactNode[] = [];
  const wallArches = (rf: number, tMin: number, hf: (t: number) => number, tiers: number[], hh: number, key: string, litEvery: number[]) => {
    for (let b = 0; b < BAYS; b++) {
      const th = PI * (b + 0.5) / BAYS;
      if (th < tMin) continue;
      const s = Math.sin(th);
      const bw = A * rf * s * (PI / BAYS);
      if (bw < 2.2) continue;
      for (let lv = 0; lv < tiers.length - 1; lv++) {
        const lvTop = tiers[lv + 1] * hh;
        if (hf(th) < lvTop - 1) continue;
        const yBase = P(rf, th, H - tiers[lv] * hh)[1];
        const yTop = P(rf, th, H - lvTop)[1];
        const [x] = P(rf, th);
        const tierH = yBase - yTop;
        if (lv === tiers.length - 2 && tiers.length === 5) {
          // the attic: small square windows in every other bay
          if (b % 2 === 0) windows.push(<rect key={`${key}w${b}`} x={x - bw * 0.14} y={yTop + tierH * 0.38} width={bw * 0.28} height={tierH * 0.22} fill="#4a2434" />);
          continue;
        }
        const w = bw * 0.64;
        const top = yTop + tierH * 0.2;
        const bottom = yBase - (lv === 0 ? 0 : tierH * 0.1);
        const rad = w / 2;
        const lit = litEvery[lv] > 0 && b % litEvery[lv] === (lv + 1) % litEvery[lv];
        const d = `M${(x - w / 2).toFixed(1)},${bottom.toFixed(1)} L${(x - w / 2).toFixed(1)},${(top + rad).toFixed(1)} A${rad.toFixed(2)},${(rad * 0.95).toFixed(2)} 0 0 1 ${(x + w / 2).toFixed(1)},${(top + rad).toFixed(1)} L${(x + w / 2).toFixed(1)},${bottom.toFixed(1)} Z`;
        arches.push(<path key={`${key}${b}-${lv}`} d={d} fill={lit ? 'url(#lm-arch-lit)' : 'url(#lm-arch-dark)'} />);
        // the carved surround and keystone of the arch
        arches.push(<path key={`${key}s${b}-${lv}`} d={`M${(x - w / 2 - 0.8).toFixed(1)},${(top + rad).toFixed(1)} A${(rad + 0.8).toFixed(2)},${((rad + 0.8) * 0.95).toFixed(2)} 0 0 1 ${(x + w / 2 + 0.8).toFixed(1)},${(top + rad).toFixed(1)}`} fill="none" stroke="#ffe6b8" strokeWidth=".7" opacity=".8" />);
        arches.push(<rect key={`${key}k${b}-${lv}`} x={x - 0.9} y={top - 1.6} width="1.8" height="2.6" fill="#ffefcc" opacity=".85" />);
        // the reveal: the thickness of the wall, seen on the side turned towards us
        const side = th > PI / 2 ? 1 : -1;
        const rx = side > 0 ? x + w / 2 - w * 0.2 : x - w / 2;
        arches.push(<path key={`${key}r${b}-${lv}`} d={`M${rx.toFixed(1)},${bottom.toFixed(1)} L${rx.toFixed(1)},${(top + rad * 0.8).toFixed(1)} L${(rx + w * 0.2).toFixed(1)},${(top + rad).toFixed(1)} L${(rx + w * 0.2).toFixed(1)},${bottom.toFixed(1)} Z`} fill={lit ? '#ffcf88' : '#a8705a'} opacity={lit ? 0.75 : 0.55} />);
      }
      // pilasters between the bays
      const thE = PI * b / BAYS;
      if (thE >= tMin && thE > 0.02) {
        const top = Math.min(hf(thE), hf(thE + 0.001));
        if (top > 4) {
          const [px, pyB] = P(rf, thE, H);
          const pyT = P(rf, thE, H - top)[1];
          pilasters.push(`M${px.toFixed(1)},${pyB.toFixed(1)} L${px.toFixed(1)},${pyT.toFixed(1)}`);
        }
      }
    }
  };
  const hInner = (th: number) => (th < BREAK1 + 0.05 ? H * 0.58 + (jag[Math.floor((th / PI) * 40)] - 0.5) * 2 : 0);
  wallArches(0.86, 0.02, hInner, [0, 0.27, 0.51], H, 'i', [3, 4]);
  const innerArches = arches.splice(0);
  const innerPil = pilasters.splice(0);
  wallArches(1, BREAK0, hOuter, TIERS, H, 'o', [1, 2, 3]);
  // block joints and weathering on the outer wall
  const joints = Array.from({ length: 220 }, (_, k) => {
    const th = BREAK0 + r() * (PI - BREAK0);
    const hgt = r() * hOuter(th);
    const [x, y] = P(1, th, H - hgt);
    const len = 2 + r() * 4 * Math.sin(th);
    return <path key={k} d={`M${(x - len / 2).toFixed(1)},${y.toFixed(1)} l${len.toFixed(1)},0`} stroke={k % 5 ? '#8a5444' : '#ffe2b8'} strokeWidth=".45" opacity={k % 5 ? 0.35 : 0.3} />;
  });
  const cornice = (f: number, key: string) => {
    const ts = sample(BREAK0, PI, 80).filter((t) => hOuter(t) >= f * H - 0.5);
    if (ts.length < 2) return null;
    return (
      <g key={key}>
        <path d={`M${ts.map((t) => fmt(P(1, t, H - f * H + 1.4))).join(' L')}`} fill="none" stroke="#6a3a3a" strokeWidth="1" opacity=".45" />
        <path d={`M${ts.map((t) => fmt(P(1, t, H - f * H))).join(' L')}`} fill="none" stroke="#ffe0a8" strokeWidth="1.3" opacity=".85" />
      </g>
    );
  };
  // the cavea: tiers stepping down to the arena
  const tiers = Array.from({ length: 11 }, (_, i) => {
    const t = i / 10;
    return { rf: 0.95 - 0.5 * t, dy: 5 + (H - 5) * Math.pow(t, 0.92) };
  });
  const front = (t: number) => H - hOuter(t);
  return (
    <g data-spot="colosseum" className="cw-spot">
      <defs>
        <clipPath id="lm-arena-clip">
          <ellipse cx={cx} cy={cy + H} rx={A * 0.45} ry={B * 0.45} />
        </clipPath>
      </defs>
      {/* the colosseum's shadow */}
      <ellipse cx={cx + 10} cy={cy + H + 4} rx={A * 1.06} ry={B * 1.02} fill="#1a0e22" opacity=".35" />
      {/* inside: seating bowl, passages and the arena */}
      <path d={ring(0.985, 1)} fill="url(#lm-cavea)" />
      <path d={`M${sample(PI, 2 * PI, 60).map((t) => fmt(P(1, t, 0))).join(' L')} L${sample(PI, 2 * PI, 60).reverse().map((t) => fmt(P(0.95, t, 8))).join(' L')} Z`} fill="#b87850" />
      {sample(PI + 0.08, 2 * PI - 0.08, 22).map((t, k) => {
        const [x, y] = P(0.975, t, 4.5);
        return <rect key={k} x={x - 1.2} y={y - 1.8} width="2.4" height="3" fill="#5a2a34" opacity=".8" />;
      })}
      {tiers.map(({ rf, dy }, i) => (
        <g key={i}>
          <path d={ring(rf, dy + 1.6)} fill="none" stroke="#6a3440" strokeWidth="1.3" opacity=".35" />
          <path d={ring(rf, dy)} fill="none" stroke={i % 2 ? '#f0c690' : '#ffdcae'} strokeWidth=".8" opacity=".6" />
        </g>
      ))}
      {Array.from({ length: 28 }, (_, k) => {
        const t = (k / 28) * 2 * PI;
        const [x1, y1] = P(tiers[1].rf, t, tiers[1].dy);
        const [x2, y2] = P(tiers[9].rf, t, tiers[9].dy);
        return <path key={k} d={`M${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)}`} stroke="#5a2a34" strokeWidth=".9" opacity=".35" />;
      })}
      <ellipse cx={cx} cy={cy + H} rx={A * 0.45} ry={B * 0.45} fill="#3a1e2c" />
      <g clipPath="url(#lm-arena-clip)">
        <rect x={cx - A * 0.45} y={cy + H - B} width={A * 0.36} height={B * 2} fill="#b07a4a" />
        {Array.from({ length: 9 }, (_, k) => (
          <path key={k} d={`M${cx - A * 0.45},${cy + H - B * 0.45 + k * 3.4} l${A * 0.36},0`} stroke="#7a4a2a" strokeWidth=".5" />
        ))}
        {[0.38, 0.3, 0.22, 0.14].map((f) => (
          <ellipse key={f} cx={cx + A * 0.02} cy={cy + H} rx={A * f} ry={B * f} fill="none" stroke="#e0b07a" strokeWidth="1.1" />
        ))}
        {[-0.18, -0.06, 0.06, 0.18].map((f) => (
          <path key={f} d={`M${cx - A * 0.08},${cy + H + B * f} L${cx + A * 0.45},${cy + H + B * f}`} stroke="#d8a670" strokeWidth=".9" />
        ))}
        {Array.from({ length: 10 }, (_, k) => (
          <path key={k} d={`M${cx - A * 0.06 + k * 10},${cy + H - B * 0.45} l0,${B * 0.9}`} stroke="#c8955e" strokeWidth=".6" opacity=".7" />
        ))}
      </g>
      <ellipse cx={cx} cy={cy + H} rx={A * 0.45} ry={B * 0.45} fill="none" stroke="#f0c890" strokeWidth="1.2" />
      {/* the inner ring, exposed where the outer wall has fallen */}
      <path d={face(0.86, 0.02, BREAK1 + 0.05, hInner, 50)} fill="url(#lm-colo-inner)" />
      {innerArches}
      <path d={innerPil.join(' ')} stroke="#f2cf98" strokeWidth=".7" opacity=".6" />
      <path d={arcPath(0.86, 0.02, BREAK1 + 0.05, (t) => H - hInner(t), 40)} fill="none" stroke="#ffe0b0" strokeWidth="1.1" opacity=".8" />
      {/* stubs of fallen piers along the old line of the outer wall */}
      {sample(0.04, BREAK0 - 0.04, 6).map((t, k) => {
        const [x, y] = P(1, t, H);
        const hh = 4 + (k % 3) * 3;
        return <path key={k} d={`M${x - 2.4},${y} L${x - 2},${y - hh} L${x + 0.6},${y - hh - 1.4} L${x + 2.4},${y - hh + 1} L${x + 2.4},${y} Z`} fill="#c99064" />;
      })}
      {/* the great outer wall: three arcades and the attic, whole on the left, broken on the right */}
      <path d={face(1, BREAK0, PI, hOuter, 120)} fill="url(#lm-colo-wall)" />
      <path d={face(1, BREAK0, PI, hOuter, 120)} fill="url(#lm-colo-shade)" opacity=".55" />
      <g>{joints}</g>
      {arches}
      {windows}
      <path d={pilasters.join(' ')} stroke="#7a4a3a" strokeWidth="1.6" opacity=".35" transform="translate(1.1 0)" />
      <path d={pilasters.join(' ')} stroke="#ffe2b0" strokeWidth="1.5" opacity=".75" />
      {/* weathering: darker stains and lighter worn patches on the old stone */}
      {Array.from({ length: 26 }, (_, k) => {
        const th = BREAK0 + 0.05 + ((k * 0.37) % 1) * (PI - BREAK0 - 0.1);
        const hh = ((k * 0.61) % 1) * hOuter(th) * 0.9;
        const [wx, wy] = P(1, th, H - hh);
        return <ellipse key={k} cx={wx} cy={wy} rx={3 + (k % 4) * 2 * Math.sin(th)} ry={2 + (k % 3)} fill={k % 3 ? '#5a3030' : '#fff0d0'} opacity=".1" />;
      })}
      {TIERS.slice(1, 4).map((f, i) => cornice(f, `c${i}`))}
      <path d={arcPath(1, BREAK0, PI, front, 120)} fill="none" stroke="#fff0cc" strokeWidth="1.3" />
      <path d={arcPath(1, PI, 2 * PI, () => 0, 60)} fill="none" stroke="#f6d4a0" strokeWidth="1.1" opacity=".85" />
      {/* the broken end of the outer wall */}
      {(() => {
        const [x, yb] = P(1, BREAK0, H);
        const yt = P(1, BREAK0, H - hOuter(BREAK0 + 0.001))[1];
        return <path d={`M${x},${yb} L${x - 1.5},${yt + 8} L${x + 1},${yt + 4} L${x - 0.5},${yt}`} fill="none" stroke="#6a3a3a" strokeWidth="1.4" opacity=".6" />;
      })()}
      {/* visitors in the piazza */}
      <Person x={cx - A * 0.96} y={cy + H + B * 1.3} h={28} l={LOOKS.visitorA} pose="point" />
      <Person x={cx - A * 0.88} y={cy + H + B * 1.38} h={26} l={LOOKS.visitorB} facing={-1} />
      <Person x={cx + A * 0.42} y={cy + H + B * 1.55} h={29} l={LOOKS.sydney} pose="hold" facing={-1} />
      <Person x={cx + A * 0.54} y={cy + H + B * 1.5} h={27} l={LOOKS.visitorC} pose="wave" />
      <Person x={cx - A * 0.12} y={cy + H + B * 1.62} h={28} l={LOOKS.londonerCoat} pose="walk" />
      <Person x={cx + A * 1.02} y={cy + H + B * 1.1} h={26} l={LOOKS.kimonoTeal} pose="walk" facing={-1} />
    </g>
  );
}

/* a clipped cypress, a lemon tree in a terracotta pot, a box-hedge bed, a marble statue, a tiered fountain */
function LemonPot({ x, y, k = 1 }: { x: number; y: number; k?: number }) {
  return (
    <g>
      <ellipse cx={x + 1} cy={y + 0.6} rx={6 * k} ry={1.6 * k} fill="#1a0e22" opacity=".35" />
      <path d={`M${x - 4.4 * k},${y - 8 * k} L${x + 4.4 * k},${y - 8 * k} L${x + 3.2 * k},${y} L${x - 3.2 * k},${y} Z`} fill="#c8643a" />
      <rect x={x - 5 * k} y={y - 9.4 * k} width={10 * k} height={1.8 * k} fill="#e08a5a" />
      <path d={`M${x + 1.5 * k},${y - 8 * k} L${x + 3.2 * k},${y}`} stroke="#8a3a2a" strokeWidth={0.8 * k} />
      <rect x={x - 0.5 * k} y={y - 15 * k} width={k} height={6 * k} fill="#5a3a2a" />
      <circle cx={x} cy={y - 19 * k} r={6.4 * k} fill="#1f5a3a" />
      <circle cx={x - 1.6 * k} cy={y - 21 * k} r={3.6 * k} fill="#3f8a5a" opacity=".8" />
      {[[-3, -18], [2.4, -21], [3, -16], [-1, -23.5], [-4, -21]].map(([dx, dy], i) => (
        <circle key={i} cx={x + dx * k} cy={y + dy * k} r={1 * k} fill="#ffd84a" />
      ))}
    </g>
  );
}

function Topiary({ x, y, h }: { x: number; y: number; h: number }) {
  return (
    <g>
      <path d={`M${x - 3},${y - 5} L${x + 3},${y - 5} L${x + 2.4},${y} L${x - 2.4},${y} Z`} fill="#c8643a" />
      <path d={`M${x},${y - h} C${x - h * 0.22},${y - h * 0.5} ${x - h * 0.24},${y - 7} ${x - h * 0.16},${y - 5} L${x + h * 0.16},${y - 5} C${x + h * 0.24},${y - 7} ${x + h * 0.22},${y - h * 0.5} ${x},${y - h} Z`} fill="#1d5a3c" />
      <path d={`M${x},${y - h} C${x - h * 0.22},${y - h * 0.5} ${x - h * 0.24},${y - 7} ${x - h * 0.16},${y - 5}`} fill="none" stroke="#7ad8a0" strokeWidth=".8" opacity=".6" />
    </g>
  );
}

function Statue({ x, y, k = 1 }: { x: number; y: number; k?: number }) {
  return (
    <g>
      <rect x={x - 5 * k} y={y - 12 * k} width={10 * k} height={12 * k} fill="#e6dcd0" />
      <rect x={x - 6 * k} y={y - 13.6 * k} width={12 * k} height={2 * k} fill="#f6efe6" />
      <rect x={x - 6 * k} y={y - 1.6 * k} width={12 * k} height={1.6 * k} fill="#c8bcb0" />
      <rect x={x + 2 * k} y={y - 12 * k} width={3 * k} height={12 * k} fill="#9a8ea8" opacity=".35" />
      {/* a draped figure */}
      <path d={`M${x - 3 * k},${y - 13.6 * k} L${x - 2 * k},${y - 26 * k} Q${x},${y - 28 * k} ${x + 2 * k},${y - 26 * k} L${x + 3.4 * k},${y - 13.6 * k} Z`} fill="#f2ebe2" />
      <path d={`M${x - 2 * k},${y - 24 * k} Q${x + 1 * k},${y - 19 * k} ${x + 3 * k},${y - 14 * k}`} fill="none" stroke="#b8acc0" strokeWidth={0.6 * k} />
      <circle cx={x} cy={y - 29.5 * k} r={2.2 * k} fill="#f6efe6" />
      <path d={`M${x + 2 * k},${y - 25 * k} L${x + 5.5 * k},${y - 31 * k}`} stroke="#f2ebe2" strokeWidth={1.4 * k} strokeLinecap="round" />
    </g>
  );
}

/* a parterre bed in perspective: box hedge border, an inner diamond, lavender and roses */
function Parterre({ cx, cy, w, d, seed }: { cx: number; cy: number; w: number; d: number; seed: number }) {
  const r = rnd(seed);
  const sk = 0.18; // the near edge a little wider than the far one
  const p = (u: number, v: number) => [cx + u * w * (1 + v * sk) * 0.5, cy + v * d * 0.5] as const;
  const poly = (pts: (readonly [number, number])[]) => `M${pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' L')} Z`;
  const outer = poly([p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)]);
  const inner = poly([p(-0.84, -0.7), p(0.84, -0.7), p(0.84, 0.7), p(-0.84, 0.7)]);
  const diamond = poly([p(0, -0.62), p(0.7, 0), p(0, 0.62), p(-0.7, 0)]);
  return (
    <g>
      <path d={outer} fill="#e8d6b8" />
      <path d={inner} fill="#7a5ab8" />
      {Array.from({ length: 60 }, (_, k) => {
        const [x, y] = p(-0.8 + r() * 1.6, -0.64 + r() * 1.28);
        return <circle key={k} cx={x} cy={y} r={0.8 + r() * 0.7} fill={k % 3 ? '#b48cff' : '#d8c0ff'} />;
      })}
      <path d={diamond} fill="#2a6a44" />
      <path d={diamond} fill="none" stroke="#1a4a30" strokeWidth="2.6" />
      {Array.from({ length: 16 }, (_, k) => {
        const [x, y] = p(-0.3 + r() * 0.6, -0.26 + r() * 0.52);
        return <circle key={k} cx={x} cy={y} r={1.2} fill={k % 2 ? '#ff5f8a' : '#ffd0dc'} />;
      })}
      <path d={inner} fill="none" stroke="#1a4a30" strokeWidth="3.4" />
      <path d={inner} fill="none" stroke="#5ab880" strokeWidth=".9" transform="translate(0 -1.4)" />
      <Topiary x={p(-0.84, 0.7)[0]} y={p(-0.84, 0.7)[1]} h={14} />
      <Topiary x={p(0.84, 0.7)[0]} y={p(0.84, 0.7)[1]} h={14} />
    </g>
  );
}

function Fountain({ x, y, k = 1 }: { x: number; y: number; k?: number }) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx={34 * k} ry={11 * k} fill="none" stroke="#1a4a30" strokeWidth={4 * k} />
      <ellipse cx={x} cy={y} rx={24 * k} ry={7.4 * k} fill="#6a5a6e" />
      <ellipse cx={x} cy={y - 1.6 * k} rx={22 * k} ry={6.4 * k} fill="#8ad0f0" />
      <ellipse cx={x} cy={y - 1.6 * k} rx={22 * k} ry={6.4 * k} fill="none" stroke="#f2e2cc" strokeWidth={1.8 * k} />
      <rect x={x - 2.4 * k} y={y - 16 * k} width={4.8 * k} height={14 * k} fill="#e8d2b4" />
      <ellipse cx={x} cy={y - 16 * k} rx={10 * k} ry={3 * k} fill="#e8d2b4" />
      <ellipse cx={x} cy={y - 16.8 * k} rx={8.4 * k} ry={2.3 * k} fill="#9ad8f0" />
      <rect x={x - 1.4 * k} y={y - 25 * k} width={2.8 * k} height={8 * k} fill="#e8d2b4" />
      <ellipse cx={x} cy={y - 25 * k} rx={4.4 * k} ry={1.4 * k} fill="#e8d2b4" />
      <path d={`M${x},${y - 26 * k} q${-7 * k},${-9 * k} ${-11 * k},${8 * k} M${x},${y - 26 * k} q${7 * k},${-9 * k} ${11 * k},${8 * k} M${x},${y - 26 * k} l0,${-6 * k}`} fill="none" stroke="#e8f8ff" strokeWidth={1 * k} opacity=".9" />
      <path d={`M${x - 10 * k},${y - 16 * k} q${-6 * k},${4 * k} ${-12 * k},${13 * k} M${x + 10 * k},${y - 16 * k} q${6 * k},${4 * k} ${12 * k},${13 * k}`} fill="none" stroke="#e8f8ff" strokeWidth={0.8 * k} opacity=".7" />
    </g>
  );
}

/* the right bank: a formal Italian garden around the Colosseum, symmetrical about its axis:
   a lakeside promenade with balustrade and urns, a row of cypresses, cobbled paths, a piazza ringed
   by box hedge and lemon trees in pots, statues at its entrances, and on either side a fountain
   between two parterre beds */
export function ColosseumBank() {
  const C = LM.colosseum;
  const pcx = C.x;
  const pcy = C.y + C.h + 10;
  const prx = 212;
  const pry = 44;
  const edge = 'M1100,762 C1140,736 1200,716 1290,706 C1380,698 1460,700 1540,696 C1640,690 1760,694 1900,690';
  const prom = 'M1108,776 C1150,750 1208,730 1294,720 C1384,712 1462,714 1542,710 C1642,704 1762,708 1900,704';
  const cobble = (d: string, w: number) => (
    <g>
      <path d={d} fill="none" stroke="#5a4a5e" strokeWidth={w + 3} strokeLinecap="round" opacity=".45" />
      <path d={d} fill="none" stroke="#dcc6a8" strokeWidth={w} strokeLinecap="round" />
      <path d={d} fill="none" stroke="#a8866e" strokeWidth={w} strokeDasharray=".8 3" opacity=".6" />
    </g>
  );
  const promY = (x: number) => 776 - 64 * Math.min(1, Math.max(0, (x - 1108) / 434)) + Math.max(0, x - 1542) * -0.017;
  return (
    <g>
      <path d={`${edge} L1900,960 L1080,960 L992,888 C1040,862 1080,822 1100,762 Z`} fill="url(#lm-bank-r)" />
      <path d="M1100,762 C1080,822 1040,862 992,888" fill="none" stroke="#a8f0d0" strokeWidth="1.6" opacity=".4" />
      {/* clipped lawn stripes */}
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <path key={k} d={`M1040,${790 + k * 28} L1900,${776 + k * 28}`} stroke="#4ab880" strokeWidth="12" opacity=".08" />
      ))}
      {/* lakeside promenade, balustrade, urns */}
      {cobble(prom, 11)}
      <path d={edge} fill="none" stroke="#f2e2cc" strokeWidth="1.4" />
      <path d={edge} fill="none" stroke="#f2e2cc" strokeWidth="5" strokeDasharray=".8 4" opacity=".85" transform="translate(0 -2.5)" />
      <path d={edge} fill="none" stroke="#f2e2cc" strokeWidth="1.2" transform="translate(0 -5)" />
      {/* a row of cypresses along the promenade, evenly spaced */}
      {Array.from({ length: 14 }, (_, k) => {
        const x = 1150 + k * 56;
        return <Cypress key={k} x={x} y={promY(x) + 22} h={k % 2 ? 50 : 56} />;
      })}
      {/* cobbled paths: from the main path to the left garden, and from each garden to the piazza */}
      {cobble('M990,884 C1030,870 1058,860 1084,856', 10)}
      {cobble(`M1140,852 L${pcx - prx + 6},${pcy}`, 9)}
      {cobble(`M${pcx + prx - 6},${pcy} L1724,848`, 9)}
      {cobble('M1112,826 C1114,800 1128,780 1150,752', 8)}
      {cobble('M1772,818 C1780,790 1792,760 1800,712', 8)}
      {/* the piazza */}
      <ellipse cx={pcx} cy={pcy} rx={prx + 10} ry={pry + 8} fill="none" stroke="#1d5a3a" strokeWidth="7" />
      <ellipse cx={pcx} cy={pcy - 2} rx={prx + 10} ry={pry + 8} fill="none" stroke="#5ab880" strokeWidth="1" opacity=".7" />
      <ellipse cx={pcx} cy={pcy} rx={prx} ry={pry} fill="url(#lm-cobble)" />
      <ellipse cx={pcx} cy={pcy} rx={prx} ry={pry} fill="url(#lm-plaza-light)" />
      {[0.55, 0.8].map((f) => (
        <ellipse key={f} cx={pcx} cy={pcy} rx={prx * f} ry={pry * f} fill="none" stroke="#f0dcc0" strokeWidth=".9" opacity=".5" />
      ))}
      <ellipse cx={pcx} cy={pcy} rx={prx} ry={pry} fill="none" stroke="#8a6e64" strokeWidth="4" />
      <ellipse cx={pcx} cy={pcy - 1.4} rx={prx} ry={pry} fill="none" stroke="#efdcc2" strokeWidth="1.5" />
      {/* the left garden: a fountain between two parterres */}
      <Parterre cx={1122} cy={796} w={60} d={30} seed={11} />
      <Fountain x={1110} y={852} k={0.85} />
      <Parterre cx={1128} cy={898} w={80} d={26} seed={12} />
      {/* the right garden, a mirror of the left */}
      <Parterre cx={1784} cy={784} w={140} d={42} seed={13} />
      <Fountain x={1764} y={846} k={1} />
      <Parterre cx={1776} cy={898} w={160} d={30} seed={14} />
      {/* statues at the piazza entrances and lemon trees round its edge */}
      <Statue x={pcx - prx - 12} y={pcy + 14} />
      <Statue x={pcx + prx + 12} y={pcy + 14} />
      {Array.from({ length: 9 }, (_, k) => {
        const t = Math.PI * (0.1 + (k * 0.8) / 8);
        return <LemonPot key={k} x={pcx + Math.cos(t) * (prx + 10)} y={pcy + Math.sin(t) * (pry + 8) + 2} k={0.95} />;
      })}
      {/* lamps */}
      {LM.coloLamps.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x - 0.9} y={y - 22} width="1.8" height="22" fill="#2a2038" />
          <rect x={x - 2.2} y={y - 1.6} width="4.4" height="1.6" fill="#2a2038" />
          <path d={`M${x - 3},${y - 22} L${x + 3},${y - 22} L${x + 2},${y - 27} L${x - 2},${y - 27} Z`} fill="#fff0c4" />
          <path d={`M${x - 2.4},${y - 27} L${x},${y - 30} L${x + 2.4},${y - 27} Z`} fill="#2a2038" />
        </g>
      ))}
      {/* people strolling */}
      <Person x={1252} y={727} h={22} l={LOOKS.visitorB} pose="walk" />
      <Person x={1264} y={726} h={20} l={LOOKS.londoner} pose="walk" phase={1} />
      <Person x={1600} y={710} h={22} l={LOOKS.kimonoViolet} pose="point" facing={-1} />
      <Person x={1150} y={824} h={24} l={LOOKS.visitorC} pose="hold" facing={-1} />
      <Person x={1724} y={822} h={24} l={LOOKS.sydney} pose="walk" />
    </g>
  );
}

/* ================================ HANAMI ================================ */
export function HanamiGarden() {
  const r = rnd(77);
  const flowers = Array.from({ length: 46 }, (_, i) => {
    const x = -280 + r() * 840;
    const y = 784 + r() * 150 + Math.max(0, (x - 460) * 0.12);
    return { x, y, s: 1.2 + r() * 1.4, c: ['#ffd0e4', '#ffffff', '#ff8ac0', '#ffe27a', '#c8a8ff'][i % 5] };
  }).filter((f) => !(f.x > 110 && f.x < 480 && f.y < 830) && f.x < Math.min(470 + (f.y - 760) * 0.6, 748 - (f.y - 772) * 1.213 - 10));
  return (
    <g data-spot="tea" className="cw-spot cw-tea">
      {/* grass contours */}
      {[
        'M-300,740 C-160,728 -40,730 80,742',
        'M-260,812 C-120,796 20,800 140,818',
        'M470,830 C540,820 600,822 640,840',
        'M-200,880 C-60,866 80,872 200,890',
        'M300,850 C400,840 480,846 560,866',
      ].map((d, i) => (
        <path key={i} d={d} fill="none" stroke="#9ef0b8" strokeWidth="1.4" opacity=".22" />
      ))}
      {/* azalea bushes */}
      {[
        [-250, 742, 26, '#ff5fa2'],
        [470, 774, 18, '#ff8ac0'],
        [-120, 740, 16, '#ff9ad0'],
        [-40, 916, 16, '#ff6fae'],
      ].map(([x, y, s, c], i) => {
        const rr = rnd(310 + i * 41);
        return (
          <g key={i}>
            <path d={`M${(x as number) - (s as number)},${y} C${(x as number) - (s as number)},${(y as number) - (s as number)} ${(x as number) + (s as number)},${(y as number) - (s as number) * 1.1} ${(x as number) + (s as number)},${y} Z`} fill="#246a48" />
            {Array.from({ length: Math.round((s as number) * 1.4) }, (_, k) => {
              const a = rr() * Math.PI;
              const d = Math.sqrt(rr()) * (s as number) * 0.85;
              return <circle key={k} cx={(x as number) + Math.cos(a) * d} cy={(y as number) - Math.sin(a) * d * 0.8 - 1} r={1.4 + rr() * 1.6} fill={k % 5 === 4 ? '#ffffff' : (c as string)} />;
            })}
          </g>
        );
      })}
      {/* the picnic mat */}
      <path d="M146,766 L428,752 L470,806 L112,824 Z" fill="#1b0c24" opacity=".28" transform="translate(4 6)" />
      <path d="M146,766 L428,752 L470,806 L112,824 Z" fill="url(#lm-gingham)" />
      <path d="M146,766 L428,752 L470,806 L112,824 Z" fill="none" stroke="#c43a5a" strokeWidth="2.2" />
      <path d="M112,824 L470,806 L472,810 L114,829 Z" fill="#b0304e" />
      <path d="M290,760 L292,816" stroke="#ffffff" strokeWidth="1" opacity=".35" />
      {/* the low table, teapot, cups, bento and dango */}
      <path d="M236,786 L240,796 M332,782 L336,792" stroke="#3a1612" strokeWidth="3" />
      <path d="M232,772 L334,767 L340,784 L228,789 Z" fill="#7a2a22" />
      <path d="M232,772 L334,767" stroke="#e8907a" strokeWidth="1.2" />
      <ellipse cx="284" cy="767" rx="13" ry="10" fill="#2f5c74" />
      <ellipse cx="280" cy="763" rx="5" ry="4" fill="#7ab8d4" opacity=".6" />
      <path d="M296,766 Q306,760 309,754" stroke="#2f5c74" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M272,760 Q266,754 274,750" stroke="#2f5c74" strokeWidth="1.8" fill="none" />
      <ellipse cx="284" cy="757.5" rx="6" ry="2" fill="#24485c" />
      <circle cx="284" cy="755" r="1.8" fill="#d8a85a" />
      {[
        [252, 776],
        [318, 773],
        [306, 780],
      ].map(([x, y], i) => (
        <g key={i}>
          <path d={`M${x - 4},${y - 5} L${x + 4},${y - 5} L${x + 3},${y} L${x - 3},${y} Z`} fill="#f6efe2" />
          <ellipse cx={x} cy={y - 5} rx="4" ry="1.3" fill="#7ab05a" />
        </g>
      ))}
      <rect x="196" y="800" width="26" height="12" rx="1.5" fill="#1a1016" />
      <rect x="198" y="801" width="22" height="4" fill="#c62828" />
      <rect x="199" y="806" width="9" height="5" fill="#fff6e8" />
      <rect x="209" y="806" width="10" height="5" fill="#ffb4c8" />
      <path d="M352,798 L372,796" stroke="#c8a060" strokeWidth="1" />
      {['#7ac06a', '#fff6ee', '#ff9ac0'].map((c, k) => (
        <circle key={c} cx={356 + k * 5.4} cy={797.5 - k * 0.2} r="2.4" fill={c} />
      ))}
      {/* the picnic basket */}
      <path d="M404,788 Q421,764 438,786" fill="none" stroke="#8a5424" strokeWidth="2.4" />
      <path d="M400,786 L442,784 L438,806 L404,808 Z" fill="url(#lm-weave)" />
      <path d="M400,786 L442,784" stroke="#e8b878" strokeWidth="1.4" />
      <path d="M402,792 L441,790" stroke="#c43a5a" strokeWidth="2.4" opacity=".85" />
      {/* the party */}
      <Sitter x={-36} y={776} h={46} l={LOOKS.kimonoBlue} facing={-1} hold="cup" />
      <Sitter x={36} y={766} h={48} l={LOOKS.kimonoTeal} hold="cup" />
      <Sitter x={206} y={796} h={56} l={LOOKS.kimonoPink} hold="pot" />
      <Sitter x={376} y={788} h={54} l={LOOKS.yukata} facing={-1} hold="cup" />
      <Sitter x={306} y={818} h={50} l={LOOKS.kimonoWhite} hold="dango" />
      <Person x={-180} y={742} h={70} l={LOOKS.kimonoViolet} parasol="#e53935" />
      <Person x={480} y={826} h={70} l={LOOKS.kimonoOrange} pose="point" facing={-1} />
      <Person x={506} y={834} h={44} l={LOOKS.kimonoBlue} pose="wave" />
      {/* wildflowers */}
      {flowers.map((f, i) => (
        <g key={i}>
          <path d={`M${f.x},${f.y} l0,${-f.s * 3}`} stroke="#2f6a44" strokeWidth=".8" />
          {[0, 1, 2, 3, 4].map((k) => {
            const a = (k / 5) * Math.PI * 2;
            return <circle key={k} cx={f.x + Math.cos(a) * f.s} cy={f.y - f.s * 3 + Math.sin(a) * f.s * 0.7} r={f.s * 0.6} fill={f.c} />;
          })}
          <circle cx={f.x} cy={f.y - f.s * 3} r={f.s * 0.4} fill="#ffcf4a" />
        </g>
      ))}
    </g>
  );
}
