// Procedural layered-paper eye (port of v2-design/img2threejs/paperEye.js).
// Deterministic geometry. Colours come from the caller (CSS tokens), never from this file.
// Load this module only through a dynamic import (bundleIsolation.threeJs).
import type * as THREE from 'three';

/** Runtime three module, injected by HeroEye after its dynamic import('three'). */
let T: typeof import('three');
export function bindThree(mod: typeof import('three')): void {
  T = mod;
}

export interface PaperEyePalette {
  readonly forest: number;
  readonly forestMid: number;
  readonly leaf: number;
  readonly sage: number;
  readonly cream: number;
  readonly gold: number;
  readonly ink: number;
}

const W = 1.0;
const H = 0.42;
const LAYER_GAP = 0.02;
const LID_SEGS = 48;
/** D36: soft shadow plate offset under each paper sheet. */
const SHADOW_OFFSET = [0.014, -0.018, -0.004] as const;

interface Ctx {
  readonly palette: PaperEyePalette;
  readonly grain: THREE.Texture | null;
  readonly shadowMat: THREE.MeshBasicMaterial;
}

function paper(ctx: Ctx, color: number): THREE.MeshStandardMaterial {
  return new T.MeshStandardMaterial({
    color,
    roughness: 0.92,
    metalness: color === ctx.palette.gold ? 0.25 : 0,
    side: T.DoubleSide,
    map: ctx.grain,
  });
}

function almondShape(sx = 1, sy = 1, up = 1, down = 1, skew = 0): THREE.Shape {
  const s = new T.Shape();
  s.moveTo(-W * sx, 0);
  s.quadraticCurveTo(skew, H * 2 * sy * up, W * sx, 0);
  s.quadraticCurveTo(-skew, -H * 2 * sy * down, -W * sx, 0);
  return s;
}

const arc = (x: number, h: number): number => h * (1 - (x / W) ** 2);

function lidStrip(ctx: Ctx, name: string, color: number, dir: number, outerH: number, innerH: number): THREE.Mesh {
  const pos = new Float32Array((LID_SEGS + 1) * 2 * 3);
  const uv = new Float32Array((LID_SEGS + 1) * 2 * 2);
  const idx: number[] = [];
  for (let i = 0; i <= LID_SEGS; i++) {
    const x = -W + (2 * W * i) / LID_SEGS;
    pos.set([x, dir * arc(x, outerH), 0], i * 6);
    pos.set([x, dir * arc(x, innerH), 0], i * 6 + 3);
    uv.set([x, dir * arc(x, outerH), x, dir * arc(x, innerH)], i * 4);
    if (i < LID_SEGS) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new T.Mesh(g, paper(ctx, color));
  m.name = name;
  m.userData = { dir, outerH, openInnerH: innerH };
  return m;
}

function morphStrip(m: THREE.Mesh, open: number): void {
  const { dir, openInnerH } = m.userData as { dir: number; openInnerH: number };
  const closedH = -0.01;
  const h = closedH + (openInnerH - closedH) * open;
  const p = m.geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i <= LID_SEGS; i++) {
    p.setY(i * 2 + 1, dir * arc(p.getX(i * 2 + 1), Math.max(h, closedH)));
  }
  p.needsUpdate = true;
}

function petalShape(len: number, wid: number): THREE.Shape {
  const s = new T.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(wid, len * 0.25, wid * 0.9, len * 0.85, 0, len);
  s.bezierCurveTo(-wid * 0.9, len * 0.85, -wid, len * 0.25, 0, 0);
  return s;
}

interface RingOpts {
  name: string; count: number; radius: number; len: number; wid: number; colors: number[]; twist: number;
}

function petalRing(ctx: Ctx, o: RingOpts): THREE.Group {
  const ring = new T.Group();
  ring.name = o.name;
  const geo = new T.ShapeGeometry(petalShape(o.len, o.wid), 6);
  const pa = geo.attributes.position as THREE.BufferAttribute;
  const col = new Float32Array(pa.count * 3);
  for (let v = 0; v < pa.count; v++) {
    const k = 0.62 + 0.38 * (pa.getY(v) / o.len);
    col.set([k, k, k], v * 3);
  }
  geo.setAttribute('color', new T.BufferAttribute(col, 3));
  const mats = o.colors.map((c) => {
    const m = paper(ctx, c);
    m.vertexColors = true;
    return m;
  });
  for (let i = 0; i < o.count; i++) {
    const a = (i / o.count) * Math.PI * 2;
    const pivot = new T.Group();
    pivot.position.set(Math.cos(a) * o.radius, Math.sin(a) * o.radius, i * 0.0004);
    pivot.rotation.z = a - Math.PI / 2 + o.twist;
    pivot.add(new T.Mesh(geo, mats[i % mats.length]));
    ring.add(pivot);
  }
  ring.userData.petals = ring.children;
  return ring;
}

/** Adds a soft dark plate under a sheet so stacked layers read as separate paper (D36). */
function withShadow(ctx: Ctx, m: THREE.Mesh): THREE.Group {
  const g = new T.Group();
  g.name = m.name;
  const s = new T.Mesh(m.geometry, ctx.shadowMat);
  s.position.set(...SHADOW_OFFSET);
  s.renderOrder = -1;
  g.add(s, m);
  return g;
}

export function createPaperEyeModel(palette: PaperEyePalette, grain: THREE.Texture | null = null): THREE.Group {
  const ctx: Ctx = {
    palette,
    grain,
    shadowMat: new T.MeshBasicMaterial({ color: palette.ink, transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide }),
  };
  const root = new T.Group();
  root.name = 'paperEye';
  const layers: Record<string, THREE.Object3D> = {};
  const add = <T extends THREE.Object3D>(obj: T, z: number): T => {
    obj.position.z = z;
    obj.userData.restZ = z;
    root.add(obj);
    layers[obj.name] = obj;
    return obj;
  };
  const mesh = (geo: THREE.BufferGeometry, color: number, name: string): THREE.Mesh => {
    const m = new T.Mesh(geo, paper(ctx, color));
    m.name = name;
    return m;
  };

  const leaf = new T.Group();
  leaf.name = 'outerLeaf';
  const leafSheets: Array<[number, number, number, number, number, number]> = [
    [palette.forest, 1.0, 1.1, 1.0, 1.0, 0.0],
    [palette.forestMid, 0.99, 1.04, 0.96, 1.02, 0.12],
    [palette.leaf, 0.97, 0.98, 1.0, 0.94, -0.14],
  ];
  leafSheets.forEach(([c, sx, sy, up, down, skew], i) => {
    const m = withShadow(ctx, mesh(new T.ShapeGeometry(almondShape(sx, sy, up, down, skew), 32), c, `outerLeaf-${i}`));
    m.position.z = i * 0.005;
    leaf.add(m);
  });
  add(leaf, 0);
  add(withShadow(ctx, mesh(new T.ShapeGeometry(almondShape(0.94, 0.9), 32), palette.cream, 'sclera')), LAYER_GAP);

  const irisR = 0.43;
  add(withShadow(ctx, mesh(new T.CircleGeometry(irisR, 64), palette.forest, 'irisBase')), LAYER_GAP * 2);
  add(withShadow(ctx, mesh(new T.RingGeometry(irisR, irisR + 0.028, 72), palette.gold, 'goldRim')), LAYER_GAP * 3);

  const outer = new T.Group();
  outer.name = 'irisOuterPetals';
  const tierA = petalRing(ctx, { name: 'tierA', count: 30, radius: 0.15, len: 0.26, wid: 0.07,
    colors: [palette.leaf, palette.forest, palette.leaf], twist: 0.6 });
  const tierB = petalRing(ctx, { name: 'tierB', count: 30, radius: 0.14, len: 0.29, wid: 0.06,
    colors: [palette.sage], twist: 0.6 });
  tierB.rotation.z = Math.PI / 30;
  tierB.position.z = -0.006;
  outer.add(tierA, tierB);
  outer.userData.petals = [...tierA.children, ...tierB.children];
  add(outer, LAYER_GAP * 4);

  add(petalRing(ctx, { name: 'irisInnerPetals', count: 28, radius: 0.105, len: 0.1, wid: 0.026,
    colors: [palette.gold], twist: 0 }), LAYER_GAP * 5);

  add(withShadow(ctx, mesh(new T.CircleGeometry(0.11, 40), palette.ink, 'pupil')), LAYER_GAP * 6);

  const mkLid = (top: boolean): THREE.Group => {
    const d = top ? 1 : -1;
    const g = new T.Group();
    g.name = top ? 'upperLid' : 'lowerLid';
    const bands = [
      lidStrip(ctx, `${g.name}-forest`, palette.forest, d, H * 1.1, H * 0.86),
      lidStrip(ctx, `${g.name}-gold`, palette.gold, d, H * 0.9, H * 0.8),
      lidStrip(ctx, `${g.name}-sage`, palette.sage, d, H * 0.82, H * 0.74),
    ];
    bands.forEach((b, i) => {
      b.position.z = i * 0.004;
      g.add(b);
    });
    g.userData.bands = bands;
    return g;
  };
  add(mkLid(true), LAYER_GAP * 7);
  add(mkLid(false), LAYER_GAP * 7 + 0.002);

  root.userData.layers = layers;
  root.userData.order = ['outerLeaf', 'sclera', 'irisBase', 'goldRim', 'irisOuterPetals', 'irisInnerPetals', 'pupil', 'upperLid', 'lowerLid'];
  root.userData.shadowMat = ctx.shadowMat;
  return root;
}

type Layers = Record<string, THREE.Object3D>;
const layersOf = (eye: THREE.Object3D): Layers => eye.userData.layers as Layers;

/** t in [0,1]: 0 = exploded along Z, 1 = assembled card. */
export function setAssembly(eye: THREE.Object3D, t: number, spread = 0.6): void {
  const order = eye.userData.order as string[];
  order.forEach((n, i) => {
    const o = layersOf(eye)[n];
    o.position.z = (o.userData.restZ as number) + (1 - t) * spread * (i + 1) / order.length;
  });
}

/** open in [0,1]: inner lid edges morph from the centre line (closed) to rest (open), sage first. */
export function setLidOpen(eye: THREE.Object3D, open: number): void {
  for (const n of ['upperLid', 'lowerLid']) {
    (layersOf(eye)[n].userData.bands as THREE.Mesh[]).forEach((b, i) => {
      morphStrip(b, T.MathUtils.clamp(open * 1.3 - (2 - i) * 0.15, 0, 1));
    });
  }
}

/** unfurl in [0,1]: petals grow from their base and swirl open, staggered around the ring. */
export function setIrisUnfurl(eye: THREE.Object3D, unfurl: number): void {
  for (const ringName of ['irisOuterPetals', 'irisInnerPetals']) {
    const petals = layersOf(eye)[ringName].userData.petals as THREE.Object3D[];
    petals.forEach((p, i) => {
      const local = T.MathUtils.clamp(unfurl * 1.4 - (i / petals.length) * 0.4, 0, 1);
      const k = 0.001 + 0.999 * local;
      p.scale.set(k, k, 1);
      if (p.userData.baseRz === undefined) p.userData.baseRz = p.rotation.z;
      p.rotation.z = (p.userData.baseRz as number) + (1 - local) * 0.8;
    });
  }
}

export function triangleCount(obj: THREE.Object3D): number {
  let n = 0;
  obj.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) {
      const g = m.geometry;
      n += (g.index ? g.index.count : g.attributes.position.count) / 3;
    }
  });
  return n;
}
