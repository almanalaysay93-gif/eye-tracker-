// Procedural layered-paper eye. Source: 12-paper-eye.webp. Deterministic, no textures, no randomness.
// Pass 2: denser iris spiral, larger iris, lids built as curved strips clipped to the almond corners,
// lids close by morphing their inner edge along a curve.
import * as THREE from 'three';

export const PALETTE = {
  forest: 0x2f5d3a, sage: 0x8fb39a, leaf: 0x4f8a4f, cream: 0xf1ead8, gold: 0xc9a23f, ink: 0x1d1b18,
};

const W = 1.0;    // half width of almond (corners at x = ±W)
const H = 0.42;   // half height of almond
const LAYER_GAP = 0.02;
const LID_SEGS = 48;

function paper(color) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: color === PALETTE.gold ? 0.25 : 0, side: THREE.DoubleSide });
}

// Almond outline: two quadratic arcs meeting at the corners (±W·sx, 0).
function almondShape(sx = 1, sy = 1, up = 1, down = 1, skew = 0) {
  const s = new THREE.Shape();
  s.moveTo(-W * sx, 0);
  s.quadraticCurveTo(skew, H * 2 * sy * up, W * sx, 0);
  s.quadraticCurveTo(-skew, -H * 2 * sy * down, -W * sx, 0);
  return s;
}

// Height of a lid arc at x. Quadratic with corners at ±W: peak = h at x = 0, zero at corners.
const arc = (x, h) => h * (1 - (x / W) ** 2);

// Curved lid strip between an outer arc (fixed) and an inner arc (morphs on close).
// All vertices share x in [-W, W], so every band ends exactly at the almond corners.
function lidStrip(name, color, dir, outerH, innerH) {
  const pos = new Float32Array((LID_SEGS + 1) * 2 * 3);
  const idx = [];
  for (let i = 0; i <= LID_SEGS; i++) {
    const x = -W + (2 * W * i) / LID_SEGS;
    pos.set([x, dir * arc(x, outerH), 0], i * 6);
    pos.set([x, dir * arc(x, innerH), 0], i * 6 + 3);
    if (i < LID_SEGS) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, paper(color));
  m.name = name;
  m.userData = { dir, outerH, openInnerH: innerH };
  return m;
}

// Move the inner edge: open -> its rest arc; closed -> the eye's centre line (slightly past, so lids meet).
function morphStrip(m, open) {
  const { dir, openInnerH } = m.userData;
  const closedH = -0.01;
  const h = closedH + (openInnerH - closedH) * open;
  const p = m.geometry.attributes.position;
  for (let i = 0; i <= LID_SEGS; i++) p.setY(i * 2 + 1, dir * arc(p.getX(i * 2 + 1), Math.max(h, closedH)));
  p.needsUpdate = true;
}

// Teardrop petal pointing +Y, base at origin.
function petalShape(len, wid) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(wid, len * 0.25, wid * 0.9, len * 0.85, 0, len);
  s.bezierCurveTo(-wid * 0.9, len * 0.85, -wid, len * 0.25, 0, 0);
  return s;
}

function petalRing({ name, count, radius, len, wid, colors, twist }) {
  const ring = new THREE.Group();
  ring.name = name;
  const geo = new THREE.ShapeGeometry(petalShape(len, wid), 6);
  // Per-petal shade: darker at the base (tucked under the neighbour), lighter at the tip.
  const pa = geo.attributes.position, col = new Float32Array(pa.count * 3);
  for (let v = 0; v < pa.count; v++) { const k = 0.62 + 0.38 * (pa.getY(v) / len); col.set([k, k, k], v * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mats = colors.map((c) => { const m = paper(c); m.vertexColors = true; return m; });
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const pivot = new THREE.Group();          // pivot at petal base, rotate X to unfurl
    pivot.name = `${name}-petal-${i}`;
    pivot.position.set(Math.cos(a) * radius, Math.sin(a) * radius, i * 0.0004); // stacked overlap
    pivot.rotation.z = a - Math.PI / 2 + twist;
    pivot.add(new THREE.Mesh(geo, mats[i % mats.length]));
    ring.add(pivot);
  }
  ring.userData.petals = ring.children;
  return ring;
}

export function createPaperEyeModel() {
  const root = new THREE.Group();
  root.name = 'paperEye';
  const layers = {};
  const add = (obj, z) => { obj.position.z = z; obj.userData.restZ = z; root.add(obj); layers[obj.name] = obj; return obj; };
  const mesh = (geo, color, name) => { const m = new THREE.Mesh(geo, paper(color)); m.name = name; return m; };

  // Outer leaf: three tapered green sheets, skewed opposite ways so the edges fan like the source.
  const leaf = new THREE.Group();
  leaf.name = 'outerLeaf';
  [
    [PALETTE.forest, 1.0, 1.1, 1.0, 1.0, 0.0],
    [0x3d6e45, 0.99, 1.04, 0.96, 1.02, 0.12],
    [PALETTE.leaf, 0.97, 0.98, 1.0, 0.94, -0.14],
  ].forEach(([c, sx, sy, up, down, skew], i) => {
    const m = mesh(new THREE.ShapeGeometry(almondShape(sx, sy, up, down, skew), 32), c, `outerLeaf-${i}`);
    m.position.z = i * 0.005; leaf.add(m);
  });
  add(leaf, 0);
  add(mesh(new THREE.ShapeGeometry(almondShape(0.94, 0.9), 32), PALETTE.cream, 'sclera'), LAYER_GAP);

  // Source iris diameter is ~0.43 of the eye width -> radius ~0.43 of half width.
  const irisR = 0.43;
  add(mesh(new THREE.CircleGeometry(irisR, 64), PALETTE.forest, 'irisBase'), LAYER_GAP * 2);
  add(mesh(new THREE.RingGeometry(irisR, irisR + 0.028, 72), PALETTE.gold, 'goldRim'), LAYER_GAP * 3);

  // Outer spiral: 2 interleaved tiers so the green/sage petals overlap like the source (~56 visible).
  const outer = new THREE.Group();
  outer.name = 'irisOuterPetals';
  const tierA = petalRing({ name: 'tierA', count: 30, radius: 0.15, len: 0.26, wid: 0.07,
    colors: [PALETTE.leaf, PALETTE.forest, PALETTE.leaf], twist: 0.6 });
  const tierB = petalRing({ name: 'tierB', count: 30, radius: 0.14, len: 0.29, wid: 0.06,
    colors: [PALETTE.sage], twist: 0.6 });
  tierB.rotation.z = Math.PI / 30; tierB.position.z = -0.006; // sage under green, tips show between
  outer.add(tierA, tierB);
  outer.userData.petals = [...tierA.children, ...tierB.children];
  add(outer, LAYER_GAP * 4);

  add(petalRing({ name: 'irisInnerPetals', count: 28, radius: 0.105, len: 0.1, wid: 0.026,
    colors: [PALETTE.gold], twist: 0 }), LAYER_GAP * 5);

  add(mesh(new THREE.CircleGeometry(0.11, 40), PALETTE.ink, 'pupil'), LAYER_GAP * 6);

  // Lids: three curved strips each (forest, gold, sage), all ending at the almond corners.
  const mkLid = (top) => {
    const d = top ? 1 : -1;
    const g = new THREE.Group();
    g.name = top ? 'upperLid' : 'lowerLid';
    const bands = [
      lidStrip(`${g.name}-forest`, PALETTE.forest, d, H * 1.1, H * 0.86),
      lidStrip(`${g.name}-gold`, PALETTE.gold, d, H * 0.9, H * 0.8),
      lidStrip(`${g.name}-sage`, PALETTE.sage, d, H * 0.82, H * 0.74),
    ];
    bands.forEach((b, i) => { b.position.z = i * 0.004; g.add(b); });
    g.userData.bands = bands;
    return g;
  };
  add(mkLid(true), LAYER_GAP * 7);
  add(mkLid(false), LAYER_GAP * 7 + 0.002);

  root.userData.layers = layers;
  root.userData.order = ['outerLeaf', 'sclera', 'irisBase', 'goldRim', 'irisOuterPetals', 'irisInnerPetals', 'pupil', 'upperLid', 'lowerLid'];
  return root;
}

// t in [0,1]: 0 = exploded along Z, 1 = assembled flat card.
export function setAssembly(eye, t, spread = 0.6) {
  eye.userData.order.forEach((n, i) => {
    const o = eye.userData.layers[n];
    o.position.z = o.userData.restZ + (1 - t) * spread * (i + 1) / eye.userData.order.length;
  });
}

// open in [0,1]: inner lid edges morph along their arcs from the centre line (closed) to rest (open).
// Bands close in sequence (sage first) so the paper layers fold down one after another.
export function setLidOpen(eye, open) {
  for (const n of ['upperLid', 'lowerLid']) {
    eye.userData.layers[n].userData.bands.forEach((b, i) => {
      morphStrip(b, THREE.MathUtils.clamp(open * 1.3 - (2 - i) * 0.15, 0, 1));
    });
  }
}

// unfurl in [0,1]: petals grow from their base and swirl open, staggered around the ring.
// Petals stay flat in their layer (no rotation.x), so they never rise above the lid layers in Z.
export function setIrisUnfurl(eye, unfurl) {
  for (const ringName of ['irisOuterPetals', 'irisInnerPetals']) {
    const petals = eye.userData.layers[ringName].userData.petals;
    petals.forEach((p, i) => {
      const local = THREE.MathUtils.clamp(unfurl * 1.4 - (i / petals.length) * 0.4, 0, 1);
      const k = 0.001 + 0.999 * local;
      p.scale.set(k, k, 1);
      p.rotation.x = 0;
      if (p.userData.baseRz === undefined) p.userData.baseRz = p.rotation.z;
      p.rotation.z = p.userData.baseRz + (1 - local) * 0.8;
    });
  }
}

export function triangleCount(obj) {
  let n = 0;
  obj.traverse((o) => { if (o.isMesh) { const g = o.geometry; n += (g.index ? g.index.count : g.attributes.position.count) / 3; } });
  return n;
}
