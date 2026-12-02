'use client';

/**
 * The plane that flies from the hero to the globe.
 *
 * At the end of the hero's scroll story (the full view again), the site's plane
 * pops out of the screen in the middle of the scene. On the next scroll it swoops
 * down as the globe section rises and lands on the globe exactly where (and as
 * big as) the globe's own plane sits, then hands over to it (jetSeam 'globe').
 * Scrolling back up lifts it off the globe again. It is the very same 3D model
 * as the globe's plane, drawn in a fixed, click-through layer over the page.
 */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { jetSeam } from '@/components/home/jetSeam';

/** where in the hero's scroll (0..1) the plane pops out, and when it has fully arrived */
export const POP_FROM = 0.86;
const POP_TO = 0.95;

/** the header's height in pixels (the --header variable is in rem), read from the hero's sticky stage */
const headerPx = () => parseFloat(getComputedStyle(document.querySelector('.culture-stage') ?? document.body).top) || 0;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** a pop with a small overshoot (ease out back) */
const pop = (t: number) => {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const c1 = 1.9;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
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
      const P = clamp(-hr.top / run);
      const header = headerPx();
      // the flight runs from the moment the hero lets go until the globe section reaches the top
      const heroEnd = hero.offsetTop + run;
      const arrive = Math.max(heroEnd + 1, explore.getBoundingClientRect().top + window.scrollY - header);
      const q = clamp((window.scrollY - heroEnd) / (arrive - heroEnd));
      const popT = clamp((P - POP_FROM) / (POP_TO - POP_FROM));
      const landed = q >= 0.995;
      jetSeam.set(landed ? 'globe' : 'hero');
      const visible = !landed && (popT > 0 || q > 0);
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

      // the popped-out pose, in the middle of the full view, and the landing pose on the globe
      const phone = W < 640;
      const ax = W * 0.5;
      const ay = header + (H - header) * 0.56;
      const aSpan = phone ? 84 : 120;
      const bob = Math.sin(now / 600) * 4;
      const B = target();
      let x: number;
      let y: number;
      let span: number;
      let angle: number;
      let pitch = 0;
      if (q <= 0) {
        // pop: out of the screen toward you, a little spin, then a gentle hover
        const s = pop(popT);
        x = ax;
        y = ay + bob * smooth(popT);
        span = aSpan * s;
        angle = -Math.PI / 2 - 0.5 + (1 - smooth(popT)) * 2.6;
        pitch = (1 - smooth(popT)) * 1.1;
      } else {
        // swoop: out to the left, down past the bottom of the hero and onto the globe
        const e = easeIO(q);
        const c1x = ax - W * 0.3;
        const c1y = ay + H * 0.12;
        const c2x = B.x - W * 0.18;
        const c2y = B.y - H * 0.42;
        const u = 1 - e;
        x = u * u * u * ax + 3 * u * u * e * c1x + 3 * u * e * e * c2x + e * e * e * B.x;
        y = u * u * u * (ay + bob) + 3 * u * u * e * c1y + 3 * u * e * e * c2y + e * e * e * B.y;
        const dx = 3 * u * u * (c1x - ax) + 6 * u * e * (c2x - c1x) + 3 * e * e * (B.x - c2x);
        const dy = 3 * u * u * (c1y - ay) + 6 * u * e * (c2y - c1y) + 3 * e * e * (B.y - c2y);
        const travel = Math.hypot(dx, dy) > 1e-3 ? Math.atan2(dy, dx) : B.angle;
        const startA = -Math.PI / 2 - 0.5;
        angle = lerpAngle(lerpAngle(startA, travel, smooth(clamp(q / 0.18))), B.angle, smooth(clamp((q - 0.8) / 0.2)));
        span = lerp(aSpan, B.span, smooth(clamp(q / 0.9)));
        pitch = Math.sin(Math.PI * clamp(q / 0.9)) * 0.18;
      }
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

      // a dotted vapour trail behind the plane while it flies
      if (tctx) {
        if (q > 0.02 && q < 0.97) {
          const lastDot = dots[dots.length - 1];
          if (!lastDot || Math.hypot(lastDot.x - x, lastDot.y - y) > span * 0.32) dots.push({ x, y, t: now });
        }
        while (dots.length && now - dots[0].t > 900) dots.shift();
        tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        tctx.clearRect(0, 0, W, H);
        for (const d of dots) {
          const a = 1 - (now - d.t) / 900;
          tctx.globalAlpha = a * 0.85;
          tctx.fillStyle = '#ffd08a';
          tctx.beginPath();
          tctx.arc(d.x, d.y, Math.max(1.2, span * 0.03) * (0.6 + a * 0.5), 0, Math.PI * 2);
          tctx.fill();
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
