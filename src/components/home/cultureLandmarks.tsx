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
  eye: { x: 1150, y: 470, r: 74, caps: 36 },
  eiffel: { x: 1574, base: 600, top: 368, w: 44 },
  opera: { x: 1182, base: 660 },
  supertrees: [
    [1306, 598, 170, 36],
    [1360, 596, 232, 46],
    [1418, 598, 196, 40],
    [1470, 598, 148, 31],
  ] as [number, number, number, number][],
  skyway: [
    [1306, 528],
    [1333, 536],
    [1360, 522],
    [1389, 534],
    [1418, 524],
  ] as [number, number][],
  // street lamps on the waterfront street
  lamps: [1340, 1400, 1460, 1530, 1600, 1660, 1720, 1790, 1860],
  road: { y: 600, x0: 1300, x1: 1960 },
  colosseum: { x: 1420, y: 722, a: 150, b: 62, h: 84 },
  coloLamps: [
    [1080, 884],
    [1200, 892],
    [1610, 906],
    [1790, 902],
  ] as [number, number][],
};

/* the quadratic Skyway curve, t in 0..1 over the whole walk */
export function skywayAt(t: number) {
  const P = LM.skyway;
  const seg = Math.min(1, Math.floor(t * 2));
  const u = t * 2 - seg;
  const [a, b, c] = [P[seg * 2], P[seg * 2 + 1], P[seg * 2 + 2]];
  const x = (1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * b[0] + u * u * c[0];
  const y = (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * b[1] + u * u * c[1];
  return [x, y] as const;
}

export function LandmarkDefs() {
  return (
    <>
      <linearGradient id="lm-eye-rim" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset=".35" stopColor="#d6c4ff" />
        <stop offset=".7" stopColor="#a8dcff" />
        <stop offset="1" stopColor="#ffc6e8" />
      </linearGradient>
      <linearGradient id="lm-eye-leg" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#fbf8ff" />
        <stop offset="1" stopColor="#8f80cc" />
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
      <linearGradient id="lm-colo-wall" gradientUnits="userSpaceOnUse" x1="1270" y1="0" x2="1570" y2="0">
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
      <linearGradient id="lm-colo-inner" gradientUnits="userSpaceOnUse" x1="1290" y1="0" x2="1560" y2="0">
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
    const rr = k % 2 ? r - 5 : r;
    truss.push(`${k ? 'L' : 'M'}${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`);
  }
  return (
    <g data-spot="londoneye" className="cw-spot">
      {/* back stays */}
      <path d={`M${x},${y} L${x + 52},600 M${x},${y} L${x + 34},600`} stroke="#c8baff" strokeWidth=".9" opacity=".55" />
      {/* the wheel: soft light, cable spokes, a double rim joined by a truss */}
      <circle cx={x} cy={y} r={r} fill="none" stroke="#b08cff" strokeWidth="11" opacity=".18" />
      <circle cx={x} cy={y} r={r - 2} fill="#8a6ae0" opacity=".06" />
      {Array.from({ length: 40 }, (_, k) => {
        const a = (k / 40) * Math.PI * 2;
        return <line key={k} x1={x + Math.cos(a) * 5} y1={y + Math.sin(a) * 5} x2={x + Math.cos(a) * (r - 5)} y2={y + Math.sin(a) * (r - 5)} stroke="#ddd2ff" strokeWidth=".45" opacity=".7" />;
      })}
      <circle cx={x} cy={y} r={r} fill="none" stroke="url(#lm-eye-rim)" strokeWidth="2.6" />
      <circle cx={x} cy={y} r={r - 5} fill="none" stroke="#b8a6ff" strokeWidth="1.3" />
      <path d={truss.join(' ')} fill="none" stroke="#eee6ff" strokeWidth=".6" opacity=".85" />
      {/* the A-frame and hub */}
      <path d={`M${x - 58},604 L${x - 52},604 L${x + 1},${y + 2} L${x - 2},${y - 1} Z`} fill="url(#lm-eye-leg)" />
      <path d={`M${x - 30},604 L${x - 25},604 L${x + 2},${y + 3} L${x},${y} Z`} fill="url(#lm-eye-leg)" opacity=".85" />
      {[0.3, 0.55, 0.78].map((f) => (
        <line key={f} x1={x - 55 + 55 * (1 - f) * 0 + f * 55} y1={604 - f * (604 - y)} x2={x - 27.5 + f * 27.5} y2={604 - f * (604 - y)} stroke="#e8e0ff" strokeWidth=".8" opacity=".8" />
      ))}
      <circle cx={x} cy={y} r="6.5" fill="#efe8ff" stroke="#8a7ac8" strokeWidth="1.2" />
      <circle cx={x} cy={y} r="2.6" fill="#ffffff" />
      {/* boarding pier */}
      <path d={`M${x - 16},${y + r + 3} L${x + 16},${y + r + 3} L${x + 20},${y + r + 9} L${x - 20},${y + r + 9} Z`} fill="#8e7cd0" />
      <path d={`M${x - 16},${y + r + 3} L${x + 16},${y + r + 3}`} stroke="#fff0c8" strokeWidth="1" />
    </g>
  );
}

/* ================================ EIFFEL TOWER ================================ */
export function EiffelTower() {
  const { x: X, base: B, top: TOP, w: HW } = LM.eiffel;
  const hw = (y: number) => 3 + HW * Math.pow((y - TOP) / (B - TOP), 1.9);
  const pts: [number, number][] = [];
  for (let y = TOP; y <= B; y += 6) pts.push([y, hw(y)]);
  pts.push([B, hw(B)]);
  const left = pts.map(([y, w]) => `L${(X - w).toFixed(1)},${y}`).join(' ');
  const right = [...pts].reverse().map(([y, w]) => `L${(X + w).toFixed(1)},${y}`).join(' ');
  const outline = `M${X},${TOP} ${left} L${X - 33},${B} C${X - 30},${B - 24} ${X - 21},${B - 44} ${X},${B - 49} C${X + 21},${B - 44} ${X + 30},${B - 24} ${X + 33},${B} ${right} Z`;
  const edgeL = `M${X},${TOP} ${left}`;
  const edgeR = `M${X},${TOP} ${[...pts].map(([y, w]) => `L${(X + w).toFixed(1)},${y}`).join(' ')}`;
  // X-bracing between the levels
  const bands: [number, number, number][] = [
    [546, 600, 3],
    [490, 536, 3],
    [434, 482, 3],
    [398, 436, 2],
  ];
  const braces: string[] = [];
  bands.forEach(([y1, y2, n]) => {
    for (let k = 0; k < n; k++) {
      const a = y1 + ((y2 - y1) * k) / n;
      const b = y1 + ((y2 - y1) * (k + 1)) / n;
      braces.push(`M${X - hw(a)},${a} L${X + hw(b) * 0.98},${b} M${X + hw(a)},${a} L${X - hw(b) * 0.98},${b}`);
    }
  });
  const plat = (y: number, ext: number, h: number) => {
    const w = hw(y) + ext;
    return (
      <g>
        <rect x={X - w} y={y - h} width={w * 2} height={h} rx="1" fill="#6e3210" />
        <rect x={X - w} y={y - h} width={w * 2} height={h * 0.35} fill="#ffe7a0" />
        {Array.from({ length: Math.max(3, Math.round(w / 3)) }, (_, k) => (
          <rect key={k} x={X - w + 2 + (k * (w * 2 - 4)) / Math.max(3, Math.round(w / 3))} y={y - h * 0.55} width="1.2" height={h * 0.35} fill="#ffd27a" />
        ))}
      </g>
    );
  };
  // Paris at the foot of the tower
  const blocks: [number, number, number][] = [
    [X - 74, 20, 16],
    [X + 56, 24, 20],
    [X + 82, 22, 15],
  ];
  return (
    <g data-spot="eiffel" className="cw-spot">
      {/* the back pair of legs, seen through the arch */}
      <path d={`M${X - 34},${B} L${X - 22},${B} Q${X - 14},${B - 30} ${X - 6},${B - 52} L${X - 14},${B - 54} Q${X - 24},${B - 30} ${X - 34},${B} Z M${X + 34},${B} L${X + 22},${B} Q${X + 14},${B - 30} ${X + 6},${B - 52} L${X + 14},${B - 54} Q${X + 24},${B - 30} ${X + 34},${B} Z`} fill="#8a3e12" opacity=".95" />
      <path d={outline} fill="none" stroke="#ffcf6a" strokeWidth="10" opacity=".16" strokeLinejoin="round" />
      <path d={outline} fill="url(#lm-eiffel)" />
      <path d={outline} fill="url(#lm-lattice)" />
      <path d={braces.join(' ')} stroke="#7a3410" strokeWidth=".9" opacity=".75" fill="none" />
      <path d={braces.join(' ')} stroke="#fff2c0" strokeWidth=".35" opacity=".6" fill="none" transform="translate(.5 -.4)" />
      {/* shaded right flank */}
      <path d={`${edgeR} L${X},${B - 49} Z`} fill="#4a1c06" opacity=".16" />
      <path d={`M${X - 33},${B} C${X - 30},${B - 24} ${X - 21},${B - 44} ${X},${B - 49} C${X + 21},${B - 44} ${X + 30},${B - 24} ${X + 33},${B}`} fill="none" stroke="#fff2b8" strokeWidth="1.6" />
      {plat(544, 5, 8)}
      {plat(488, 4, 6)}
      {plat(396, 2, 5)}
      <path d={edgeL} fill="none" stroke="#fff6d0" strokeWidth="1.2" opacity=".95" />
      <path d={edgeR} fill="none" stroke="#ffe0a0" strokeWidth=".9" opacity=".6" />
      <path d={`M${X},${TOP} L${X},${TOP - 15}`} stroke="#fff3c4" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx={X} cy={TOP - 15} r="1.6" fill="#ffffff" />
      {/* Haussmann rooftops and the trees of the Champ de Mars */}
      {blocks.map(([bx, w, h], i) => (
        <g key={i}>
          <rect x={bx} y={B - h} width={w} height={h} fill="url(#lm-facade)" />
          <path d={`M${bx - 1.5},${B - h} L${bx + 3},${B - h - 7} L${bx + w - 3},${B - h - 7} L${bx + w + 1.5},${B - h} Z`} fill="url(#lm-roof-paris)" />
          {Array.from({ length: Math.floor(w / 6) }, (_, k) => (
            <g key={k}>
              <rect x={bx + 2.5 + k * 6} y={B - h - 5} width="2" height="3" fill="#ffe3a0" opacity=".8" />
              {[0, 1, 2].filter((r) => (r + 1) * 6 < h).map((r) => (
                <rect key={r} x={bx + 2.5 + k * 6} y={B - h + 3 + r * 6} width="2.2" height="3.2" fill={(k + r + i) % 3 ? '#ffd88a' : '#6a4a6a'} />
              ))}
            </g>
          ))}
          <rect x={bx + w * 0.7} y={B - h - 10} width="2.4" height="4" fill="#7a6a8a" />
        </g>
      ))}
      {Array.from({ length: 13 }, (_, k) => {
        const tx = X - 70 + k * 11.5 + (k % 2) * 3;
        const tr = 5 + (k % 3);
        return (
          <g key={k}>
            <circle cx={tx} cy={B - tr * 0.6} r={tr} fill="#1c4a42" />
            <circle cx={tx - tr * 0.3} cy={B - tr} r={tr * 0.55} fill="#3e8a6a" opacity=".8" />
          </g>
        );
      })}
    </g>
  );
}

/* ================================ OPERA HOUSE ================================ */
type Shell = [dir: 1 | -1, fx: number, bw: number, h: number, shade?: boolean];
function ShellPath({ s, by }: { s: Shell; by: number }) {
  const [dir, fx, bw, h, shade] = s;
  // drawn pointing left (dir 1); dir -1 mirrors it about its own centre
  const ax = fx + bw * 0.16;
  const ay = by - h;
  const bx = fx + bw;
  const body = `M${fx},${by} Q${fx - bw * 0.06},${by - h * 0.62} ${ax},${ay} Q${ax + bw * 0.7},${ay + h * 0.12} ${bx},${by} Q${fx + bw * 0.5},${by - h * 0.16} ${fx},${by} Z`;
  const shadow = `M${ax},${ay} Q${ax + bw * 0.7},${ay + h * 0.12} ${bx},${by} L${bx - bw * 0.3},${by - h * 0.08} Q${ax + bw * 0.3},${ay + h * 0.5} ${ax},${ay} Z`;
  const tiles = [0.16, 0.3, 0.44, 0.58, 0.72, 0.85].map((t) => `M${fx + bw * t * 0.9},${by - h * 0.12 * (1 - t)} Q${fx + bw * t * 0.4},${by - h * (0.55 + t * 0.15)} ${ax + bw * t * 0.12},${ay + h * t * 0.12}`).join(' ');
  const flip = dir === -1 ? `translate(${2 * fx + bw} 0) scale(-1 1)` : undefined;
  return (
    <g transform={flip}>
      <path d={`M${fx + bw * 0.08},${by} Q${fx + bw * 0.5},${by - h * 0.2} ${bx - bw * 0.06},${by} Z`} fill="url(#lm-glass)" />
      <path d={body} fill={shade ? 'url(#lm-sail-shade)' : 'url(#lm-sail)'} />
      <path d={shadow} fill="#6a6ab8" opacity={shade ? 0.3 : 0.24} />
      <path d={tiles} fill="none" stroke="#b9b0e0" strokeWidth=".55" opacity=".7" />
      <path d={`M${fx},${by} Q${fx - bw * 0.06},${by - h * 0.62} ${ax},${ay}`} fill="none" stroke="#ffffff" strokeWidth="1.1" />
    </g>
  );
}

export const OPERA_SHELLS_BACK: Shell[] = [
  [1, 1084, 30, 34, true],
  [1, 1100, 40, 50, true],
  [-1, 1134, 24, 30, true],
];
export const OPERA_SHELLS_FRONT: Shell[] = [
  [1, 982, 20, 16],
  [1, 1012, 30, 28],
  [1, 1030, 42, 48],
  [1, 1052, 52, 68],
  [-1, 1090, 30, 40, true],
];

export function OperaHouse() {
  const by = LM.opera.base;
  return (
    <g data-spot="opera" className="cw-spot">
      <path d="M1026,610 L1046,602 L1336,600 C1346,626 1344,666 1334,690 C1240,698 1120,700 1032,698 Z" fill="url(#lm-forecourt)" />
      <path d="M1032,698 C1120,700 1240,698 1334,690 L1332,700 C1240,708 1120,710 1032,708 Z" fill="#45387a" />
      <path d="M1032,698 C1120,700 1240,698 1334,690" fill="none" stroke="#efe4ff" strokeWidth="1" opacity=".7" />

      <g transform="translate(-170.9 -189.9) scale(1.28)">
      {/* the reflection, broken up by the canvas ripples */}
      <g opacity=".2" transform={`translate(0 ${by * 2 + 80}) scale(1 -1)`}>
        {[...OPERA_SHELLS_BACK, ...OPERA_SHELLS_FRONT].map((s, i) => (
          <ShellPath key={i} s={s} by={by} />
        ))}
      </g>
      {/* Bennelong Point: the quay wall, the podium and the monumental steps */}
      <path d="M960,664 L1160,660 L1168,684 L952,690 Z" fill="url(#lm-podium)" />
      <path d="M960,664 L1160,660" stroke="#fff2d0" strokeWidth="1.3" />
      {Array.from({ length: 6 }, (_, k) => (
        <path key={k} d={`M${946 + k * 2},${690 - k * 4.3} L${990 - k * 1},${689 - k * 4.3}`} stroke="#f6dcb8" strokeWidth="1.1" opacity=".75" />
      ))}
      {Array.from({ length: 22 }, (_, k) => (
        <circle key={k} cx={976 + k * 8.4} cy={674 - k * 0.15} r="1" fill="#ffd88a" />
      ))}
      {OPERA_SHELLS_BACK.map((s, i) => (
        <ShellPath key={i} s={s} by={by - 2} />
      ))}
      {OPERA_SHELLS_FRONT.map((s, i) => (
        <ShellPath key={i} s={s} by={by} />
      ))}
      {/* people on the forecourt and the steps */}
      <Person x={958} y={688} h={17} l={LOOKS.sydney} pose="wave" />
      <Person x={968} y={687} h={14} l={LOOKS.visitorB} facing={-1} />
      </g>
      <Person x={1062} y={697} h={16} l={LOOKS.visitorB} pose="walk" />
      <Person x={1074} y={697} h={15} l={LOOKS.londoner} pose="walk" phase={1} />
      <Person x={1300} y={693} h={15} l={LOOKS.visitorC} pose="point" facing={-1} />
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

/* London behind the Eye, and the rooftops that lead on to Paris and the tower */
export function CityBack() {
  return (
    <g>
      {/* a soft rise of land behind the city */}
      <path d="M940,604 C1040,588 1160,580 1280,582 C1420,584 1560,574 1700,566 C1800,562 1860,562 1900,562 L1900,606 L940,606 Z" fill="url(#lm-park)" opacity=".9" />
      {([
        [1046, 24, 22, 1],
        [1072, 20, 30, 0],
        [1094, 26, 24, 3],
        [1206, 22, 28, 1],
        [1230, 26, 20, 0],
        [1256, 20, 32, 2],
        [1486, 18, 22, 1],
        [1626, 22, 26, 0],
        [1650, 26, 34, 3],
        [1678, 20, 24, 1],
        [1700, 28, 30, 2],
        [1760, 24, 22, 0],
        [1786, 22, 32, 1],
        [1812, 30, 26, 3],
        [1846, 24, 34, 0],
        [1872, 28, 24, 2],
      ] as [number, number, number, number][]).map(([x, w, h, t], i) => (
        <Terrace key={i} x={x} w={w} h={h} tone={t} seed={i + 3} />
      ))}
      {/* a church spire among the roofs */}
      <path d="M1736,600 L1736,560 L1742,548 L1748,560 L1748,600 Z" fill="#c8a8b8" />
      <path d="M1742,548 L1742,520" stroke="#e8d8e8" strokeWidth="1.4" />
      <path d="M1738,556 L1742,520 L1746,556 Z" fill="#8a7aa8" />
      <circle cx="1742" cy="570" r="2.4" fill="#ffe8a8" />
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
      {LM.lamps.map((x) => (
        <g key={x}>
          <rect x={x - 0.45} y={580} width=".9" height="11" fill="#2a2038" />
          <path d={`M${x - 1.7},${580} L${x + 1.7},${580} L${x + 1.1},${577.4} L${x - 1.1},${577.4} Z`} fill="#fff0c4" />
          <circle cx={x} cy={579} r="3.8" fill="#ffd27a" opacity=".2" />
        </g>
      ))}
      <Person x={1352} y={591} h={12} l={LOOKS.londoner} pose="walk" />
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
      {trees.map(([x, rr], i) => (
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

/* ================================ GARDENS BY THE BAY (right shore) ================================ */
const ST_SCALE = 0.74;
export function SkylineGardens() {
  const P = LM.skyway;
  const deck = `M${P[0][0]},${P[0][1]} Q${P[1][0]},${P[1][1]} ${P[2][0]},${P[2][1]} Q${P[3][0]},${P[3][1]} ${P[4][0]},${P[4][1]}`;
  const rail = `M${P[0][0]},${P[0][1] - 4} Q${P[1][0]},${P[1][1] - 4} ${P[2][0]},${P[2][1] - 4} Q${P[3][0]},${P[3][1] - 4} ${P[4][0]},${P[4][1] - 4}`;
  return (
    <g data-spot="supertrees" className="cw-spot">
      {/* the garden floor: flowering beds between the trees */}
      <path d="M1270,598 C1300,584 1360,578 1420,578 C1460,578 1490,584 1510,596 L1510,600 L1270,600 Z" fill="#1f6a58" />
      <path d="M1270,598 C1300,584 1360,578 1420,578 C1460,578 1490,584 1510,596" fill="none" stroke="#8af0c8" strokeWidth=".9" opacity=".5" />
      {LM.supertrees.map(([x, base, H, R], i) => (
        <g key={i} transform={`translate(${x} ${base}) scale(${ST_SCALE}) translate(${-x} ${-base})`}>
          <Supertree x={x} base={base} H={H / ST_SCALE} R={R / ST_SCALE} i={i} />
        </g>
      ))}
      {/* the OCBC Skyway, hung between the trunks */}
      {P.filter((_, k) => k % 2 === 0).map(([x, y], k) => (
        <path key={k} d={`M${x},${y - 30} L${x + (k === 0 ? 20 : -20)},${y + 6} M${x},${y - 30} L${x + (k === 2 ? -20 : 20)},${y + 8}`} stroke="#bcd8ff" strokeWidth=".45" opacity=".5" />
      ))}
      <path d={deck} fill="none" stroke="#221c4e" strokeWidth="3.4" />
      <path d={deck} fill="none" stroke="#ffd890" strokeWidth="1" transform="translate(0 -1.3)" />
      <path d={rail} fill="none" stroke="#e8f8ff" strokeWidth=".7" opacity=".9" />
      {Array.from({ length: 28 }, (_, k) => {
        const [x, y] = skywayAt(k / 27);
        return <line key={k} x1={x} y1={y - 1.3} x2={x} y2={y - 4} stroke="#e8f8ff" strokeWidth=".4" opacity=".7" />;
      })}
      {Array.from({ length: 26 }, (_, k) => {
        const rr = rnd(5100 + k * 61);
        const x = 1280 + rr() * 222;
        const y = 586 + rr() * 12 + (x > 1460 ? (x - 1460) * 0.15 : 0);
        return <circle key={k} cx={x} cy={y} r={1 + rr() * 1.6} fill={['#ff6fae', '#ffd25a', '#b48cff', '#ffffff', '#46d08a'][k % 5]} />;
      })}
    </g>
  );
}

/* ================================ COLOSSEUM ================================ */
function StonePine({ x, y, h }: { x: number; y: number; h: number }) {
  const r = rnd(Math.round(x * 3 + y));
  const cy = y - h * 0.78;
  const w = h * 0.62;
  const blobs = Array.from({ length: 11 }, (_, k) => {
    const f = k / 10 - 0.5;
    return [x + f * w * 1.6 + (r() - 0.5) * 5, cy + Math.pow(Math.abs(f), 1.5) * h * 0.14 + (r() - 0.5) * 4, w * (0.36 + r() * 0.14)] as const;
  });
  return (
    <g>
      <ellipse cx={x + 4} cy={y + 1} rx={w * 0.5} ry={h * 0.04} fill="#0e2a22" opacity=".35" />
      <path d={`M${x - 2.6},${y} C${x - 1.5},${y - h * 0.35} ${x + 3},${y - h * 0.55} ${x + 1},${cy + 8} L${x + 4},${cy + 8} C${x + 6},${y - h * 0.55} ${x + 1.5},${y - h * 0.35} ${x + 2.6},${y} Z`} fill="#5a3a32" />
      <path d={`M${x + 1.5},${y - h * 0.5} C${x - w * 0.2},${cy + 14} ${x - w * 0.45},${cy + 10} ${x - w * 0.6},${cy + 6} M${x + 2.5},${y - h * 0.56} C${x + w * 0.25},${cy + 12} ${x + w * 0.45},${cy + 8} ${x + w * 0.62},${cy + 5}`} fill="none" stroke="#5a3a32" strokeWidth="1.8" />
      <path d={`M${x - w * 0.98},${cy + 6} C${x - w},${cy - h * 0.16} ${x - w * 0.3},${cy - h * 0.24} ${x},${cy - h * 0.22} C${x + w * 0.4},${cy - h * 0.25} ${x + w},${cy - h * 0.16} ${x + w * 0.98},${cy + 5} C${x + w * 0.5},${cy + h * 0.06} ${x - w * 0.5},${cy + h * 0.07} ${x - w * 0.98},${cy + 6} Z`} fill="#163e32" />
      {blobs.map(([bx, by, br], k) => (
        <ellipse key={k} cx={bx} cy={by - h * 0.06} rx={br} ry={br * 0.38} fill="#24583f" />
      ))}
      {blobs.map(([bx, by, br], k) => (
        <ellipse key={`h${k}`} cx={bx - br * 0.15} cy={by - h * 0.06 - br * 0.14} rx={br * 0.7} ry={br * 0.2} fill="#4a9a6a" opacity=".7" />
      ))}
      <path d={`M${x - w * 0.9},${cy - h * 0.06} C${x - w * 0.4},${cy - h * 0.2} ${x + w * 0.4},${cy - h * 0.2} ${x + w * 0.9},${cy - h * 0.08}`} fill="none" stroke="#a8f0c0" strokeWidth="1" opacity=".5" />
    </g>
  );
}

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
  const BAYS = 24; // bays across the front half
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
        const w = bw * 0.6;
        const top = yTop + tierH * 0.2;
        const bottom = yBase - (lv === 0 ? 0 : tierH * 0.1);
        const rad = w / 2;
        const lit = litEvery[lv] > 0 && b % litEvery[lv] === (lv + 1) % litEvery[lv];
        const d = `M${(x - w / 2).toFixed(1)},${bottom.toFixed(1)} L${(x - w / 2).toFixed(1)},${(top + rad).toFixed(1)} A${rad.toFixed(2)},${(rad * 0.95).toFixed(2)} 0 0 1 ${(x + w / 2).toFixed(1)},${(top + rad).toFixed(1)} L${(x + w / 2).toFixed(1)},${bottom.toFixed(1)} Z`;
        arches.push(<path key={`${key}${b}-${lv}`} d={d} fill={lit ? 'url(#lm-arch-lit)' : 'url(#lm-arch-dark)'} />);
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
  wallArches(1, BREAK0, hOuter, TIERS, H, 'o', [2, 3, 4]);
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
      {/* the travertine piazza and the colosseum's shadow */}
      <ellipse cx={cx} cy={cy + H + 6} rx={A * 1.24} ry={B * 1.3} fill="url(#lm-plaza)" />
      {[1.08, 1.16].map((f) => (
        <ellipse key={f} cx={cx} cy={cy + H + 6} rx={A * f} ry={B * f * 1.05} fill="none" stroke="#a88a7a" strokeWidth=".6" opacity=".45" />
      ))}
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
      <path d={pilasters.join(' ')} stroke="#ffe2b0" strokeWidth=".8" opacity=".65" />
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
      <Person x={cx - A * 0.86} y={cy + H + B * 1.02} h={26} l={LOOKS.visitorA} pose="point" />
      <Person x={cx - A * 0.8} y={cy + H + B * 1.06} h={24} l={LOOKS.visitorB} facing={-1} />
      <Person x={cx + A * 0.38} y={cy + H + B * 1.18} h={27} l={LOOKS.sydney} pose="hold" facing={-1} />
      <Person x={cx + A * 0.48} y={cy + H + B * 1.14} h={25} l={LOOKS.visitorC} pose="wave" />
      <Person x={cx - A * 0.1} y={cy + H + B * 1.22} h={26} l={LOOKS.londonerCoat} pose="walk" />
    </g>
  );
}

/* the right bank: lawns, Roman pines and cypresses, a stone path from the main path to the piazza */
export function ColosseumBank() {
  return (
    <g>
      <path d="M1100,760 C1150,730 1220,712 1320,702 C1420,696 1560,692 1720,690 C1800,689 1860,688 1900,688 L1900,960 L1080,960 L992,888 C1040,862 1080,820 1100,760 Z" fill="url(#lm-bank-r)" />
      <path d="M1100,760 C1150,730 1220,712 1320,702 C1420,696 1560,692 1720,690 C1800,689 1860,688 1900,688" fill="none" stroke="#bff8d6" strokeWidth="2" opacity=".5" />
      <path d="M1100,760 C1080,820 1040,862 992,888" fill="none" stroke="#a8f0d0" strokeWidth="1.6" opacity=".4" />
      {['M1130,800 C1220,780 1300,776 1360,780', 'M1600,760 C1700,750 1800,752 1900,748', 'M1640,930 C1740,912 1820,914 1900,920', 'M1120,920 C1180,904 1230,906 1270,916'].map((d, i) => (
        <path key={i} d={d} fill="none" stroke="#8af0b8" strokeWidth="1.2" opacity=".22" />
      ))}
      {/* the stone path */}
      <path d="M996,892 C1060,876 1140,880 1220,894 C1260,900 1290,902 1310,900" fill="none" stroke="#5a4a5a" strokeWidth="13" strokeLinecap="round" opacity=".45" />
      <path d="M996,892 C1060,876 1140,880 1220,894 C1260,900 1290,902 1310,900" fill="none" stroke="#ead8b8" strokeWidth="10" strokeLinecap="round" />
      <path d="M996,892 C1060,876 1140,880 1220,894 C1260,900 1290,902 1310,900" fill="none" stroke="#b89a88" strokeWidth="10" strokeDasharray="1 7" opacity=".6" />
      <path d="M1540,904 C1640,912 1760,904 1900,896" fill="none" stroke="#5a4a5a" strokeWidth="12" strokeLinecap="round" opacity=".45" />
      <path d="M1540,904 C1640,912 1760,904 1900,896" fill="none" stroke="#ead8b8" strokeWidth="9" strokeLinecap="round" />
      {LM.coloLamps.map(([x, y]) => (
        <g key={x}>
          <rect x={x - 0.8} y={y - 18} width="1.6" height="18" fill="#2a2038" />
          <path d={`M${x - 2.6},${y - 18} L${x + 2.6},${y - 18} L${x + 1.6},${y - 22} L${x - 1.6},${y - 22} Z`} fill="#fff0c4" />
        </g>
      ))}
      <Cypress x={1240} y={760} h={64} />
      <Cypress x={1256} y={764} h={48} />
      <Cypress x={1640} y={742} h={70} />
      <Cypress x={1660} y={748} h={54} />
      <StonePine x={1700} y={820} h={120} />
      <StonePine x={1170} y={834} h={84} />
      {[
        [1612, 872, 16, '#ff7ab0'],
        [1830, 860, 18, '#ff9ad0'],
        [1150, 930, 18, '#ffd25a'],
        [1760, 940, 20, '#ff7ab0'],
        [1880, 790, 14, '#ffffff'],
      ].map(([x, y, sz, c], i) => {
        const rr = rnd(820 + i * 37);
        return (
          <g key={i}>
            <path d={`M${(x as number) - (sz as number)},${y} C${(x as number) - (sz as number)},${(y as number) - (sz as number)} ${(x as number) + (sz as number)},${(y as number) - (sz as number) * 1.1} ${(x as number) + (sz as number)},${y} Z`} fill="#1f5a44" />
            {Array.from({ length: Math.round((sz as number) * 1.2) }, (_, k) => {
              const a = rr() * Math.PI;
              const d = Math.sqrt(rr()) * (sz as number) * 0.85;
              return <circle key={k} cx={(x as number) + Math.cos(a) * d} cy={(y as number) - Math.sin(a) * d * 0.8 - 1} r={1.2 + rr() * 1.3} fill={k % 5 === 4 ? '#ffffff' : (c as string)} />;
            })}
          </g>
        );
      })}
      {Array.from({ length: 40 }, (_, k) => {
        const rr = rnd(9300 + k * 211);
        rr();
        const x = 1110 + rr() * 790;
        const y = 760 + rr() * 190;
        const inColo = Math.pow((x - 1420) / 190, 2) + Math.pow((y - 830) / 100, 2) < 1;
        if (inColo || x < 1100 + Math.max(0, 900 - y) * 0.0) return null;
        return <circle key={k} cx={x} cy={y} r={0.9 + rr() * 1.2} fill={['#ff9ad0', '#ffffff', '#ffd25a', '#c8a8ff'][k % 4]} opacity={0.6 + rr() * 0.4} />;
      })}
    </g>
  );
}

/* ================================ SUPERTREE ================================ */
function Supertree({ x, base, H, R, i }: { x: number; base: number; H: number; R: number; i: number }) {
  const top = base - H;
  const collar = top + R * 1.05; // where the trunk opens into the canopy
  const r = rnd(900 + i * 131);
  const tw = (y: number) => 5.5 + ((y - collar) / (base - collar)) * 6.5; // trunk half-width
  const ribs = 17;
  const rimY = (f: number) => top + Math.sin(Math.acos(Math.max(-1, Math.min(1, f * 2)))) * R * 0.16;
  return (
    <g>
      <ellipse cx={x} cy={base + 1} rx="19" ry="5" fill="#221c46" />
      <path d={`M${x - 18},${base} L${x - 13},${base - 7} L${x + 13},${base - 7} L${x + 18},${base} Z`} fill="#4a4278" />
      <path d={`M${x - 18},${base} L${x - 13},${base - 7} L${x + 13},${base - 7}`} fill="none" stroke="#b6a8e8" strokeWidth=".8" opacity=".7" />
      {/* the trunk: a concrete core wrapped in a steel lattice */}
      <path d={`M${x - tw(base)},${base - 7} C${x - tw(base) + 1},${base - H * 0.4} ${x - 5.5},${collar + 30} ${x - 5.5},${collar} L${x + 5.5},${collar} C${x + 5.5},${collar + 30} ${x + tw(base) - 1},${base - H * 0.4} ${x + tw(base)},${base - 7} Z`} fill="url(#lm-st-trunk)" />
      {Array.from({ length: Math.floor((base - collar) / 10) }, (_, k) => {
        const y1 = base - 9 - k * 10;
        const w1 = tw(y1);
        return <path key={k} d={`M${x - w1},${y1} L${x + w1 * 0.94},${y1 - 10} M${x + w1},${y1} L${x - w1 * 0.94},${y1 - 10}`} stroke="#8af0ff" strokeWidth=".55" opacity=".42" />;
      })}
      <path d={`M${x - tw(base) + 1},${base - 9} C${x - tw(base) + 2},${base - H * 0.4} ${x - 4.8},${collar + 30} ${x - 4.8},${collar}`} fill="none" stroke="#c8f6ff" strokeWidth=".9" opacity=".7" />
      {/* climbing gardens: ferns, orchids and bromeliads */}
      {Array.from({ length: 34 }, (_, k) => {
        const yy = base - 12 - r() * (base - collar - 18);
        const ww = tw(yy);
        const side = r() < 0.5 ? -1 : 1;
        const c = ['#2fb87a', '#46d08a', '#1f8a62', '#2fb87a', '#ff6fae', '#ffd25a', '#b48cff', '#46d08a', '#1f8a62'][k % 9];
        const lx = x + side * ww * (0.3 + r() * 0.75);
        return <ellipse key={k} cx={lx} cy={yy} rx={2 + r() * 2.2} ry={1.2 + r()} fill={c} opacity=".92" transform={`rotate(${side * (25 + r() * 45)} ${lx} ${yy})`} />;
      })}
      {/* the canopy: a flared trumpet of steel branches */}
      <path d={`M${x - 5.5},${collar} C${x - 9},${collar - R * 0.45} ${x - R * 0.62},${top + R * 0.2} ${x - R},${top} Q${x},${top + R * 0.32} ${x + R},${top} C${x + R * 0.62},${top + R * 0.2} ${x + 9},${collar - R * 0.45} ${x + 5.5},${collar} Z`} fill="url(#lm-st-under)" opacity=".92" />
      {Array.from({ length: ribs }, (_, k) => {
        const f = k / (ribs - 1) - 0.5;
        const ex = x + f * 2 * R;
        const ey = rimY(f);
        const mx = x + f * 2 * R * 0.25;
        return <path key={k} d={`M${x + f * 10},${collar} C${mx},${collar - R * 0.5} ${x + f * 2 * R * 0.75},${top + R * 0.22} ${ex},${ey}`} fill="none" stroke={Math.abs(f) > 0.42 ? '#c8f8ff' : '#8ae8ff'} strokeWidth={Math.abs(f) > 0.42 ? 1 : 0.6} opacity=".75" />;
      })}
      {/* branching rings and the climbing plants spilling over them */}
      {[0.32, 0.6, 0.82].map((f, k) => {
        const yy = collar - (collar - top) * f;
        const half = 6 + (R - 6) * Math.pow(f, 1.6);
        return <path key={k} d={`M${x - half},${yy} Q${x},${yy + half * 0.22} ${x + half},${yy}`} fill="none" stroke={k === 1 ? '#ff9ad6' : '#c6a6ff'} strokeWidth=".8" opacity=".6" />;
      })}
      {Array.from({ length: 14 }, (_, k) => {
        const f = r() - 0.5;
        const yy = top + R * (0.08 + r() * 0.35);
        return <ellipse key={k} cx={x + f * 2 * R * (0.55 + (yy - top) / R * -0.4)} cy={yy} rx={1.8 + r() * 1.6} ry={1 + r() * 0.8} fill={['#46d08a', '#ff6fae', '#2fb87a', '#ffd25a'][k % 4]} opacity=".85" />;
      })}
      <path d={`M${x + 5.5},${collar} C${x + 9},${collar - R * 0.45} ${x + R * 0.62},${top + R * 0.2} ${x + R},${top} L${x + R * 0.5},${top + R * 0.2} Z`} fill="#0e0c3a" opacity=".28" />
      {/* the open top: a glowing rim around a radial frame */}
      <ellipse cx={x} cy={top} rx={R} ry={R * 0.16} fill="url(#lm-st-top)" opacity=".9" />
      {Array.from({ length: 24 }, (_, k) => {
        const a = (k / 24) * Math.PI * 2;
        return <line key={k} x1={x + Math.cos(a) * R * 0.25} y1={top + Math.sin(a) * R * 0.04} x2={x + Math.cos(a) * R * 0.97} y2={top + Math.sin(a) * R * 0.155} stroke="#3a1ea0" strokeWidth=".7" opacity=".55" />;
      })}
      <ellipse cx={x} cy={top} rx={R * 0.62} ry={R * 0.1} fill="none" stroke="#e8fffb" strokeWidth=".6" opacity=".6" />
      <ellipse cx={x} cy={top} rx={R * 0.25} ry={R * 0.04} fill="#e8fffb" opacity=".7" />
      <ellipse cx={x} cy={top} rx={R} ry={R * 0.16} fill="none" stroke="#e0fdff" strokeWidth="1.8" />
      <path d={`M${x - R},${top} Q${x},${top + R * 0.32} ${x + R},${top}`} fill="none" stroke="#9af0ff" strokeWidth="1.2" opacity=".8" />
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
  }).filter((f) => !(f.x > 120 && f.x < 480 && f.y < 830) && Math.abs(f.y - (866 + (f.x > 200 ? 8 : -6))) > 14 && f.x < Math.min(470 + (f.y - 760) * 0.6, 748 - (f.y - 772) * 1.213 - 10));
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
      {/* the garden path: from the far side of the tree, past the picnic, to the main path and up to the bridge steps */}
      <path d="M-300,880 C-140,862 40,852 200,864 C330,874 430,886 490,900 C524,908 546,926 560,960" fill="none" stroke="#5a4a6a" strokeWidth="15" strokeLinecap="round" opacity=".45" />
      <path d="M-300,880 C-140,862 40,852 200,864 C330,874 430,886 490,900 C524,908 546,926 560,960" fill="none" stroke="#efdcb6" strokeWidth="12" strokeLinecap="round" />
      {/* azalea bushes */}
      {[
        [-250, 742, 26, '#ff5fa2'],
        [470, 770, 20, '#ff8ac0'],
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
