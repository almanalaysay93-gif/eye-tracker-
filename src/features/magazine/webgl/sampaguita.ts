// The website and the HyperFrames composition seek the same deterministic rig.
export async function makeJasmine(canvas: HTMLCanvasElement) {
  const T = await import('three');
  const css = getComputedStyle(document.documentElement);
  const ink = (key: string) => new T.Color(css.getPropertyValue('--color-' + key).trim());
  const green = ink('ink-deep');
  const sage = ink('ink-deep-mid');
  const gold = ink('accent-gold-decorative');
  const white = ink('surface-white');
  const cream = ink('paper-cream');
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(0, 1, 1, 0, 1, 2000);
  camera.position.z = 1000;
  const sun = new T.DirectionalLight(white, 2);
  sun.position.set(-3, 6, 5);
  scene.add(sun, new T.HemisphereLight(white, cream, 1.85));
  let seed = 4169;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const root = new T.Group();
  const parts: { node: InstanceType<typeof T.Object3D>; color: InstanceType<typeof T.Color> }[] = [];
  const pose: ((phase: number) => void)[] = [];
  type Node = InstanceType<typeof T.Object3D>;
  let mirror = 1;
  function joint(parent: Node, x: number, y: number, z: number, angle = 0) {
    const node = new T.Object3D();
    node.position.set(x * mirror, y, z);
    node.rotation.z = angle * mirror;
    parent.add(node);
    return node;
  }
  function oval(parent: Node, x: number, y: number, z: number, w: number, h: number,
    depth: number, color: InstanceType<typeof T.Color>, angle = 0) {
    const node = joint(parent, x, y, z, angle);
    node.scale.set(w, h, depth);
    parts.push({ node, color });
    return node;
  }
  function flower(parent: Node, size: number, bud: boolean) {
    const offset = random() * 6;
    const head = joint(parent, 0, 0, 6, offset);
    head.rotation.x = random() * 0.7;
    if (bud) {
      oval(head, 0, 7, 0, 5, 12, 5, cream);
      oval(head, 0, -2, 0, 5, 6, 5, sage);
      return;
    }
    for (let i = 0; i < 8; i++) {
      const petal = joint(head, 0, 0, i % 2, i * Math.PI / 4);
      oval(petal, 1, 11, 0, 6.8, 12 + random() * 2, 2.6, i % 2 ? white : cream, -0.14);
      pose.push(t => { petal.rotation.x = 0.14 + 0.35 * (1 - Math.cos(t + offset + i * 0.06)); });
    }
    oval(head, 0, 0, 4, 4.3, 4.3, 3, gold);
    head.scale.setScalar(size * 1.38);
  }
  function shoot(base: Node, n: number, angle: number, scale: number, fork: boolean) {
    let parent = joint(base, 0, 0, 0, angle);
    parent.scale.setScalar(scale);
    const direction = mirror;
    const offset = random() * 6;
    for (let i = 0; i < n; i++) {
      const bend = (random() - 0.5) * 0.36;
      const stem = joint(parent, 0, 0, 0);
      const len = 31 + random() * 15;
      const radius = 1.3 + (n - i) * 0.24;
      oval(stem, 0, len / 2, 0, radius, len * 0.57, radius, green);
      pose.push(t => { stem.rotation.z = direction * bend + Math.sin(t + offset - i * 0.48) * 0.083; });
      parent = joint(stem, 0, len, 0);
      for (const sign of [-1, 1]) {
        const leaf = joint(parent, 0, 0, 0, sign * (0.64 + random() * 0.76));
        const length = 14 + random() * 12;
        const tilt = random() - 0.5;
        oval(leaf, 0, length, 0, length * 0.46, length, 3, sign > 0 ? green : sage);
        oval(leaf, 0, length, 2.9, 0.65, length * 0.86, 0.35, sage.clone().lerp(cream, 0.3));
        pose.push(t => { leaf.rotation.y = tilt + 0.43 * Math.sin(t + offset - i * 0.56 + sign); });
      }
      if (fork && i % 2 === 0 && i < n - 1) {
        shoot(parent, 2, (i % 4 ? 1 : -1) * (0.75 + random() * 0.45), 0.82, false);
      }
    }
    flower(parent, 1.14, false);
    flower(joint(parent, 22, -19, 0, -0.6), 1, true);
    if (fork) flower(joint(parent, -30, -24, 4), 0.84, false);
  }
  for (const side of [-1, 1]) {
    mirror = -side;
    for (const [i, y] of (side < 0 ? [0.81, 0.06] : [0.84, 0.27]).entries()) {
      const branch = joint(root, 0, 0, 0);
      shoot(branch, 6, i ? -0.63 : -2.04, 1, true);
      shoot(branch, 4, i ? -1.34 : -2.94, 0.85, true);
      pose.push(t => {
        const w = camera.right;
        const h = camera.top;
        const scale = Math.min(w / (w < 768 ? 740 : 1070), h / 600, 1.7);
        branch.position.set(side < 0 ? -8 : w + 8, h * y + Math.sin(t * 0.5 + side) * 18, 0);
        branch.scale.set(scale, scale, scale);
        branch.rotation.y = Math.sin(t + i) * 0.13;
      });
    }
  }
  const geometry = new T.SphereGeometry(1, 10, 7);
  const material = new T.MeshLambertMaterial({ side: T.DoubleSide });
  const batch = new T.InstancedMesh(geometry, material, parts.length);
  batch.frustumCulled = false;
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
  parts.forEach(({ color }, i) => batch.setColorAt(i, color));
  scene.add(batch);
  function draw(phase: number) {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    if (camera.right !== w || camera.top !== h) {
      renderer.setSize(w, h, false);
      camera.right = w;
      camera.top = h;
      camera.updateProjectionMatrix();
    }
    pose.forEach(update => update(phase));
    root.updateMatrixWorld();
    parts.forEach(({ node }, i) => batch.setMatrixAt(i, node.matrixWorld));
    batch.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
  }
  return { draw, dispose() {
    batch.dispose();
    geometry.dispose();
    material.dispose();
    renderer.dispose();
  } };
}
