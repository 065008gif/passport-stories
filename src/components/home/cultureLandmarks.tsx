/**
 * Landmarks and gardens for the Culture Map hero, drawn as static SVG
 * (anything that moves is painted on the light canvas by CultureHero):
 *   London Eye (skyline), Eiffel Tower with Paris rooftops (skyline),
 *   Sydney Opera House on its peninsula (water), Swiss village terrace (water),
 *   Gardens by the Bay with Supertrees and the Skyway (right bank),
 *   the hanami picnic under the cherry tree (left bank).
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
  eye: { x: 462, y: 516, r: 68, caps: 32 },
  eiffel: { x: 568, base: 606, top: 370, w: 47 },
  opera: { x: 1104, base: 636 },
  supertrees: [
    [1212, 728, 236, 48],
    [1284, 716, 304, 62],
    [1354, 722, 254, 54],
    [1418, 732, 192, 42],
  ] as [number, number, number, number][],
  skyway: [
    [1212, 612],
    [1247, 622],
    [1282, 606],
    [1317, 620],
    [1352, 608],
  ] as [number, number][],
  chalets: [
    [1494, 574, 40],
    [1552, 570, 52],
    [1612, 566, 40],
  ] as [number, number, number][],
  flag: { x: 1522, base: 576, top: 534 },
  chimneys: [
    [1502, 544],
    [1566, 530],
    [1618, 538],
  ] as [number, number][],
  // the promenade along the far shore: lamps (world x) and the stretch people stroll along in front of the landmarks
  lamps: [-240, -120, 0, 120, 236, 352, 506, 636, 760, 884, 1008, 1068],
  stroll: [352, 592] as [number, number],
  villagePath: [1480, 1636] as [number, number],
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
    [504, 20, 16],
    [636, 24, 20],
    [662, 22, 15],
    [686, 18, 12],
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
        const tx = 508 + k * 11.5 + (k % 2) * 3;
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
  const tiles = [0.28, 0.48, 0.68].map((t) => `M${fx + bw * t * 0.9},${by - h * 0.12 * (1 - t)} Q${fx + bw * t * 0.4},${by - h * (0.55 + t * 0.15)} ${ax + bw * t * 0.12},${ay + h * t * 0.12}`).join(' ');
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
      <g transform="translate(200.4 71.6) scale(.85)">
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
      <Person x={1150} y={624} h={12} l={LOOKS.visitorA} pose="walk" facing={-1} />
      <Person x={1160} y={625} h={11} l={LOOKS.visitorC} pose="walk" facing={-1} phase={1} />
      <Person x={1216} y={618} h={11.5} l={LOOKS.londoner} pose="point" />
    </g>
  );
}

/* ================================ SWISS VILLAGE ================================ */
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

export function AlpineHillside() {
  const { flag } = LM;
  return (
    <g data-spot="village" className="cw-spot">
      {/* the hillside rising from the end of the promenade to the foot of the mountain */}
      <path d="M1040,608 C1150,600 1260,588 1360,578 C1460,568 1540,560 1620,556 C1720,550 1820,546 1900,544 L1900,614 L1040,614 Z" fill="url(#lm-terrace)" />
      <path d="M1040,608 C1150,600 1260,588 1360,578 C1460,568 1540,560 1620,556 C1720,550 1820,546 1900,544" fill="none" stroke="#c8ffd8" strokeWidth="1.5" opacity=".55" />
      {['M1200,604 C1300,596 1400,590 1500,586 C1600,582 1700,578 1900,574', 'M1420,596 C1560,590 1700,588 1900,586'].map((d, i) => (
        <path key={i} d={d} fill="none" stroke="#9ef0c0" strokeWidth="1" opacity=".22" />
      ))}
      {/* the path from the promenade up through the meadow to the village */}
      <path d="M1072,602 C1140,600 1200,598 1250,592 C1310,586 1340,594 1380,586 C1420,578 1440,584 1470,578 C1500,572 1530,574 1560,570 C1590,566 1620,568 1650,562" fill="none" stroke="#ecdcb4" strokeWidth="2.4" strokeLinecap="round" opacity=".9" />
      {[1262, 1350, 1440].map((x, k) => (
        <g key={x}>
          <rect x={x - 0.5} y={588 - k * 5 - 8} width="1" height="8" fill="#5a4a6a" />
          <circle cx={x} cy={588 - k * 5 - 8.5} r="1.2" fill="#fff0c4" />
        </g>
      ))}
      <Pine x={1300} y={594} h={20} />
      <Pine x={1318} y={593} h={15} />
      <Pine x={1440} y={582} h={26} />
      <Pine x={1460} y={580} h={19} />
      <Pine x={1652} y={566} h={24} />
      <Pine x={1672} y={564} h={32} />
      <Pine x={1710} y={560} h={26} />
      <Pine x={1770} y={556} h={34} />
      <Pine x={1810} y={556} h={24} />
      <Pine x={1860} y={554} h={36} />
      {[
        [1530, 580, '#ff6a8a'],
        [1586, 574, '#ffd25a'],
        [1636, 570, '#ffffff'],
        [1508, 584, '#b48cff'],
        [1400, 590, '#ff9ad0'],
      ].map(([sx, sy, c], i) => (
        <g key={i}>
          <ellipse cx={sx as number} cy={sy as number} rx="6" ry="3.6" fill="#2a6a4a" />
          {[-3, 0, 3, -1.5, 1.5].map((d, k) => (
            <circle key={k} cx={(sx as number) + d} cy={(sy as number) - 2 - (k > 2 ? 1.6 : 0)} r=".9" fill={c as string} />
          ))}
        </g>
      ))}
      {LM.chalets.map(([x, y, w], i) => (
        <Chalet key={i} x={x} y={y} w={w} />
      ))}
      {LM.chimneys.map(([x, y], i) => (
        <g key={i}>
          <rect x={x - 2.4} y={y} width="4.8" height="9" fill="#7a7490" />
          <rect x={x - 3} y={y - 1} width="6" height="1.8" fill="#4a4460" />
        </g>
      ))}
      {/* the flagpole (the flag itself flutters on the canvas) */}
      <rect x={flag.x - 0.8} y={flag.top} width="1.6" height={flag.base - flag.top} fill="#f1e8da" />
      <circle cx={flag.x} cy={flag.top - 1} r="1.4" fill="#ffd27a" />
      {/* villagers talking outside the chalets */}
      <Person x={1512} y={578} h={20} l={LOOKS.dirndl} pose="wave" facing={-1} />
      <Person x={1584} y={572} h={19} l={LOOKS.dirndl} pose="hold" facing={1} />
      <Person x={1594} y={572} h={20} l={LOOKS.swissMan} pose="point" facing={-1} />
      <Person x={1534} y={578} h={13} l={LOOKS.swissChild} pose="wave" />
    </g>
  );
}

/* ================================ THE PROMENADE ================================ */
/* parkland and trees behind the far-shore promenade (drawn behind the landmarks) */
export function PromenadeBack() {
  const trees: [number, number][] = [
    [-270, 12], [-226, 9], [-180, 13], [-110, 10], [-60, 12], [-10, 9], [50, 13], [110, 10], [170, 12], [232, 9], [290, 12], [336, 8],
    [618, 9], [650, 12], [706, 10], [742, 13], [800, 9], [846, 12], [910, 10], [960, 13], [1020, 10],
  ];
  return (
    <g>
      <path d="M-300,598 C-120,584 80,580 280,588 C420,594 520,588 640,584 C760,578 880,582 1000,590 C1040,594 1070,598 1090,604 L1090,606 L-300,606 Z" fill="url(#lm-park)" />
      <path d="M-300,598 C-120,584 80,580 280,588 C420,594 520,588 640,584 C760,578 880,582 1000,590" fill="none" stroke="#a8f0d0" strokeWidth="1" opacity=".35" />
      {trees.map(([x, r], i) => (
        <g key={i}>
          <rect x={x - 0.9} y={598 - r * 0.6} width="1.8" height={r * 0.6} fill="#2a1e30" />
          <path d={`M${x - r},${598 - r * 0.55} C${x - r * 1.05},${598 - r * 1.6} ${x - r * 0.2},${598 - r * 2.1} ${x + r * 0.2},${598 - r * 1.9} C${x + r},${598 - r * 1.85} ${x + r * 1.1},${598 - r} ${x + r},${598 - r * 0.55} Z`} fill={i % 3 ? '#1d5a4c' : '#24685a'} />
          <path d={`M${x - r * 0.8},${598 - r * 1.1} C${x - r * 0.7},${598 - r * 1.7} ${x - r * 0.1},${598 - r * 1.95} ${x + r * 0.25},${598 - r * 1.8}`} fill="none" stroke="#7ad8b0" strokeWidth="1.1" opacity=".5" />
          {i % 4 === 1 && <circle cx={x + r * 0.3} cy={598 - r * 1.2} r={r * 0.22} fill="#ffb8d8" opacity=".55" />}
        </g>
      ))}
    </g>
  );
}

/* the walkway, balustrade, quay wall, lamps, cafés and strollers (drawn in front of the landmarks) */
export function PromenadeFront() {
  const cafe = (x: number, c: string) => (
    <g>
      <rect x={x - 9} y={590} width="18" height="8" fill="#f0d6bc" />
      <rect x={x - 6} y={592} width="5" height="4" fill="#ffd27a" />
      <rect x={x + 1} y={592} width="5" height="6" fill="#6a3a2a" />
      <path d={`M${x - 11},${590} L${x - 9},${585} L${x + 9},${585} L${x + 11},${590} Z`} fill={c} />
      {[-7, -3, 1, 5].map((d) => (
        <path key={d} d={`M${x + d},${585} L${x + d + 1.6},${585} L${x + d + 2.2},${590} L${x + d + 0.2},${590} Z`} fill="#fff6ec" />
      ))}
      {[-18, 15].map((d) => (
        <g key={d}>
          <rect x={x + d - 0.3} y={591} width=".6" height="7" fill="#4a3a4a" />
          <path d={`M${x + d - 4},${592} Q${x + d},${588} ${x + d + 4},${592} Z`} fill={c} opacity=".9" />
          <rect x={x + d - 2} y={596} width="4" height=".8" fill="#e8dcc8" />
        </g>
      ))}
    </g>
  );
  return (
    <g>
      {/* paving, balustrade and the quay wall */}
      <path d="M-300,597 L1090,597 L1094,602 L-300,602 Z" fill="#bfaee6" opacity=".55" />
      <path d="M-300,602 L1094,602 L1094,611 L-300,611 Z" fill="#46387c" />
      <path d="M-300,602.5 L1094,602.5" stroke="#efe4ff" strokeWidth="1" opacity=".75" />
      {Array.from({ length: 70 }, (_, k) => (
        <path key={k} d={`M${-296 + k * 20},603 l0,7`} stroke="#3a2e6a" strokeWidth=".6" />
      ))}
      {cafe(300, '#d8456a')}
      {cafe(700, '#2f8a8a')}
      {LM.lamps.map((x) => (
        <g key={x}>
          <rect x={x - 0.45} y={588} width=".9" height="10" fill="#3a2e4a" />
          <path d={`M${x - 1.6},${588} L${x + 1.6},${588} L${x + 1},${585.6} L${x - 1},${585.6} Z`} fill="#fff0c4" />
          <circle cx={x} cy={587} r="3.6" fill="#ffd27a" opacity=".22" />
        </g>
      ))}
      {/* people along the water */}
      <Person x={-200} y={598} h={12} l={LOOKS.londonerCoat} pose="walk" />
      <Person x={-60} y={598} h={12.5} l={LOOKS.kimonoTeal} />
      <Person x={-52} y={598} h={12} l={LOOKS.yukata} pose="point" facing={-1} />
      <Person x={292} y={598} h={11} l={LOOKS.visitorB} pose="hold" />
      <Person x={318} y={598} h={12} l={LOOKS.londoner} facing={-1} />
      <Person x={498} y={598} h={12.5} l={LOOKS.visitorC} pose="point" facing={-1} />
      <Person x={690} y={598} h={12} l={LOOKS.sydney} pose="hold" />
      <Person x={714} y={598} h={11.5} l={LOOKS.visitorA} facing={-1} />
      <Person x={920} y={598} h={12} l={LOOKS.kimonoViolet} pose="walk" />
      <Person x={1040} y={598} h={12} l={LOOKS.swissMan} pose="walk" />
    </g>
  );
}

/* landings at both ends of the lantern bridge: steps down to the cherry garden, and the Opera House forecourt */
export function BridgeLandings() {
  return (
    <g>
      <path d="M590,636 L624,636 L616,692 L562,694 Z" fill="#a892bc" />
      <path d="M616,692 L562,694 L562,698 L616,696 Z" fill="#46387c" />
      {Array.from({ length: 8 }, (_, k) => (
        <path key={k} d={`M${588 - k * 3.4},${642 + k * 6.6} L${623 - k * 1},${642 + k * 6.6}`} stroke="#6a5a8a" strokeWidth=".8" opacity=".55" />
      ))}
      {/* the Opera House forecourt, joining the promenade, the bridge and the garden shore */}
      <path d="M988,612 L1010,603 L1232,602 C1250,618 1256,640 1244,662 C1160,668 1060,668 994,664 Z" fill="#8e7cbc" />
      <path d="M994,664 C1060,668 1160,668 1244,662 L1242,672 C1160,678 1060,678 994,674 Z" fill="#46387c" />
      <path d="M994,664 C1060,668 1160,668 1244,662" fill="none" stroke="#efe4ff" strokeWidth="1" opacity=".7" />
      <path d="M1010,606 L1230,605 C1240,616 1244,628 1240,640 L1002,644 Z" fill="#c4b2ea" opacity=".35" />
      {[1018, 1240].map((x) => (
        <g key={x}>
          <rect x={x - 0.6} y={598} width="1.2" height="12" fill="#3a2e4a" />
          <circle cx={x} cy={597.5} r="1.8" fill="#fff0c4" />
        </g>
      ))}
    </g>
  );
}

/* ================================ GARDENS BY THE BAY ================================ */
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

const BUSHES: [number, number, number, string][] = [
  [1180, 726, 16, '#ff7ab0'],
  [1246, 720, 13, '#ffd25a'],
  [1322, 716, 14, '#b48cff'],
  [1392, 722, 13, '#ffffff'],
  [1452, 714, 15, '#ff7ab0'],
  [1520, 712, 13, '#b48cff'],
  [1590, 710, 15, '#ffd25a'],
  [1676, 708, 16, '#ff7ab0'],
  [1760, 706, 14, '#ffffff'],
  [1840, 706, 16, '#b48cff'],
  [1210, 812, 18, '#ffd25a'],
  [1296, 846, 20, '#ff7ab0'],
  [1510, 860, 22, '#b48cff'],
  [1640, 870, 18, '#ffffff'],
  [1780, 860, 22, '#ff7ab0'],
  [1412, 900, 22, '#ffd25a'],
  [1870, 820, 18, '#ffd25a'],
  [1180, 900, 24, '#b48cff'],
  [1340, 930, 26, '#ffffff'],
  [1720, 930, 26, '#ffd25a'],
  [1560, 760, 16, '#ff7ab0'],
  [1250, 760, 14, '#b48cff'],
];

export function GardensByTheBay() {
  const P = LM.skyway;
  const deck = `M${P[0][0]},${P[0][1]} Q${P[1][0]},${P[1][1]} ${P[2][0]},${P[2][1]} Q${P[3][0]},${P[3][1]} ${P[4][0]},${P[4][1]}`;
  const rail = `M${P[0][0]},${P[0][1] - 5} Q${P[1][0]},${P[1][1] - 5} ${P[2][0]},${P[2][1] - 5} Q${P[3][0]},${P[3][1] - 5} ${P[4][0]},${P[4][1] - 5}`;
  return (
    <g>
      {/* the garden: a raised terrace behind a curved lawn */}
      <path d="M1150,716 C1220,694 1300,680 1400,674 C1520,668 1700,664 1900,660 L1900,960 L1080,960 L992,888 C1050,858 1100,826 1124,786 C1136,756 1140,736 1150,716 Z" fill="url(#lm-garden)" />
      <path d="M1150,716 C1220,694 1300,680 1400,674 C1520,668 1700,664 1900,660" fill="none" stroke="#bff8e6" strokeWidth="2" opacity=".55" />
      <path d="M1150,716 C1140,736 1136,756 1124,786 C1100,826 1050,858 992,888" fill="none" stroke="#a8f0e0" strokeWidth="1.6" opacity=".45" />
      <path d="M1160,742 C1300,728 1460,724 1620,722 C1740,721 1840,722 1900,722" fill="none" stroke="#3c3668" strokeWidth="7" />
      <path d="M1160,739 C1300,725 1460,721 1620,719 C1740,718 1840,719 1900,719" fill="none" stroke="#b8b0e0" strokeWidth="1.3" opacity=".8" />
      {Array.from({ length: 4 }, (_, k) => (
        <rect key={k} x={1478 - k * 2} y={738 + k * 5} width={22 + k * 4} height="2.6" rx=".8" fill="#e2d6f0" opacity=".8" />
      ))}
      {/* lawns and curving paths */}
      {[
        'M1150,790 C1240,770 1330,768 1400,778',
        'M1160,880 C1260,850 1360,860 1460,890',
        'M1600,780 C1700,770 1800,774 1900,770',
      ].map((d, i) => (
        <path key={i} d={d} fill="none" stroke="#5fd0a8" strokeWidth="1.2" opacity=".3" />
      ))}
      <path d="M1140,812 C1240,782 1360,776 1450,802 C1540,828 1620,836 1720,816 C1800,800 1860,804 1900,808" fill="none" stroke="#6a5a7a" strokeWidth="13" strokeLinecap="round" opacity=".5" />
      <path d="M1140,812 C1240,782 1360,776 1450,802 C1540,828 1620,836 1720,816 C1800,800 1860,804 1900,808" fill="none" stroke="#efdcb6" strokeWidth="10" strokeLinecap="round" />
      <path d="M1146,808 C1100,832 1050,862 1000,894" fill="none" stroke="#6a5a7a" strokeWidth="11" strokeLinecap="round" opacity=".5" />
      <path d="M1146,808 C1100,832 1050,862 1000,894" fill="none" stroke="#efdcb6" strokeWidth="8.5" strokeLinecap="round" />
      <path d="M1486,812 C1500,780 1490,760 1484,744" fill="none" stroke="#efdcb6" strokeWidth="7" strokeLinecap="round" />
      <path d="M1600,830 C1640,870 1660,910 1650,960" fill="none" stroke="#efdcb6" strokeWidth="9" strokeLinecap="round" />
      {[1200, 1290, 1380, 1560, 1660, 1780, 1870].map((x, k) => {
        const y = [796, 782, 786, 826, 828, 806, 806][k];
        return (
          <g key={x}>
            <rect x={x - 0.8} y={y - 14} width="1.6" height="14" fill="#3a3456" />
            <circle cx={x} cy={y - 15} r="2" fill="#fff2c8" />
          </g>
        );
      })}
      {/* the Supertrees, back to front */}
      {LM.supertrees.map(([x, base, H, R], i) => (
        <Supertree key={i} x={x} base={base} H={H} R={R} i={i} />
      ))}
      {/* the OCBC Skyway */}
      {P.filter((_, k) => k % 2 === 1).map(([x, y], k) => (
        <path key={k} d={`M${x},${y + 2} L${x - 24},${y - 26} M${x},${y + 2} L${x + 24},${y - 26}`} stroke="#bcd8ff" strokeWidth=".5" opacity=".45" />
      ))}
      <path d={deck} fill="none" stroke="#221c4e" strokeWidth="4.4" />
      <path d={deck} fill="none" stroke="#ffd890" strokeWidth="1.2" transform="translate(0 -1.6)" />
      <path d={rail} fill="none" stroke="#e8f8ff" strokeWidth=".8" opacity=".9" />
      {Array.from({ length: 30 }, (_, k) => {
        const [x, y] = skywayAt(k / 29);
        return <line key={k} x1={x} y1={y - 1.6} x2={x} y2={y - 5} stroke="#e8f8ff" strokeWidth=".45" opacity=".7" />;
      })}
      {[0.2, 0.46, 0.78].map((t, k) => {
        const [x, y] = skywayAt(t);
        return <Person key={t} x={x} y={y - 1.8} h={11 - (k % 2)} l={[LOOKS.visitorA, LOOKS.visitorB, LOOKS.sydney, LOOKS.visitorC, LOOKS.londonerCoat][k]} pose={k === 2 ? 'point' : 'walk'} facing={k % 2 ? -1 : 1} phase={k % 2} />;
      })}
      {/* flowering beds */}
      {BUSHES.map(([x, y, s, c], i) => {
        const r = rnd(4000 + i * 977);
        return (
          <g key={i}>
            <path d={`M${x - s},${y} C${x - s},${y - s * 0.9} ${x - s * 0.3},${y - s * 1.05} ${x},${y - s * 0.9} C${x + s * 0.4},${y - s * 1.1} ${x + s},${y - s * 0.8} ${x + s},${y} Z`} fill="#1f6a50" />
            <path d={`M${x - s},${y} C${x - s},${y - s * 0.9} ${x - s * 0.3},${y - s * 1.05} ${x},${y - s * 0.9}`} fill="none" stroke="#6ae0a8" strokeWidth=".9" opacity=".5" />
            {Array.from({ length: Math.round(s * 1.1) }, (_, k) => {
              const a = r() * Math.PI;
              const rr = Math.sqrt(r()) * s * 0.85;
              return <circle key={k} cx={x + Math.cos(a) * rr} cy={y - Math.sin(a) * rr * 0.9 - 1} r={0.9 + r() * 1.3} fill={k % 4 === 3 ? '#ffffff' : c} opacity={0.75 + r() * 0.25} />;
            })}
          </g>
        );
      })}
      {/* little lights and flowers in the lawn */}
      {Array.from({ length: 70 }, (_, k) => {
        const r = rnd(7000 + k * 389);
        r();
        const x = 1150 + r() * 760;
        const y = 750 + r() * 200;
        if (x < 1150 + (y - 716) * 0.02) return null;
        const c = ['#ff9ad0', '#ffffff', '#ffd25a', '#c8a8ff', '#7af0d8'][k % 5];
        return <circle key={k} cx={x} cy={y} r={0.9 + r() * 1.4} fill={c} opacity={0.6 + r() * 0.4} />;
      })}
      {/* visitors */}
      <Person x={1352} y={786} h={38} l={LOOKS.visitorA} pose="point" />
      <Person x={1372} y={788} h={34} l={LOOKS.visitorB} facing={-1} />
      <Person x={1560} y={834} h={40} l={LOOKS.visitorC} pose="walk" facing={-1} />
      <Person x={1578} y={836} h={26} l={LOOKS.swissChild} pose="wave" facing={-1} />
      <Person x={1740} y={818} h={38} l={LOOKS.sydney} pose="walk" />
      <Person x={1250} y={790} h={34} l={LOOKS.londonerCoat} pose="hold" facing={-1} />
    </g>
  );
}

/* ================================ HANAMI ================================ */
export function HanamiGarden() {
  const r = rnd(77);
  const flowers = Array.from({ length: 46 }, (_, i) => {
    const x = -280 + r() * 900;
    const y = 784 + r() * 150 + Math.max(0, (x - 460) * 0.12);
    return { x, y, s: 1.2 + r() * 1.4, c: ['#ffd0e4', '#ffffff', '#ff8ac0', '#ffe27a', '#c8a8ff'][i % 5] };
  }).filter((f) => !(f.x > 120 && f.x < 480 && f.y < 830) && Math.abs(f.y - (866 + (f.x > 200 ? 8 : -6))) > 14 && !(f.x > 570 && f.x < 620));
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
      <path d="M-300,880 C-140,862 40,852 200,864 C330,874 470,884 560,874 C600,870 630,870 650,874" fill="none" stroke="#5a4a6a" strokeWidth="15" strokeLinecap="round" opacity=".45" />
      <path d="M-300,880 C-140,862 40,852 200,864 C330,874 470,884 560,874 C600,870 630,870 650,874" fill="none" stroke="#efdcb6" strokeWidth="12" strokeLinecap="round" />
      <path d="M586,692 C596,740 588,800 604,870" fill="none" stroke="#5a4a6a" strokeWidth="10" strokeLinecap="round" opacity=".45" />
      <path d="M586,692 C596,740 588,800 604,870" fill="none" stroke="#efdcb6" strokeWidth="7.5" strokeLinecap="round" />
      {/* azalea bushes */}
      {[
        [-250, 742, 26, '#ff5fa2'],
        [470, 770, 20, '#ff8ac0'],
        [-120, 740, 16, '#ff9ad0'],
        [610, 806, 16, '#ff6fae'],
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
      <Person x={520} y={808} h={70} l={LOOKS.kimonoOrange} pose="point" facing={-1} />
      <Person x={548} y={814} h={44} l={LOOKS.kimonoBlue} pose="wave" />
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
