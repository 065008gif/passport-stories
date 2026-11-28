/**
 * People for the Culture Map hero: more natural proportions than the simple
 * robe figures (shoulders, separate arms and legs, hands, hairstyles, clothing
 * details, a soft shadow side and a moonlit rim). Used for the hanami party,
 * the London Eye waterfront, the Swiss village and the Gardens by the Bay.
 * The couple on the lantern bridge keep their original figures.
 */
import React from 'react';

export interface Look {
  top: string; // jacket, kimono or dress
  bottom?: string; // trousers; when absent the garment is a long robe or skirt
  skin: string;
  hair: string;
  hairStyle?: 'short' | 'long' | 'bun' | 'braids' | 'hat' | 'none';
  hat?: string;
  sash?: string; // obi or belt
  apron?: string;
  collar?: string;
  shoes?: string;
}

type Pose = 'stand' | 'walk' | 'wave' | 'point' | 'hold';

function Hair({ x, cy, r, l, back }: { x: number; cy: number; r: number; l: Look; back: boolean }) {
  const s = l.hairStyle ?? 'short';
  if (back) {
    if (s === 'long') return <path d={`M${x - r * 1.05},${cy} Q${x - r * 1.25},${cy + r * 2.6} ${x - r * 0.6},${cy + r * 2.9} L${x + r * 0.6},${cy + r * 2.9} Q${x + r * 1.25},${cy + r * 2.6} ${x + r * 1.05},${cy} Z`} fill={l.hair} />;
    if (s === 'braids')
      return (
        <g stroke={l.hair} strokeWidth={r * 0.55} strokeLinecap="round" fill="none">
          <path d={`M${x - r * 0.85},${cy + r * 0.4} Q${x - r * 1.25},${cy + r * 1.8} ${x - r * 0.7},${cy + r * 3}`} />
          <path d={`M${x + r * 0.85},${cy + r * 0.4} Q${x + r * 1.25},${cy + r * 1.8} ${x + r * 0.7},${cy + r * 3}`} />
        </g>
      );
    return null;
  }
  const cap = <path d={`M${x - r * 1.04},${cy + r * 0.15} Q${x - r * 1.05},${cy - r * 1.15} ${x},${cy - r * 1.08} Q${x + r * 1.1},${cy - r * 1.1} ${x + r * 1.04},${cy + r * 0.1} Q${x + r * 0.3},${cy - r * 0.45} ${x - r * 1.04},${cy + r * 0.15} Z`} fill={l.hair} />;
  if (s === 'none') return null;
  if (s === 'bun')
    return (
      <g>
        {cap}
        <circle cx={x + r * 0.15} cy={cy - r * 1.15} r={r * 0.52} fill={l.hair} />
        <path d={`M${x - r * 0.5},${cy - r * 1.45} L${x + r * 0.95},${cy - r * 0.85}`} stroke="#ffd36a" strokeWidth={r * 0.16} strokeLinecap="round" />
      </g>
    );
  if (s === 'hat')
    return (
      <g>
        {cap}
        <ellipse cx={x} cy={cy - r * 0.55} rx={r * 1.55} ry={r * 0.32} fill={l.hat ?? '#2e4a2a'} />
        <path d={`M${x - r * 0.85},${cy - r * 0.6} Q${x - r * 0.8},${cy - r * 1.75} ${x},${cy - r * 1.8} Q${x + r * 0.8},${cy - r * 1.75} ${x + r * 0.85},${cy - r * 0.6} Z`} fill={l.hat ?? '#2e4a2a'} />
        <path d={`M${x + r * 0.5},${cy - r * 1.3} q${r * 0.6},${-r * 0.8} ${r * 0.2},${-r * 1.3}`} stroke="#f4ecd8" strokeWidth={r * 0.18} fill="none" strokeLinecap="round" />
      </g>
    );
  return cap;
}

/** A standing or walking person; feet on the ground at (x, y), h tall. */
export function Person({ x, y, h, l, pose = 'stand', facing = 1, parasol, phase = 0 }: { x: number; y: number; h: number; l: Look; pose?: Pose; facing?: 1 | -1; parasol?: string; phase?: number }) {
  const r = h * 0.068;
  const cy = y - h + r;
  const ys = y - h * 0.8;
  const yw = y - h * 0.5;
  const sw = h * 0.115;
  const ww = h * 0.08;
  const hemY = y - h * 0.045;
  const hw = l.bottom ? ww : h * 0.13;
  const step = pose === 'walk' ? h * 0.07 * (phase ? -1 : 1) : 0;
  const shoes = l.shoes ?? '#2a1d26';
  const arm = (side: 1 | -1) => {
    const sx = x + side * sw * 0.88;
    const sy = ys + h * 0.02;
    let ex = sx + side * h * 0.02;
    let ey = sy + h * 0.15;
    let hx = sx + side * h * 0.01;
    let hy = sy + h * 0.29;
    if (pose === 'walk') {
      const sw2 = side === 1 ? 1 : -1;
      ex = sx + sw2 * h * 0.04;
      hx = sx + sw2 * h * 0.08;
      hy = sy + h * 0.27;
    }
    if (side === 1 && pose === 'wave') {
      ex = sx + h * 0.1;
      ey = sy - h * 0.04;
      hx = sx + h * 0.08;
      hy = sy - h * 0.2;
    }
    if (side === 1 && pose === 'point') {
      ex = sx + h * 0.12;
      ey = sy + h * 0.06;
      hx = sx + h * 0.2;
      hy = sy - h * 0.08;
    }
    if (pose === 'hold') {
      ex = sx + side * h * 0.03;
      ey = sy + h * 0.14;
      hx = x + side * h * 0.05;
      hy = sy + h * 0.2;
    }
    return (
      <g key={side}>
        <path d={`M${sx},${sy} Q${ex},${ey} ${hx},${hy}`} stroke={l.top} strokeWidth={h * 0.058} strokeLinecap="round" fill="none" />
        <circle cx={hx} cy={hy} r={h * 0.023} fill={l.skin} />
      </g>
    );
  };
  return (
    <g transform={facing === -1 ? `translate(${2 * x} 0) scale(-1 1)` : undefined}>
      <ellipse cx={x} cy={y + 1} rx={h * 0.16} ry={h * 0.025} fill="#170d22" opacity=".3" />
      <Hair x={x} cy={cy} r={r} l={l} back />
      {arm(-1)}
      {/* legs and feet */}
      {l.bottom ? (
        <g fill={l.bottom}>
          <path d={`M${x - ww},${yw} L${x - h * 0.006},${yw} L${x - h * 0.02 + step},${y - h * 0.02} L${x - ww * 0.95 + step},${y - h * 0.02} Z`} />
          <path d={`M${x + h * 0.006},${yw} L${x + ww},${yw} L${x + ww * 0.95 - step},${y - h * 0.02} L${x + h * 0.02 - step},${y - h * 0.02} Z`} />
        </g>
      ) : (
        <path d={`M${x - ww * 1.02},${yw} L${x + ww * 1.02},${yw} L${x + hw},${hemY} Q${x},${hemY + h * 0.018} ${x - hw},${hemY} Z`} fill={l.top} />
      )}
      <ellipse cx={x - h * 0.045 + step} cy={y - h * 0.01} rx={h * 0.04} ry={h * 0.017} fill={shoes} />
      <ellipse cx={x + h * 0.045 - step} cy={y - h * 0.01} rx={h * 0.04} ry={h * 0.017} fill={shoes} />
      {/* torso */}
      <path d={`M${x - sw},${ys + h * 0.015} Q${x},${ys - h * 0.02} ${x + sw},${ys + h * 0.015} L${x + ww * 1.05},${yw} L${x - ww * 1.05},${yw} Z`} fill={l.top} />
      {l.apron && <path d={`M${x - ww * 0.7},${yw} L${x + ww * 0.7},${yw} L${x + hw * 0.7},${hemY - h * 0.05} L${x - hw * 0.7},${hemY - h * 0.05} Z`} fill={l.apron} opacity=".95" />}
      {l.sash && <rect x={x - ww * 1.08} y={yw - h * 0.045} width={ww * 2.16} height={h * 0.055} rx={h * 0.01} fill={l.sash} />}
      {l.collar && <path d={`M${x - sw * 0.45},${ys} L${x + sw * 0.1},${ys + h * 0.13} M${x + sw * 0.45},${ys} L${x - sw * 0.05},${ys + h * 0.11}`} stroke={l.collar} strokeWidth={h * 0.028} fill="none" strokeLinecap="round" />}
      {/* shadow side and a moonlit rim */}
      <path d={`M${x + sw * 0.2},${ys} L${x + sw},${ys + h * 0.015} L${x + ww * 1.05},${yw} L${x + hw},${l.bottom ? yw : hemY} L${x + h * 0.01},${l.bottom ? yw : hemY} Z`} fill="#160a24" opacity=".2" />
      <path d={`M${x - sw},${ys + h * 0.02} L${x - ww * 1.05},${yw} L${x - hw},${l.bottom ? yw : hemY}`} stroke="#ffe4f4" strokeWidth={h * 0.012} fill="none" opacity=".45" />
      {arm(1)}
      {/* neck and head */}
      <rect x={x - r * 0.38} y={cy + r * 0.7} width={r * 0.76} height={r * 1.1} fill={l.skin} />
      <circle cx={x} cy={cy} r={r} fill={l.skin} />
      <path d={`M${x + r * 0.95},${cy - r * 0.1} l${r * 0.25},${r * 0.3} l${-r * 0.25},${r * 0.1}`} fill={l.skin} />
      <Hair x={x} cy={cy} r={r} l={l} back={false} />
      {parasol && (
        <g>
          <line x1={x + sw * 0.9} y1={ys + h * 0.2} x2={x + sw * 0.4} y2={y - h * 1.28} stroke="#5a3a2a" strokeWidth={h * 0.014} />
          <path d={`M${x - h * 0.34},${y - h * 1.12} Q${x + sw * 0.4},${y - h * 1.5} ${x + h * 0.46},${y - h * 1.12} Q${x + sw * 0.4},${y - h * 1.2} ${x - h * 0.34},${y - h * 1.12} Z`} fill={parasol} />
          {[-0.25, -0.08, 0.1, 0.28].map((f) => (
            <path key={f} d={`M${x + sw * 0.4},${y - h * 1.33} L${x + sw * 0.4 + h * f * 1.4},${y - h * 1.13}`} stroke="#ffe8d8" strokeWidth={h * 0.006} opacity=".75" />
          ))}
        </g>
      )}
    </g>
  );
}

/** A person kneeling or sitting on the ground (seiza), h is their seated height. */
export function Sitter({ x, y, h, l, facing = 1, hold }: { x: number; y: number; h: number; l: Look; facing?: 1 | -1; hold?: 'cup' | 'pot' | 'dango' }) {
  const r = h * 0.095;
  const cy = y - h + r;
  const ys = y - h * 0.72;
  const yw = y - h * 0.3;
  const sw = h * 0.16;
  const hx = x + h * 0.27;
  const hy = ys + h * 0.24;
  return (
    <g transform={facing === -1 ? `translate(${2 * x} 0) scale(-1 1)` : undefined}>
      <ellipse cx={x + h * 0.04} cy={y + 1} rx={h * 0.3} ry={h * 0.04} fill="#170d22" opacity=".3" />
      <Hair x={x} cy={cy} r={r} l={l} back />
      {/* folded legs under the robe */}
      <path d={`M${x - h * 0.2},${y} Q${x - h * 0.24},${yw + h * 0.04} ${x - h * 0.1},${yw} L${x + h * 0.16},${yw + h * 0.04} Q${x + h * 0.32},${y - h * 0.1} ${x + h * 0.26},${y} Z`} fill={l.bottom ?? l.top} />
      <ellipse cx={x - h * 0.21} cy={y - h * 0.03} rx={h * 0.05} ry={h * 0.03} fill={l.shoes ?? '#f4ecdf'} />
      {/* torso */}
      <path d={`M${x - sw},${ys + h * 0.02} Q${x},${ys - h * 0.03} ${x + sw},${ys + h * 0.02} L${x + sw * 0.85},${yw + h * 0.02} L${x - sw * 0.9},${yw + h * 0.02} Z`} fill={l.top} />
      {l.sash && <rect x={x - sw * 0.92} y={yw - h * 0.06} width={sw * 1.8} height={h * 0.07} rx={h * 0.012} fill={l.sash} />}
      {l.collar && <path d={`M${x - sw * 0.45},${ys} L${x + sw * 0.1},${ys + h * 0.16} M${x + sw * 0.45},${ys} L${x - sw * 0.05},${ys + h * 0.13}`} stroke={l.collar} strokeWidth={h * 0.035} fill="none" strokeLinecap="round" />}
      <path d={`M${x + sw * 0.2},${ys} L${x + sw},${ys + h * 0.02} L${x + sw * 0.85},${yw + h * 0.02} L${x + sw * 0.1},${yw + h * 0.02} Z`} fill="#160a24" opacity=".18" />
      <path d={`M${x - sw},${ys + h * 0.03} L${x - sw * 0.9},${yw}`} stroke="#ffe4f4" strokeWidth={h * 0.015} opacity=".45" />
      {/* arm reaching forward */}
      <path d={`M${x + sw * 0.8},${ys + h * 0.04} Q${x + h * 0.26},${ys + h * 0.14} ${hx},${hy}`} stroke={l.top} strokeWidth={h * 0.08} fill="none" strokeLinecap="round" />
      <circle cx={hx} cy={hy} r={h * 0.03} fill={l.skin} />
      {hold === 'cup' && (
        <g>
          <path d={`M${hx + h * 0.01},${hy - h * 0.055} L${hx + h * 0.075},${hy - h * 0.055} L${hx + h * 0.065},${hy + h * 0.005} L${hx + h * 0.02},${hy + h * 0.005} Z`} fill="#f6efe2" />
          <ellipse cx={hx + h * 0.043} cy={hy - h * 0.055} rx={h * 0.032} ry={h * 0.01} fill="#7ab05a" />
        </g>
      )}
      {hold === 'pot' && (
        <g>
          <ellipse cx={hx + h * 0.08} cy={hy - h * 0.01} rx={h * 0.075} ry={h * 0.06} fill="#3a5a6a" />
          <path d={`M${hx + h * 0.15},${hy - h * 0.02} l${h * 0.07},${-h * 0.04}`} stroke="#3a5a6a" strokeWidth={h * 0.025} strokeLinecap="round" />
          <path d={`M${hx + h * 0.03},${hy - h * 0.06} q${h * 0.05},${-h * 0.06} ${h * 0.1},0`} stroke="#c8a060" strokeWidth={h * 0.012} fill="none" />
        </g>
      )}
      {hold === 'dango' && (
        <g>
          <line x1={hx} y1={hy} x2={hx + h * 0.02} y2={hy - h * 0.2} stroke="#c8a060" strokeWidth={h * 0.01} />
          <circle cx={hx + h * 0.016} cy={hy - h * 0.06} r={h * 0.025} fill="#7ac06a" />
          <circle cx={hx + h * 0.018} cy={hy - h * 0.11} r={h * 0.025} fill="#fff6ee" />
          <circle cx={hx + h * 0.02} cy={hy - h * 0.16} r={h * 0.025} fill="#ff9ac0" />
        </g>
      )}
      {/* head */}
      <rect x={x - r * 0.38} y={cy + r * 0.7} width={r * 0.76} height={r * 1.1} fill={l.skin} />
      <circle cx={x} cy={cy} r={r} fill={l.skin} />
      <path d={`M${x + r * 0.95},${cy - r * 0.1} l${r * 0.25},${r * 0.3} l${-r * 0.25},${r * 0.1}`} fill={l.skin} />
      <Hair x={x} cy={cy} r={r} l={l} back={false} />
    </g>
  );
}

/* wardrobe */
export const LOOKS = {
  kimonoPink: { top: '#e0407a', skin: '#efcaa8', hair: '#16101a', hairStyle: 'bun', sash: '#ffd27a', collar: '#fff6e6' },
  kimonoWhite: { top: '#f7efe6', skin: '#f0cfae', hair: '#140e16', hairStyle: 'bun', sash: '#d32f2f', collar: '#d32f2f' },
  kimonoTeal: { top: '#1f8a7e', skin: '#ecc6a2', hair: '#18121a', hairStyle: 'long', sash: '#ffcf88', collar: '#fff3e0' },
  kimonoBlue: { top: '#2f62c8', skin: '#efcbaa', hair: '#140e16', hairStyle: 'bun', sash: '#f8bbd0', collar: '#ffffff' },
  kimonoViolet: { top: '#8e3aae', skin: '#f0cdae', hair: '#120c14', hairStyle: 'bun', sash: '#ffcc80', collar: '#fff3e0' },
  kimonoOrange: { top: '#ef7a1a', skin: '#e8c09c', hair: '#1a1214', hairStyle: 'long', sash: '#fff3e0', collar: '#ffffff' },
  yukata: { top: '#283593', skin: '#e2b48e', hair: '#181216', hairStyle: 'short', sash: '#b0bec5', collar: '#e8eaf6' },
  dirndl: { top: '#c62828', skin: '#f6dac2', hair: '#e6be6a', hairStyle: 'braids', apron: '#ffffff', collar: '#ffffff', sash: '#2e7d32' },
  swissMan: { top: '#b02a37', bottom: '#3a2a22', skin: '#f2d0b2', hair: '#8a5a2a', hairStyle: 'hat', hat: '#2e4a2a', collar: '#ffffff', sash: '#ffd24a' },
  swissChild: { top: '#2e7d32', bottom: '#5a3a2a', skin: '#f6dac2', hair: '#d8a850', hairStyle: 'short' },
  londoner: { top: '#3a4a8a', bottom: '#22263a', skin: '#e8c4a4', hair: '#3a2418', hairStyle: 'short' },
  londonerCoat: { top: '#b04a6a', bottom: '#2a2238', skin: '#d6a07a', hair: '#1a1214', hairStyle: 'long' },
  visitorA: { top: '#ff8a5c', bottom: '#2a3a6a', skin: '#d9a07a', hair: '#1a1214', hairStyle: 'short' },
  visitorB: { top: '#f2e6ff', bottom: '#5a3a8a', skin: '#efcaa8', hair: '#2a1a14', hairStyle: 'long' },
  visitorC: { top: '#2fb0a0', bottom: '#2a2238', skin: '#c88a64', hair: '#120c10', hairStyle: 'bun' },
  sydney: { top: '#ffd27a', bottom: '#2a3a5a', skin: '#e8b896', hair: '#5a3a1a', hairStyle: 'short' },
} satisfies Record<string, Look>;
