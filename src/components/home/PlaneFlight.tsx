'use client';

/**
 * The plane that flies from the hero to the globe.
 *
 * On the step from the hero's full view to the globe, the site's plane flies in
 * from the top right corner, sweeps across the sky in one smooth banking arc, heads
 * down past the bottom of the scene as the globe section rises and lands on the
 * globe exactly where (and as big as) the globe's own plane sits, then hands over
 * to it (jetSeam 'globe'). It never stops or hovers over the landing page.
 * Scrolling back up lifts it off the globe again. It is the very same 3D model
 * as the globe's plane, drawn in a fixed, click-through layer over the page.
 */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { jetSeam } from '@/components/home/jetSeam';


/** the header's height in pixels (the --header variable is in rem), read from the hero's sticky stage */
const headerPx = () => parseFloat(getComputedStyle(document.querySelector('.culture-stage') ?? document.body).top) || 0;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** a point and its direction on a cubic curve */
const bez = (t: number, p: number[][]) => {
  const u = 1 - t;
  const x = u * u * u * p[0][0] + 3 * u * u * t * p[1][0] + 3 * u * t * t * p[2][0] + t * t * t * p[3][0];
  const y = u * u * u * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t * t * t * p[3][1];
  const dx = 3 * u * u * (p[1][0] - p[0][0]) + 6 * u * t * (p[2][0] - p[1][0]) + 3 * t * t * (p[3][0] - p[2][0]);
  const dy = 3 * u * u * (p[1][1] - p[0][1]) + 6 * u * t * (p[2][1] - p[1][1]) + 3 * t * t * (p[3][1] - p[2][1]);
  return { x, y, a: Math.atan2(dy, dx), still: Math.hypot(dx, dy) < 1e-3 };
};

/**
 * The hero's wheel step to the globe cues the flight: one continuous flight of FLIGHT ms at an even speed, in from
 * the top right, across the sky and down onto the globe. The page starts gliding down at PAGE_FROM of the way
 * through and arrives exactly as the plane touches down, so the globe rises to meet it.
 */
export const planeCue = { at: -1 };
export const FLIGHT = 3200;
export const PAGE_FROM = 0.3;
/** even speed: a short gentle start and a soft touchdown, constant in between (a trapezoid speed profile) */
const steady = (t: number) => {
  const a = 0.12;
  const b = 0.2;
  const v = 1 / (1 - a / 2 - b / 2);
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  if (t < a) return (v * t * t) / (2 * a);
  if (t < 1 - b) return v * (a / 2 + (t - a));
  const r = 1 - t;
  return 1 - (v * r * r) / (2 * b);
};
const lerpAngle = (a: number, b: number, t: number) => {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
};

export default function PlaneFlight() {
  const cv = useRef<HTMLCanvasElement>(null);
  const trail = useRef<HTMLCanvasElement>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!mounted) return;
    const canvas = cv.current;
    const tcv = trail.current;
    const hero = document.querySelector<HTMLElement>('.culture-hero');
    const explore = document.getElementById('explore');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canvas || !tcv || !hero || !explore || reduce) {
      jetSeam.set('globe');
      return;
    }
    // until the plane has landed, the globe's own plane stays hidden
    jetSeam.set('hero');
    let disposed = false;
    let raf = 0;
    type Three = typeof import('three');
    let T3: Three | null = null;
    let renderer: import('three').WebGLRenderer | null = null;
    let scene: import('three').Scene | null = null;
    let camera: import('three').OrthographicCamera | null = null;
    let outer: import('three').Group | null = null;
    let mid: import('three').Group | null = null;
    let W = 0;
    let H = 0;
    let dpr = 1;
    let shown = false;
    let lastKey = '';
    let fxS: number | null = null;
    let fyS: number | null = null;
    let prevAngle = 0;
    let bank = 0;
    let last = performance.now();
    const dots: { x: number; y: number; t: number }[] = [];
    const tctx = tcv.getContext('2d');

    const size = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      tcv.width = Math.round(W * dpr);
      tcv.height = Math.round(H * dpr);
      if (renderer && camera) {
        renderer.setSize(W, H, false);
        renderer.setPixelRatio(dpr);
        camera.left = -W / 2;
        camera.right = W / 2;
        camera.top = H / 2;
        camera.bottom = -H / 2;
        camera.updateProjectionMatrix();
      }
      lastKey = '';
    };
    size();

    const load = () =>
      Promise.all([import('three'), import('three/examples/jsm/environments/RoomEnvironment.js'), import('@/components/home/luxuryJet')]).then(([THREE, env, jet]) => {
        if (disposed) return;
        T3 = THREE;
        // colour handled exactly like the globe's renderer, so the two planes match
        THREE.ColorManagement.enabled = false;
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
        renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
        renderer.setClearColor(0x000000, 0);
        scene = new THREE.Scene();
        camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -2000, 2000);
        camera.position.set(0, 0, 1000);
        // the same light and studio reflections as on the globe, so it is the same plane
        scene.add(new THREE.HemisphereLight(0xffffff, 0xffd9c2, 1.6));
        const key = new THREE.DirectionalLight(0xfff4e0, 2.2);
        key.position.set(-2, 3, 4);
        scene.add(key);
        const pm = new THREE.PMREMGenerator(renderer);
        const tex = pm.fromScene(new env.RoomEnvironment(), 0.04).texture;
        pm.dispose();
        const mesh = jet.createJetMesh((h) => new THREE.Color(h));
        mesh.traverse((o) => {
          const m = (o as import('three').Mesh).material as import('three').MeshStandardMaterial | undefined;
          if (m && 'envMap' in m) m.envMap = tex;
        });
        // seen from above with the nose up the screen (+Y), like the plane on the globe
        mesh.rotation.x = Math.PI / 2;
        mid = new THREE.Group();
        mid.add(mesh);
        outer = new THREE.Group();
        outer.add(mid);
        scene.add(outer);
        size();
      });
    let loading: Promise<void> | null = null;
    // get the plane ready ahead of time, while the reader is not scrolling, so the flight starts without a hitch
    let lastScroll = performance.now();
    const onScrollMark = () => {
      lastScroll = performance.now();
    };
    window.addEventListener('scroll', onScrollMark, { passive: true });
    let pre = 0;
    const preload = () => {
      if (disposed || loading) return;
      if (performance.now() - lastScroll < 1000) {
        pre = window.setTimeout(preload, 400);
        return;
      }
      loading = load().then(() => {
        if (renderer && scene && camera) renderer.compile(scene, camera);
      });
    };
    pre = window.setTimeout(preload, 1500);

    /** where the plane sits on the globe right now (viewport px), or a stand in before the globe is ready */
    const target = () => {
      const t = jetSeam.globe?.();
      if (t) return { x: t.x, y: t.y, span: t.span, angle: t.angle ?? -Math.PI / 2 };
      const g = explore.querySelector('canvas') ?? explore;
      const r = g.getBoundingClientRect();
      return { x: r.left + r.width * 0.58, y: r.top + r.height * 0.36, span: Math.min(W, H) * 0.05, angle: -Math.PI / 2 };
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const hr = hero.getBoundingClientRect();
      const stage = hero.querySelector<HTMLElement>('.culture-stage');
      const stageH = stage?.offsetHeight ?? H;
      const run = Math.max(1, hero.offsetHeight - stageH);
      const header = headerPx();
      // the flight runs from the moment the hero lets go until the globe section reaches the top
      const heroEnd = hr.top + window.scrollY - header + run;
      const arrive = Math.max(heroEnd + 1, explore.getBoundingClientRect().top + window.scrollY - header);
      const q = clamp((window.scrollY - heroEnd) / (arrive - heroEnd));
      const landed = q >= 0.995;
      const since = now - planeCue.at;
      const flying = planeCue.at > 0 && since < FLIGHT;
      // the globe's own plane takes over once this one has touched down (and not before)
      jetSeam.set(landed && !flying ? 'globe' : 'hero');
      const visible = flying || (q > 0.001 && !landed);
      if (!visible) {
        if (shown) {
          shown = false;
          canvas.style.opacity = '0';
          tctx?.clearRect(0, 0, tcv.width, tcv.height);
          dots.length = 0;
        }
        return;
      }
      if (!renderer) {
        loading ??= load();
        return;
      }
      if (!outer || !mid || !scene || !camera || !T3) return;

      // one path, fixed on the screen: in from beyond the top right, across the sky and down to the spot where the
      // globe's plane will sit once the page has arrived. The plane moves along it at an even speed (by distance,
      // not by curve parameter) while the page slides the globe up underneath it.
      const phone = W < 640;
      const B = target();
      const sh = H - header;
      const big = phone ? 72 : 104;
      const ex = explore.getBoundingClientRect().top + window.scrollY - header;
      // where the plane will sit on screen once the page has arrived, eased so a late change never jolts it
      const gx = B.x;
      const gy = B.y + (window.scrollY - ex);
      if (fxS === null || fyS === null || !shown) {
        fxS = gx;
        fyS = gy;
      } else {
        const f = 1 - Math.exp(-dt * 5);
        fxS += (gx - fxS) * f;
        fyS += (gy - fyS) * f;
      }
      const fx = fxS;
      const fy = fyS;
      const path = [
        [W + 110, header + sh * 0.3],
        [W * 0.62, header + sh * 0.12],
        [fx + W * 0.06, fy - sh * 0.5],
        [fx, fy],
      ];
      // distance along the curve, for an even speed
      const N = 48;
      const lens = [0];
      let prev = bez(0, path);
      for (let i = 1; i <= N; i++) {
        const pt = bez(i / N, path);
        lens.push(lens[i - 1] + Math.hypot(pt.x - prev.x, pt.y - prev.y));
        prev = pt;
      }
      const total = lens[N] || 1;
      const prog = flying ? steady(since / FLIGHT) : q;
      const dist = prog * total;
      let k = 1;
      while (k < N && lens[k] < dist) k++;
      const tPar = (k - 1 + (dist - lens[k - 1]) / Math.max(1e-6, lens[k] - lens[k - 1])) / N;
      const pt = bez(clamp(tPar), path);
      const x = pt.x;
      const y = pt.y;
      // the nose follows the path and settles onto the globe plane's heading over the last stretch
      const angle = lerpAngle(pt.still ? B.angle : pt.a, B.angle, smooth(clamp((prog - 0.84) / 0.16)));
      const span = lerp(big, B.span, smooth(clamp((prog - 0.45) / 0.55)));
      const pitch = 0;
      // bank into turns, settling flat on the globe
      let turn = angle - prevAngle;
      while (turn > Math.PI) turn -= Math.PI * 2;
      while (turn < -Math.PI) turn += Math.PI * 2;
      prevAngle = angle;
      const want = clamp((turn / Math.max(dt, 1e-3)) * 0.35, -0.6, 0.6) * (1 - smooth(clamp((q - 0.85) / 0.15)));
      bank += (want - bank) * (1 - Math.exp(-dt * 6));

      // three: y up, origin in the middle; screen angle (y down) to a turn about the view axis
      outer.position.set(x - W / 2, H / 2 - y, 0);
      outer.rotation.z = -angle - Math.PI / 2;
      outer.scale.setScalar(span / 2.9);
      mid.rotation.set(pitch, bank, 0);
      const key = `${x.toFixed(1)}|${y.toFixed(1)}|${span.toFixed(2)}|${angle.toFixed(3)}|${bank.toFixed(3)}|${pitch.toFixed(3)}`;
      if (key !== lastKey) {
        lastKey = key;
        renderer.render(scene, camera);
      }
      if (!shown) {
        shown = true;
        canvas.style.opacity = '1';
      }

      // a soft vapour trail behind the plane, fading within a moment
      if (tctx) {
        if (prog > 0.02 && prog < 0.9) {
          const lastDot = dots[dots.length - 1];
          if (!lastDot || Math.hypot(lastDot.x - x, lastDot.y - y) > 3) dots.push({ x, y, t: now });
        }
        while (dots.length && now - dots[0].t > 650) dots.shift();
        tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        tctx.clearRect(0, 0, W, H);
        tctx.lineCap = 'round';
        for (let i = 1; i < dots.length; i++) {
          const a = 1 - (now - dots[i].t) / 650;
          tctx.globalAlpha = Math.max(0, a) * 0.4;
          tctx.strokeStyle = '#fff3e4';
          tctx.lineWidth = Math.max(1.5, span * 0.07) * (0.4 + a * 0.6);
          tctx.beginPath();
          tctx.moveTo(dots[i - 1].x, dots[i - 1].y);
          tctx.lineTo(dots[i].x, dots[i].y);
          tctx.stroke();
        }
        tctx.globalAlpha = 1;
      }
    };
    raf = requestAnimationFrame(tick);
    window.addEventListener('resize', size);
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', size);
      window.removeEventListener('scroll', onScrollMark);
      window.clearTimeout(pre);
      renderer?.dispose();
    };
  }, [mounted]);

  if (!mounted) return null;
  return createPortal(
    <>
      <canvas ref={trail} className="plane-flight plane-flight-trail" aria-hidden="true" />
      <canvas ref={cv} className="plane-flight" aria-hidden="true" style={{ opacity: 0 }} />
    </>,
    document.body,
  );
}
