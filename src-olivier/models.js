// src-olivier/models.js — Lightweight GLTFLoader manager for real CC0 Kenney 3D models.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const loader = new GLTFLoader();
const cache = new Map();

export function loadGlb(kit, name, targetHeight = 1.0) {
  const key = `${kit}/${name}:${targetHeight}`;
  if (cache.has(key)) {
    return Promise.resolve(cache.get(key).clone(true));
  }
  return new Promise((resolve) => {
    loader.load(
      `./models/${kit}/${name}.glb`,
      (gltf) => {
        const root = gltf.scene;
        // Center X/Z and place bottom on Y=0, scaled cleanly to targetHeight
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.x, size.y, size.z, 0.001);
        const s = targetHeight / maxDim;
        root.scale.setScalar(s);
        root.position.set(-center.x * s, -box.min.y * s, -center.z * s);

        root.traverse((obj) => {
          if (obj.isMesh && obj.material) {
            obj.castShadow = false;
            obj.receiveShadow = true;
          }
        });

        const wrap = new THREE.Group();
        wrap.add(root);
        cache.set(key, wrap);
        resolve(wrap.clone(true));
      },
      undefined,
      () => resolve(null)
    );
  });
}

// Upgrade our background kitchen scene with real artist-sculpted CC0 Kenney GLB models!
export async function populateKenneyDecor(scene, env) {
  env.presents = [];
  const jobs = [
    loadGlb('holiday', 'tree-decorated', 3.7).then((m) => {
      if (!m) return;
      m.position.set(2.05, -0.18, -3.45);
      m.rotation.y = -0.35;
      scene.add(m);
      env.kenneyTree = m;
      if (env.treeGroup) env.treeGroup.visible = false;
    }),
    loadGlb('holiday', 'wreath-decorated', 1.25).then((m) => {
      if (!m) return;
      m.position.set(-0.5, 2.55, -4.18);
      scene.add(m);
    }),
    loadGlb('holiday', 'nutcracker', 1.55).then((m) => {
      if (!m) return;
      m.position.set(-2.15, -0.18, -2.55);
      m.rotation.y = 0.42;
      scene.add(m);
      env.nutcracker = m;
    }),
    loadGlb('holiday', 'snowman-hat', 0.92).then((m) => {
      if (!m) return;
      // Stand the snowman cleanly on the snowy horizon behind the frosted window glass!
      m.position.set(-1.12, 1.06, -4.64);
      m.rotation.y = 0.25;
      scene.add(m);
      env.snowman = m;
    }),
    loadGlb('pets', 'animal-cat', 0.72).then((m) => {
      if (!m) return;
      // Cute real sculpted Kenney CC0 cat Barsik sitting neatly on left side of the table!
      m.position.set(-1.52, -0.18, -0.14);
      m.rotation.y = 0.82;
      scene.add(m);
      env.kenneyCat = m;
    }),
    loadGlb('holiday', 'present-a-cube', 0.65).then((m) => {
      if (!m) return;
      m.position.set(1.25, -0.18, -2.35);
      m.rotation.y = -0.4;
      scene.add(m);
      env.presents.push(m);
    }),
    loadGlb('holiday', 'present-b-round', 0.55).then((m) => {
      if (!m) return;
      m.position.set(2.05, -0.18, -1.95);
      m.rotation.y = 0.2;
      scene.add(m);
      env.presents.push(m);
    }),
    loadGlb('food', 'plate', 0.14).then((m) => {
      if (!m) return;
      m.scale.setScalar(1.35);
      m.position.set(-1.55, -0.18, -1.65);
      scene.add(m);
      loadGlb('food', 'orange', 0.36).then((o) => {
        if (!o) return;
        o.position.set(-1.62, -0.09, -1.62);
        const o2 = o.clone(true);
        o2.position.set(-1.38, -0.09, -1.72);
        scene.add(o, o2);
        if (env.mandarin) env.mandarin.visible = false;
      });
    }),
    loadGlb('holiday', 'lights-colored', 0.5).then((m) => {
      if (!m) return;
      m.scale.setScalar(2.4);
      m.position.set(-0.5, 3.25, -4.15);
      scene.add(m);
    }),
  ];
  await Promise.all(jobs);
}

// Replace title preview carousel items with real sculpted Kenney CC0 GLB food models
export async function populateKenneyCarousel(carousel) {
  const specs = [
    { kit: 'food', name: 'carrot', h: 0.58 },
    { kit: 'food', name: 'meat-sausage', h: 0.52 },
    { kit: 'food', name: 'egg', h: 0.44 },
    { kit: 'food', name: 'beet', h: 0.52 },
    { kit: 'food', name: 'fish', h: 0.58 },
  ];
  const models = await Promise.all(specs.map((s) => loadGlb(s.kit, s.name, s.h)));
  if (models.every((m) => !m)) return;
  while (carousel.children.length > 0) carousel.remove(carousel.children[0]);
  models.forEach((m, i) => {
    if (!m) return;
    const ang = (i / specs.length) * Math.PI * 2;
    m.position.set(Math.cos(ang) * 1.15, Math.sin(i * 1.3) * 0.14, Math.sin(ang) * 1.15);
    carousel.add(m);
  });
}
