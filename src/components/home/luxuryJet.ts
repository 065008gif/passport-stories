/**
 * The Passport Stories plane: a friendly, slightly chubby passenger airliner in
 * the site's own colours (cream body, sunset orange tail, stabilisers and
 * engine rings, a navy windscreen and a row of navy cabin windows).
 * The same mesh flies out of the hero and sits on the globe.
 * Nose toward -Z, top toward +Y. About 3.2 units long, wingspan 2.9 (tip to tip).
 *
 * `col` turns a hex into the colour space the caller's renderer expects.
 */
import * as THREE from 'three';

/** The passenger plane. Nose toward -Z, top toward +Y. */
export function createJetMesh(col: (hex: number) => THREE.Color) {
  const g = new THREE.Group();
  const paint = (hex: number, rough = 0.34) =>
    new THREE.MeshPhysicalMaterial({ color: col(hex), metalness: 0, roughness: rough, clearcoat: 0.35, clearcoatRoughness: 0.3, envMapIntensity: 0.45 });
  const cream = paint(0xf2e4d2, 0.5);
  const orange = paint(0xe8501a, 0.42);
  const sun = paint(0xf5a21e, 0.42);
  const peach = paint(0xf27a3a, 0.45);
  const navy = new THREE.MeshPhysicalMaterial({ color: col(0x1f2a5c), metalness: 0.2, roughness: 0.12, clearcoat: 1, envMapIntensity: 1.6 });
  const steel = paint(0xe6d8c6, 0.5);

  // a round, friendly fuselage with a soft bulbous nose and a tapering tail
  const prof: [number, number][] = [
    [0.0, -1.6],
    [0.12, -1.56],
    [0.2, -1.46],
    [0.25, -1.3],
    [0.27, -1.08],
    [0.275, -0.6],
    [0.275, 0.45],
    [0.25, 0.85],
    [0.19, 1.2],
    [0.11, 1.48],
    [0.05, 1.6],
  ];
  const body = new THREE.LatheGeometry(
    prof.map(([r, y]) => new THREE.Vector2(r, y)),
    48,
  );
  body.rotateX(-Math.PI / 2);
  g.add(new THREE.Mesh(body, cream));

  // the orange cheat line along both sides, and a sun yellow line under it
  [-1, 1].forEach((sd) => {
    const line = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.06, 2.0), orange);
    line.position.set(sd * 0.268, -0.04, -0.02);
    const line2 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.025, 1.8), sun);
    line2.position.set(sd * 0.262, -0.1, 0.02);
    g.add(line, line2);
    // a row of round cabin windows
    for (let z = -0.82; z <= 0.72; z += 0.155) {
      const w = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 8), navy);
      w.scale.set(0.5, 1, 1);
      w.position.set(sd * 0.272, 0.07, z);
      g.add(w);
    }
  });

  // an orange stripe down the spine and a sun yellow one beside it, the livery you see from above
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 2.3), orange);
  spine.position.set(0, 0.268, 0.05);
  g.add(spine);

  // the windscreen: a navy band wrapped over the top of the nose
  const screen = new THREE.Mesh(new THREE.SphereGeometry(0.2, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), navy);
  screen.scale.set(1.05, 0.62, 1.1);
  screen.position.set(0, 0.07, -1.22);
  screen.rotation.x = -0.5;
  g.add(screen);

  const flat = (pts: [number, number][], depth: number, mat: THREE.Material) => {
    const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 4 });
    geo.translate(0, 0, -depth / 2);
    return new THREE.Mesh(geo, mat);
  };
  // broad, gently swept wings (shape y becomes forward after the rotation) with orange tips
  const wing = flat(
    [
      [0.2, 0.42],
      [1.32, -0.2],
      [1.4, -0.28],
      [1.4, -0.46],
      [0.2, -0.3],
      [-0.2, -0.3],
      [-1.4, -0.46],
      [-1.4, -0.28],
      [-1.32, -0.2],
      [-0.2, 0.42],
    ],
    0.05,
    peach,
  );
  wing.rotation.x = -Math.PI / 2;
  wing.position.set(0, -0.1, 0.02);
  g.add(wing);
  [-1, 1].forEach((sd) => {
    const tip = flat(
      [
        [0, 0],
        [0.22, 0],
        [0.3, 0.2],
        [0.16, 0.2],
      ],
      0.035,
      orange,
    );
    tip.rotation.y = -Math.PI / 2;
    tip.position.set(sd * 1.42, -0.08, 0.2);
    g.add(tip);
    // round engines hanging under the wings, poking out ahead, with orange intake rings
    const n = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.3, 6, 20), steel);
    n.rotation.x = Math.PI / 2;
    n.position.set(sd * 0.68, -0.22, -0.18);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.03, 10, 28), orange);
    ring.position.set(sd * 0.68, -0.22, -0.4);
    const fan = new THREE.Mesh(new THREE.CircleGeometry(0.085, 24), navy);
    fan.position.set(sd * 0.68, -0.22, -0.395);
    fan.rotation.y = Math.PI;
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 0.3), cream);
    pylon.position.set(sd * 0.68, -0.13, -0.12);
    g.add(n, ring, fan, pylon);
  });
  // a tall rounded orange tail fin with a sun yellow disc
  const fin = flat(
    [
      [0, 0],
      [0.62, 0],
      [0.86, 0.6],
      [0.82, 0.68],
      [0.6, 0.7],
    ],
    0.05,
    orange,
  );
  fin.rotation.y = -Math.PI / 2;
  fin.position.set(0, 0.16, 0.86);
  g.add(fin);
  [-1, 1].forEach((sd) => {
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.1, 24), sun);
    disc.position.set(sd * 0.05, 0.56, 1.48);
    disc.rotation.y = (sd * Math.PI) / 2;
    g.add(disc);
  });
  // orange horizontal stabilisers
  const stab = flat(
    [
      [0.08, 0.16],
      [0.6, -0.08],
      [0.62, -0.2],
      [0.08, -0.14],
      [-0.08, -0.14],
      [-0.62, -0.2],
      [-0.6, -0.08],
      [-0.08, 0.16],
    ],
    0.035,
    orange,
  );
  stab.rotation.x = -Math.PI / 2;
  stab.position.set(0, 0.04, 1.34);
  g.add(stab);
  return g;
}
