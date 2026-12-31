// src-olivier/meshes.js — Sculpted 3D procedural props, ingredients & festive scene for Тазик Оливье 3D.

import * as THREE from 'three';
import {
  createBeetCutTexture,
  createBeetSkinTexture,
  createCarrotCutTexture,
  createCarrotSkinTexture,
  createContactShadowTexture,
  createDarkTableTexture,
  createEggShellTexture,
  createFlameTexture,
  createFrostedGlassTexture,
  createGraterTexture,
  createHerringCutTexture,
  createHerringSkinTexture,
  createMayoPackTexture,
  createOakBoardTexture,
  createPeaCanLabelTexture,
  createPickleCutTexture,
  createPickleSkinTexture,
  createPotatoCutTexture,
  createPotatoSkinTexture,
  createSausageCutTexture,
  createSausageSkinTexture,
  createSnowflakeTexture,
  createSoftGlowTexture,
  createSteamTexture,
} from './textures.js';

let cachedTextures = null;
export function getTextures() {
  if (!cachedTextures) {
    cachedTextures = {
      oak: createOakBoardTexture(),
      table: createDarkTableTexture(),
      peaLabel: createPeaCanLabelTexture(),
      mayoPack: createMayoPackTexture(),
      sausageCut: createSausageCutTexture(),
      sausageSkin: createSausageSkinTexture(),
      potatoSkin: createPotatoSkinTexture(),
      potatoCut: createPotatoCutTexture(),
      carrotSkin: createCarrotSkinTexture(),
      carrotCut: createCarrotCutTexture(),
      pickleSkin: createPickleSkinTexture(),
      pickleCut: createPickleCutTexture(),
      herringSkin: createHerringSkinTexture(),
      herringCut: createHerringCutTexture(),
      beetSkin: createBeetSkinTexture(),
      beetCut: createBeetCutTexture(),
      grater: createGraterTexture(),
      eggShell: createEggShellTexture(),
      snow: createSnowflakeTexture(),
      steam: createSteamTexture(),
      glow: createSoftGlowTexture(),
      ao: createContactShadowTexture(),
      frost: createFrostedGlassTexture(),
      flame: createFlameTexture(),
    };
  }
  return cachedTextures;
}

export function buildKitchenEnvironment(scene) {
  const tex = getTextures();
  const envGroup = new THREE.Group();

  // Holiday table surface
  const tableGeo = new THREE.BoxGeometry(18, 0.6, 12);
  const tableMat = new THREE.MeshStandardMaterial({
    map: tex.table,
    roughness: 0.72,
    metalness: 0.05,
  });
  const table = new THREE.Mesh(tableGeo, tableMat);
  table.position.set(0, -0.48, -0.6);
  table.receiveShadow = true;
  envGroup.add(table);

  // Oak butcher-block cutting board (foreground station)
  const boardGroup = new THREE.Group();
  const boardGeo = new THREE.BoxGeometry(3.7, 0.26, 2.55);
  const boardMat = new THREE.MeshStandardMaterial({
    map: tex.oak,
    roughness: 0.52,
    metalness: 0.04,
  });
  const boardMesh = new THREE.Mesh(boardGeo, boardMat);
  boardMesh.castShadow = true;
  boardMesh.receiveShadow = true;
  boardGroup.add(boardMesh);

  // Chamfered brass side handles on the oak board
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd9a441,
    metalness: 0.82,
    roughness: 0.26,
  });
  [-1.9, 1.9].forEach((x) => {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.9, 12), brassMat);
    handle.rotation.x = Math.PI / 2;
    handle.position.set(x, 0.02, 0);
    boardGroup.add(handle);
  });

  boardGroup.position.set(0, -0.05, 1.45);
  envGroup.add(boardGroup);

  // Festive New Year spruce branch + ornaments + mandarin in back-left corner
  const decorGroup = new THREE.Group();
  decorGroup.position.set(-2.65, 0.0, -1.75);

  const branchStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.08, 2.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x4e342e, roughness: 0.9 })
  );
  branchStem.rotation.z = Math.PI / 2.3;
  branchStem.rotation.y = 0.35;
  decorGroup.add(branchStem);

  const needleMat = new THREE.MeshStandardMaterial({ color: 0x1d5c38, roughness: 0.65 });
  for (let i = 0; i < 26; i++) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.68, 7), needleMat);
    const t = (i / 25) * 1.9 - 0.95;
    cone.position.set(t * 0.85, 0.14 + Math.abs(Math.sin(i)) * 0.12, (i % 2 === 0 ? 1 : -1) * 0.18 + t * 0.25);
    cone.rotation.z = -0.8 + (i % 3) * 0.25;
    cone.rotation.x = (i % 2 === 0 ? 0.5 : -0.5);
    cone.castShadow = true;
    decorGroup.add(cone);
  }

  // Glossy Christmas baubles
  const redBauble = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 20, 20),
    new THREE.MeshPhysicalMaterial({ color: 0xe84855, metalness: 0.55, roughness: 0.14, clearcoat: 1 })
  );
  redBauble.position.set(0.45, 0.24, 0.38);
  redBauble.castShadow = true;
  decorGroup.add(redBauble);

  const goldBauble = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 20, 20),
    new THREE.MeshPhysicalMaterial({ color: 0xf6c453, metalness: 0.78, roughness: 0.16, clearcoat: 1 })
  );
  goldBauble.position.set(-0.25, 0.2, 0.48);
  goldBauble.castShadow = true;
  decorGroup.add(goldBauble);

  // Cozy New Year Mandarin on table
  const mandarin = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 18, 16),
    new THREE.MeshStandardMaterial({ color: 0xff7a18, roughness: 0.42 })
  );
  mandarin.scale.set(1.08, 0.88, 1.08);
  mandarin.position.set(1.05, 0.16, 0.35);
  mandarin.castShadow = true;
  decorGroup.add(mandarin);

  envGroup.add(decorGroup);

  // Warm fairy-light garland arcing HIGHER so it never cuts across the bonfire or snowman!
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.8, 3.05, -3.5),
    new THREE.Vector3(-2.2, 2.58, -3.3),
    new THREE.Vector3(0.0, 2.82, -3.4),
    new THREE.Vector3(2.3, 2.52, -3.3),
    new THREE.Vector3(4.8, 3.0, -3.5),
  ]);
  const wire = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 40, 0.018, 6, false),
    new THREE.MeshBasicMaterial({ color: 0x16222f })
  );
  envGroup.add(wire);

  const bulbColors = [0xf6c453, 0xe84855, 0x6bcb77, 0xff9f43, 0x70c1ff];
  const bulbs = [];
  for (let i = 0; i <= 12; i++) {
    const pt = curve.getPoint(i / 12);
    const col = bulbColors[i % bulbColors.length];
    const mat = new THREE.MeshBasicMaterial({ color: col });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), mat);
    bulb.position.copy(pt).add(new THREE.Vector3(0, -0.08, 0));
    envGroup.add(bulb);

    // Zero-cost soft glow halo sprite (replaces expensive Bloom pass!)
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: tex.glow,
        color: col,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    halo.scale.set(0.55, 0.55, 1);
    halo.position.copy(bulb.position);
    envGroup.add(halo);
    bulbs.push({ mesh: bulb, halo, baseColor: new THREE.Color(col), phase: i * 0.8 });
  }

  // --- Cozy Warm Wooden Kitchen Wall (contrasts sharply with cool blue winter window!) ---
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x3a231c, roughness: 0.88 });
  const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(6.5, 8.0, 0.3), wallMat);
  wallLeft.position.set(-5.7, 2.2, -4.55);
  const wallRight = new THREE.Mesh(new THREE.BoxGeometry(6.5, 8.0, 0.3), wallMat);
  wallRight.position.set(4.7, 2.2, -4.55);
  const wallBottom = new THREE.Mesh(new THREE.BoxGeometry(16, 2.2, 0.3), wallMat);
  wallBottom.position.set(0, -0.45, -4.55);
  const wallTop = new THREE.Mesh(new THREE.BoxGeometry(16, 2.5, 0.3), wallMat);
  wallTop.position.set(0, 4.9, -4.55);
  // Warm wainscoting dado trim along the wall
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x5c3626, roughness: 0.72 });
  const trim = new THREE.Mesh(new THREE.BoxGeometry(16, 0.14, 0.38), trimMat);
  trim.position.set(0, 0.56, -4.5);
  envGroup.add(wallLeft, wallRight, wallBottom, wallTop, trim);

  // --- Cozy Winter Window Frame (distinct bright twilight blue sky + outdoor bonfire!) ---
  const winGroup = new THREE.Group();
  winGroup.position.set(-0.5, 2.15, -4.4);
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x6b412e, roughness: 0.74 });
  const skyPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(3.85, 3.05),
    new THREE.MeshBasicMaterial({ color: 0x1b3a6e })
  );
  skyPlane.position.z = -0.35;
  winGroup.add(skyPlane);

  // Flat snowy horizon strictly BEHIND the window glass (never bulges into kitchen!)
  const snowHill = new THREE.Mesh(
    new THREE.PlaneGeometry(3.86, 1.05),
    new THREE.MeshBasicMaterial({ color: 0xdceaff })
  );
  snowHill.position.set(0, -1.04, -0.31);
  winGroup.add(snowHill);

  // Warm crackling outdoor bonfire seated squarely ON the snow horizon!
  const bonfire = new THREE.Group();
  bonfire.position.set(0.62, -1.06, -0.24);
  bonfire.scale.setScalar(0.84);

  // Soft dark snow contact shadow + warm firelight pool on the snow
  const fireShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.34),
    new THREE.MeshBasicMaterial({ map: tex.ao, transparent: true, opacity: 0.45, depthWrite: false })
  );
  fireShadow.position.set(0, 0.02, -0.02);
  bonfire.add(fireShadow);

  const snowPool = new THREE.Mesh(
    new THREE.PlaneGeometry(1.55, 0.72),
    new THREE.MeshBasicMaterial({ map: tex.glow, color: 0xffa040, transparent: true, opacity: 0.38, depthWrite: false })
  );
  snowPool.position.set(0, 0.06, -0.01);
  bonfire.add(snowPool);

  const logMat = new THREE.MeshBasicMaterial({ color: 0x452815 });
  [-0.3, 0.3].forEach((rot) => {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.072, 0.68, 7), logMat);
    log.rotation.z = Math.PI / 2 + rot;
    log.position.y = 0.09;
    bonfire.add(log);
  });

  // Use NormalBlending over bright snow so flames stay rich orange/gold instead of blowing out white!
  const flameTongues = [];
  const tongueConfigs = [
    { x: 0.0, y: 0.4, w: 0.52, h: 0.82, speed: 12.5, phase: 0.0, op: 0.96, tint: 0xff7a1a },
    { x: -0.14, y: 0.32, w: 0.34, h: 0.56, speed: 15.2, phase: 1.4, op: 0.9, tint: 0xff5a0d },
    { x: 0.14, y: 0.33, w: 0.35, h: 0.58, speed: 14.1, phase: 2.7, op: 0.9, tint: 0xff6212 },
    { x: -0.04, y: 0.31, w: 0.27, h: 0.48, speed: 18.0, phase: 4.1, op: 0.94, tint: 0xffc83b },
    { x: 0.04, y: 0.26, w: 0.22, h: 0.36, speed: 16.5, phase: 5.2, op: 0.95, tint: 0xffe885 },
  ];
  tongueConfigs.forEach((tc) => {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: tex.flame,
        color: tc.tint,
        transparent: true,
        opacity: tc.op,
        depthWrite: false,
      })
    );
    sp.position.set(tc.x, tc.y, 0.01);
    sp.scale.set(tc.w, tc.h, 1);
    bonfire.add(sp);
    flameTongues.push({ sprite: sp, ...tc });
  });

  const embers = [];
  for (let i = 0; i < 6; i++) {
    const em = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: tex.glow,
        color: i % 2 === 0 ? 0xffc43d : 0xff6b1a,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      })
    );
    em.scale.set(0.08, 0.08, 1);
    bonfire.add(em);
    embers.push({ sprite: em, phase: i / 6, xOff: (Math.random() - 0.5) * 0.34 });
  }

  const fireGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tex.glow,
      color: 0xff8c2b,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    })
  );
  fireGlow.scale.set(1.55, 1.35, 1);
  fireGlow.position.y = 0.32;
  bonfire.add(fireGlow);
  winGroup.add(bonfire);

  // Subtle shadow directly under the outdoor snowman on the snow line
  const snowShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.75, 0.26),
    new THREE.MeshBasicMaterial({ map: tex.ao, transparent: true, opacity: 0.42, depthWrite: false })
  );
  snowShadow.position.set(-0.62, -1.08, -0.26);
  winGroup.add(snowShadow);

  // Subtle moon glow behind window pane
  const moonGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tex.glow,
      color: 0xdbeeff,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    })
  );
  moonGlow.scale.set(1.8, 1.8, 1);
  moonGlow.position.set(-0.9, 0.82, -0.25);
  winGroup.add(moonGlow);
  // Outer wooden frames + crossbars + sill
  const hBar = new THREE.BoxGeometry(4.05, 0.14, 0.16);
  const vBar = new THREE.BoxGeometry(0.14, 3.15, 0.16);
  [1.52, -1.52].forEach((y) => {
    const b = new THREE.Mesh(hBar, frameMat);
    b.position.y = y;
    winGroup.add(b);
  });
  [-1.96, 1.96].forEach((x) => {
    const b = new THREE.Mesh(vBar, frameMat);
    b.position.x = x;
    winGroup.add(b);
  });
  const midV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.0, 0.1), frameMat);
  const midH = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.08, 0.1), frameMat);
  midH.position.y = 0.15;
  const sill = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.16, 0.36), frameMat);
  sill.position.set(0, -1.58, 0.1);
  // Frosted/fogged glass pane with live drawable condensation canvas!
  const frostTex = tex.frost;
  const frostCanvas = frostTex.image;
  const frostCtx = frostCanvas.getContext('2d');
  const glassPane = new THREE.Mesh(
    new THREE.PlaneGeometry(3.86, 3.04),
    new THREE.MeshBasicMaterial({
      map: frostTex,
      transparent: true,
      depthWrite: false,
    })
  );
  glassPane.position.z = -0.02;
  glassPane.renderOrder = 2;
  winGroup.add(glassPane, midV, midH, sill);
  envGroup.add(winGroup);

  // --- Decorated 3D New Year Pine Tree (back-right, framed for 390px mobile!) ---
  const treeGroup = new THREE.Group();
  treeGroup.position.set(1.85, -0.18, -3.55);
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.22, 0.9, 10),
    new THREE.MeshStandardMaterial({ color: 0x4e3222, roughness: 0.9 })
  );
  trunk.position.y = 0.45;
  treeGroup.add(trunk);

  const treeLeafMat = new THREE.MeshStandardMaterial({ color: 0x175230, roughness: 0.72 });
  const tiers = [
    { r: 1.35, h: 1.55, y: 1.35 },
    { r: 1.05, h: 1.4, y: 2.15 },
    { r: 0.72, h: 1.15, y: 2.88 },
  ];
  tiers.forEach((tr) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(tr.r, tr.h, 12), treeLeafMat);
    cone.position.y = tr.y;
    cone.castShadow = true;
    treeGroup.add(cone);
  });

  // Glowing golden star on top of tree (with lightweight sprite halo)
  const starMat = new THREE.MeshBasicMaterial({ color: 0xffe07d });
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), starMat);
  star.position.y = 3.62;
  star.scale.set(1, 1.15, 0.55);
  treeGroup.add(star);
  const starHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tex.glow,
      color: 0xf6c453,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  starHalo.scale.set(1.15, 1.15, 1);
  starHalo.position.y = 3.62;
  treeGroup.add(starHalo);

  // Tiny twinkling ornaments on tree
  const treeOrbColors = [0xf6c453, 0xe84855, 0x70c1ff, 0xfff9ec];
  for (let i = 0; i < 14; i++) {
    const tierIdx = i % 3;
    const t = tiers[tierIdx];
    const ang = i * 1.9 + tierIdx;
    const rad = t.r * 0.72;
    const col = treeOrbColors[i % treeOrbColors.length];
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 8, 8),
      new THREE.MeshBasicMaterial({ color: col })
    );
    orb.position.set(Math.cos(ang) * rad, t.y - 0.18 + (i % 2) * 0.25, Math.sin(ang) * rad);
    treeGroup.add(orb);
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: tex.glow,
        color: col,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    halo.scale.set(0.38, 0.38, 1);
    halo.position.copy(orb.position);
    treeGroup.add(halo);
    bulbs.push({ mesh: orb, halo, baseColor: new THREE.Color(col), phase: i * 1.1 + 0.5 });
  }
  envGroup.add(treeGroup);

  // --- Interactive Beeswax Candle (left back of table) ---
  const candleGroup = new THREE.Group();
  candleGroup.position.set(-1.58, -0.18, -0.78);
  const holder = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.3, 0.08, 16),
    brassMat
  );
  holder.position.y = 0.04;
  candleGroup.add(holder);

  const wax = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.17, 0.74, 16),
    new THREE.MeshStandardMaterial({ color: 0xfff1cc, roughness: 0.45 })
  );
  wax.position.y = 0.42;
  wax.castShadow = true;
  candleGroup.add(wax);

  const wick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.09, 6),
    new THREE.MeshBasicMaterial({ color: 0x222222 })
  );
  wick.position.y = 0.83;
  candleGroup.add(wick);

  const flame = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tex.flame,
      transparent: true,
      opacity: 0.96,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  flame.position.y = 1.02;
  flame.scale.set(0.22, 0.34, 1);
  candleGroup.add(flame);

  const flameCore = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tex.flame,
      color: 0xfff8d6,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  flameCore.position.y = 0.98;
  flameCore.scale.set(0.11, 0.19, 1);
  candleGroup.add(flameCore);

  const flameHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tex.glow,
      color: 0xff9f38,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  flameHalo.scale.set(0.85, 0.85, 1);
  flameHalo.position.y = 0.98;
  candleGroup.add(flameHalo);

  const candleLight = new THREE.PointLight(0xffb24c, 1.85, 7.0);
  candleLight.position.set(0, 1.1, 0);
  candleGroup.add(candleLight);
  envGroup.add(candleGroup);

  // --- Interactive Champagne Flutes (right back of table) ---
  const flutesGroup = new THREE.Group();
  flutesGroup.position.set(1.62, -0.18, -0.82);
  const fluteGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xeaf6ff,
    transparent: true,
    opacity: 0.42,
    roughness: 0.08,
    metalness: 0.12,
    clearcoat: 1.0,
    side: THREE.DoubleSide,
  });
  const bubblyMat = new THREE.MeshPhysicalMaterial({
    color: 0xf7d87c,
    transparent: true,
    opacity: 0.78,
    roughness: 0.14,
  });
  [
    { x: -0.18, z: 0.08, ry: 0.15 },
    { x: 0.22, z: -0.14, ry: -0.2 },
  ].forEach((cfg) => {
    const f = new THREE.Group();
    f.position.set(cfg.x, 0, cfg.z);
    f.rotation.y = cfg.ry;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.19, 0.03, 16), fluteGlassMat);
    base.position.y = 0.015;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.56, 10), fluteGlassMat);
    stem.position.y = 0.3;
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.065, 0.68, 16, 1, true), fluteGlassMat);
    cup.position.y = 0.92;
    const wine = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.058, 0.44, 14), bubblyMat);
    wine.position.y = 0.8;
    f.add(base, stem, cup, wine);
    flutesGroup.add(f);
  });
  envGroup.add(flutesGroup);

  // --- Warm background bokeh sprites ---
  const bokehGroup = new THREE.Group();
  const bokehCols = [0xf6c453, 0xff9f43, 0xe84855, 0x70c1ff, 0x6bcb77];
  const bokehItems = [];
  for (let i = 0; i < 18; i++) {
    const mat = new THREE.SpriteMaterial({
      map: tex.glow,
      color: bokehCols[i % bokehCols.length],
      transparent: true,
      opacity: 0.16 + Math.random() * 0.14,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sp = new THREE.Sprite(mat);
    sp.position.set(
      (Math.random() - 0.5) * 11,
      0.8 + Math.random() * 4.2,
      -4.8 - Math.random() * 2.5
    );
    const s = 0.45 + Math.random() * 0.65;
    sp.scale.set(s, s, 1);
    bokehGroup.add(sp);
    bokehItems.push({ sprite: sp, baseY: sp.position.y, phase: Math.random() * Math.PI * 2 });
  }
  envGroup.add(bokehGroup);

  // --- Cat Barsik's Glowing Amber Eyes (telegraph peeking from table edge!) ---
  const catEyes = new THREE.Group();
  const eyeMat = new THREE.MeshBasicMaterial({
    color: 0xffd147,
  });
  [-0.13, 0.13].forEach((ex) => {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), eyeMat);
    e.scale.set(1.15, 0.72, 0.5);
    e.position.x = ex;
    const pupil = new THREE.Mesh(
      new THREE.PlaneGeometry(0.022, 0.068),
      new THREE.MeshBasicMaterial({ color: 0x0b0b0b })
    );
    pupil.position.z = 0.032;
    e.add(pupil);
    catEyes.add(e);
  });
  catEyes.visible = false;
  envGroup.add(catEyes);

  // Placeholder sleeping cat group replaced cleanly by Kenney CC0 animal-cat.glb!
  const sleepingCat = new THREE.Group();
  sleepingCat.visible = false;
  const catBody = sleepingCat;
  const catHead = sleepingCat;
  const tailPivot = sleepingCat;
  envGroup.add(sleepingCat);

  scene.add(envGroup);
  return {
    envGroup,
    boardGroup,
    treeGroup,
    bulbs,
    bokehItems,
    mandarin,
    candle: { group: candleGroup, flame, core: flameCore, halo: flameHalo, light: candleLight, lit: true },
    bonfire: { group: bonfire, tongues: flameTongues, embers, glow: fireGlow },
    windowGlass: { mesh: glassPane, canvas: frostCanvas, ctx: frostCtx, tex: frostTex },
    flutesGroup,
    catEyes,
    sleepingCat: { group: sleepingCat, body: catBody, head: catHead, tail: tailPivot },
  };
}

// Faceted Soviet/Grandma's Cut-Crystal Salad Basin (Хрустальный Тазик)
export function createCrystalBowl() {
  const group = new THREE.Group();

  // Lathe profile for bowl wall (non-zero center radius avoids degenerate black pole seam!)
  const pts = [
    new THREE.Vector2(0.02, 0.0),
    new THREE.Vector2(0.86, 0.0),
    new THREE.Vector2(0.95, 0.12),
    new THREE.Vector2(1.42, 0.72),
    new THREE.Vector2(1.62, 1.18),
    new THREE.Vector2(1.52, 1.21),
    new THREE.Vector2(1.31, 0.74),
    new THREE.Vector2(0.82, 0.14),
    new THREE.Vector2(0.02, 0.14),
  ];
  const latheGeo = new THREE.LatheGeometry(pts, 32);
  const crystalMat = new THREE.MeshStandardMaterial({
    color: 0xdff2ff,
    transparent: true,
    opacity: 0.34,
    roughness: 0.12,
    metalness: 0.14,
    flatShading: true,
    side: THREE.FrontSide,
    depthWrite: false,
  });
  const glassMesh = new THREE.Mesh(latheGeo, crystalMat);
  glassMesh.renderOrder = 4;
  group.add(glassMesh);

  // Scalloped sparkling crystal crown rim
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xf4fbff,
    transparent: true,
    opacity: 0.62,
    roughness: 0.14,
    metalness: 0.18,
    flatShading: true,
  });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.57, 0.052, 8, 28), rimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.19;
  group.add(rim);

  // Warm gleaming gold pedestal ring (sits cleanly outside glass base so zero clipping/black notch!)
  const goldBase = new THREE.Mesh(
    new THREE.TorusGeometry(0.94, 0.036, 10, 32),
    new THREE.MeshStandardMaterial({ color: 0xf6c453, metalness: 0.45, roughness: 0.28 })
  );
  goldBase.rotation.x = Math.PI / 2;
  goldBase.position.y = 0.035;
  group.add(goldBase);

  // Inner salad mound base (only revealed while mixing mayo in Stage 4, sized to stay strictly inside tapered glass wall!)
  const moundGeo = new THREE.SphereGeometry(1.12, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5);
  const moundMat = new THREE.MeshStandardMaterial({
    color: 0xe6cfa8,
    roughness: 0.62,
    metalness: 0.02,
  });
  const mound = new THREE.Mesh(moundGeo, moundMat);
  mound.scale.set(0.88, 0.14, 0.88);
  mound.position.y = 0.40;
  mound.visible = false;
  mound.receiveShadow = true;
  group.add(mound);

  // Contact shadow (fake AO) beneath the crystal bowl
  const bowlAO = new THREE.Mesh(
    new THREE.PlaneGeometry(2.55, 2.55),
    new THREE.MeshBasicMaterial({ map: getTextures().ao, transparent: true, opacity: 0.72, depthWrite: false })
  );
  bowlAO.rotation.x = -Math.PI / 2;
  bowlAO.position.y = 0.01;
  group.add(bowlAO);

  group.position.set(0, 0.08, -0.85);
  return { group, glassMesh, mound, moundMat };
}

// 3D Stainless-Steel Box Grater for «Селёдка под шубой»
export function createGrater() {
  const tex = getTextures();
  const group = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5df,
    metalness: 0.72,
    roughness: 0.28,
  });
  const faceMat = new THREE.MeshStandardMaterial({
    map: tex.grater,
    bumpMap: tex.grater,
    bumpScale: 0.025,
    metalness: 0.58,
    roughness: 0.34,
  });
  // Tapered 4-sided box body
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.64, 1.18, 4, 1),
    [faceMat, metalMat, metalMat]
  );
  body.rotation.y = Math.PI / 4;
  body.position.y = 0.6;
  body.castShadow = true;
  group.add(body);

  // Arch handle on top
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.22, 0.04, 8, 16, Math.PI),
    metalMat
  );
  handle.position.y = 1.22;
  group.add(handle);

  // Slight tilt toward camera so grating face is clear
  group.rotation.x = 0.14;
  group.position.set(0, 0.08, 1.48);
  group.visible = false;
  return group;
}

// Flat horizontal layered disks stacked inside crystal bowl for «Селёдка под шубой»
export function createShubaLayers() {
  const defs = [
    { key: 'herring', y: 0.24, rTop: 0.94, rBot: 0.84, h: 0.13, color: 0xd48b94 },
    { key: 'potato', y: 0.38, rTop: 1.06, rBot: 0.95, h: 0.14, color: 0xf2d992 },
    { key: 'carrot', y: 0.53, rTop: 1.17, rBot: 1.07, h: 0.14, color: 0xf07126 },
    { key: 'beet', y: 0.68, rTop: 1.27, rBot: 1.18, h: 0.15, color: 0x9b1846 },
    { key: 'egg', y: 0.82, rTop: 1.33, rBot: 1.27, h: 0.11, color: 0xfff8e7 },
  ];
  const group = new THREE.Group();
  const map = new Map();
  defs.forEach((d) => {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(d.rTop, d.rBot, d.h, 24),
      new THREE.MeshStandardMaterial({ color: d.color, roughness: 0.62 })
    );
    mesh.position.y = d.y;
    mesh.visible = false;
    group.add(mesh);
    map.set(d.key, mesh);
  });
  return { group, map };
}

// Gleaming 3D Chef's Knife
export function createChefKnife() {
  const pivot = new THREE.Group();

  // Blade shape
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(1.45, 0.04);
  shape.quadraticCurveTo(1.15, -0.32, 0.0, -0.36);
  shape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  bladeGeo.translate(-0.7, 0.16, -0.014);

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xeef4fa,
    metalness: 0.9,
    roughness: 0.16,
  });
  const blade = new THREE.Mesh(bladeGeo, bladeMat);
  blade.castShadow = true;
  pivot.add(blade);

  // Brass bolster
  const bolster = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.34, 0.09),
    new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 0.8, roughness: 0.25 })
  );
  bolster.position.set(-0.72, 0.02, 0);
  pivot.add(bolster);

  // Dark walnut riveted handle
  const handle = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.22, 0.11),
    new THREE.MeshStandardMaterial({ color: 0x3b2316, roughness: 0.48 })
  );
  handle.position.set(-1.14, 0.05, 0);
  handle.castShadow = true;
  pivot.add(handle);

  const rivetMat = new THREE.MeshStandardMaterial({ color: 0xf6c453, metalness: 0.9, roughness: 0.2 });
  [-0.92, -1.14, -1.36].forEach((rx) => {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.12, 10), rivetMat);
    r.rotation.x = Math.PI / 2;
    r.position.set(rx, 0.05, 0);
    pivot.add(r);
  });

  // Orient knife so cutting edge faces down along Z/X across the board
  const wrapper = new THREE.Group();
  pivot.rotation.y = Math.PI / 2;
  wrapper.add(pivot);
  return { wrapper, pivot };
}

// Real 3D Spatially-Sliceable Ingredient (26 contiguous tapered cross-section slices!)
// Striking at any world X physically cuts/splits at that exact X and exposes internal flesh!
export function createSliceableIngredient(type) {
  const tex = getTextures();
  const root = new THREE.Group();
  const N = 26;

  let halfLen = 0.78;
  let skinMat;
  let fleshMat;
  let bandMat = null;
  let yolkMat = null;
  let scaleY = 1.0;
  let scaleZ = 1.0;
  let radiusFn = (u) => 0.42 * Math.sqrt(Math.max(0.03, 1 - u * u));
  let zCurveFn = (_u) => 0;
  let yCurveFn = (_u) => 0;

  if (type === 'potato') {
    halfLen = 0.74;
    skinMat = new THREE.MeshStandardMaterial({
      map: tex.potatoSkin,
      bumpMap: tex.potatoSkin,
      bumpScale: 0.032,
      roughness: 0.78,
    });
    fleshMat = new THREE.MeshStandardMaterial({
      map: tex.potatoCut,
      bumpMap: tex.potatoCut,
      bumpScale: 0.014,
      roughness: 0.56,
    });
    scaleY = 0.84;
    scaleZ = 0.96;
    radiusFn = (u) => {
      const base = 0.49 * Math.sqrt(Math.max(0.025, 1 - u * u * 0.96));
      return base * (1 + 0.055 * Math.sin(u * 7.5 + 0.6));
    };
  } else if (type === 'carrot') {
    halfLen = 0.84;
    skinMat = new THREE.MeshStandardMaterial({
      map: tex.carrotSkin,
      bumpMap: tex.carrotSkin,
      bumpScale: 0.028,
      roughness: 0.66,
    });
    fleshMat = new THREE.MeshStandardMaterial({
      map: tex.carrotCut,
      bumpMap: tex.carrotCut,
      bumpScale: 0.015,
      roughness: 0.48,
    });
    radiusFn = (u) => {
      // Tapered from tip (-1) to crown (+1), rounded at very ends
      const tipFade = u < -0.88 ? Math.max(0.25, (u + 1.03) / 0.15) : 1;
      const crownFade = u > 0.9 ? Math.max(0.45, (1.05 - u) / 0.15) : 1;
      return (0.14 + ((u + 1) * 0.5) * 0.23) * tipFade * crownFade;
    };
  } else if (type === 'sausage') {
    halfLen = 0.82;
    skinMat = new THREE.MeshStandardMaterial({
      map: tex.sausageSkin,
      bumpMap: tex.sausageSkin,
      bumpScale: 0.014,
      roughness: 0.48,
    });
    bandMat = new THREE.MeshStandardMaterial({ color: 0xfff9ec, roughness: 0.55 });
    fleshMat = new THREE.MeshStandardMaterial({
      map: tex.sausageCut,
      bumpMap: tex.sausageCut,
      bumpScale: 0.016,
      roughness: 0.46,
    });
    radiusFn = (u) => {
      const absU = Math.abs(u);
      if (absU > 0.88) {
        const t = (absU - 0.88) / 0.12;
        return 0.42 * Math.sqrt(Math.max(0.06, 1 - t * t * 0.92));
      }
      return 0.42;
    };
  } else if (type === 'pickle') {
    halfLen = 0.75;
    skinMat = new THREE.MeshStandardMaterial({
      map: tex.pickleSkin,
      bumpMap: tex.pickleSkin,
      bumpScale: 0.04,
      roughness: 0.42,
    });
    fleshMat = new THREE.MeshStandardMaterial({
      map: tex.pickleCut,
      bumpMap: tex.pickleCut,
      bumpScale: 0.018,
      roughness: 0.34,
    });
    radiusFn = (u) => {
      const absU = Math.abs(u);
      const cap = absU > 0.84 ? Math.sqrt(Math.max(0.08, 1 - Math.pow((absU - 0.84) / 0.16, 2))) : 1;
      return 0.27 * cap * (1 + 0.04 * Math.cos(u * 10));
    };
    zCurveFn = (u) => -0.11 * (1 - u * u);
    yCurveFn = (u) => 0.03 * (1 - u * u);
  } else if (type === 'herring') {
    halfLen = 0.86;
    skinMat = new THREE.MeshStandardMaterial({
      map: tex.herringSkin,
      bumpMap: tex.herringSkin,
      bumpScale: 0.018,
      roughness: 0.36,
    });
    fleshMat = new THREE.MeshStandardMaterial({
      map: tex.herringCut,
      bumpMap: tex.herringCut,
      bumpScale: 0.016,
      roughness: 0.32,
    });
    scaleY = 0.56;
    scaleZ = 0.82;
    radiusFn = (u) => 0.36 * Math.sqrt(Math.max(0.05, 1 - u * u * 0.92));
  } else if (type === 'beet') {
    halfLen = 0.72;
    skinMat = new THREE.MeshStandardMaterial({
      map: tex.beetSkin,
      bumpMap: tex.beetSkin,
      bumpScale: 0.036,
      roughness: 0.72,
    });
    fleshMat = new THREE.MeshStandardMaterial({
      map: tex.beetCut,
      bumpMap: tex.beetCut,
      bumpScale: 0.015,
      roughness: 0.44,
    });
    scaleY = 0.9;
    scaleZ = 0.96;
    radiusFn = (u) => 0.48 * Math.sqrt(Math.max(0.03, 1 - u * u * 0.96));
  } else if (type === 'egg') {
    halfLen = 0.64;
    skinMat = new THREE.MeshStandardMaterial({
      map: tex.eggShell,
      bumpMap: tex.eggShell,
      bumpScale: 0.012,
      roughness: 0.52,
    });
    fleshMat = new THREE.MeshStandardMaterial({
      map: tex.eggShell,
      roughness: 0.44,
    });
    yolkMat = new THREE.MeshStandardMaterial({
      color: 0xffb703,
      roughness: 0.44,
    });
    scaleY = 0.92;
    scaleZ = 0.92;
    radiusFn = (u) => {
      // Asymmetric egg profile
      const asym = 1 - 0.12 * u;
      return 0.45 * asym * Math.sqrt(Math.max(0.02, 1 - u * u * 0.97));
    };
  }

  const dx = (halfLen * 2) / N;
  const slices = [];

  for (let i = 0; i < N; i++) {
    const u0 = -1 + (2 * i) / N;
    const u1 = -1 + (2 * (i + 1)) / N;
    const um = (u0 + u1) * 0.5;
    const rLeft = Math.max(0.02, radiusFn(u0));
    const rRight = Math.max(0.02, radiusFn(u1));
    const centerX = -halfLen + (i + 0.5) * dx;

    const sliceHolder = new THREE.Group();
    sliceHolder.position.set(centerX, yCurveFn(um), zCurveFn(um));

    const useBand = type === 'sausage' && i >= 10 && i <= 15 && bandMat;
    const outerMat = useBand ? bandMat : skinMat;
    // Note: rotated by -PI/2 around Z -> top (+Y of cylinder) points along +X (right), bottom (-Y) points along -X (left)
    const cylGeo = new THREE.CylinderGeometry(rRight, rLeft, dx * 1.03, 20);
    // Remap cylinder side-wall V coordinate across the whole ingredient [i/N .. (i+1)/N]
    // so skin textures (potato eyes, speckles) wrap seamlessly instead of squishing 26×!
    const uvAttr = cylGeo.attributes.uv;
    const vStart = i / N;
    const vEnd = (i + 1) / N;
    const sideCount = (20 + 1) * 2;
    for (let k = 0; k < sideCount; k++) {
      const oldV = uvAttr.getY(k);
      uvAttr.setY(k, vStart + oldV * (vEnd - vStart));
    }
    uvAttr.needsUpdate = true;

    const cyl = new THREE.Mesh(cylGeo, [outerMat, fleshMat, fleshMat]);
    cyl.rotation.z = -Math.PI / 2;
    cyl.scale.set(scaleY, 1, scaleZ);
    cyl.receiveShadow = false;
    sliceHolder.add(cyl);

    // Embedded golden yolk core inside middle slices of boiled egg!
    let hasYolk = false;
    if (type === 'egg' && Math.abs(um) < 0.54 && yolkMat) {
      hasYolk = true;
      const yFrac = Math.sqrt(Math.max(0.05, 1 - Math.pow(um / 0.55, 2)));
      const yRad = 0.25 * yFrac;
      const yolkCyl = new THREE.Mesh(
        new THREE.CylinderGeometry(yRad, yRad, dx * 1.025, 16),
        yolkMat
      );
      yolkCyl.rotation.z = -Math.PI / 2;
      yolkCyl.position.y = 0.02;
      sliceHolder.add(yolkCyl);
    }

    // Pickle bumpy warts along outer skin
    if (type === 'pickle' && i > 1 && i < N - 2 && i % 2 === 0) {
      const ang = i * 2.1;
      const wart = new THREE.Mesh(new THREE.SphereGeometry(0.042, 7, 7), skinMat);
      wart.position.set(0, Math.sin(ang) * rLeft * 0.92, Math.cos(ang) * rLeft * 0.92);
      sliceHolder.add(wart);
    }

    // Carrot green leafy tuft on rightmost slice
    if (type === 'carrot' && i === N - 1) {
      const stemMat = new THREE.MeshStandardMaterial({ color: 0x3b9445, roughness: 0.6 });
      for (let l = 0; l < 4; l++) {
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.26, 6), stemMat);
        leaf.position.set(0.14, (l - 1.5) * 0.045, (l % 2 === 0 ? 1 : -1) * 0.035);
        leaf.rotation.z = -Math.PI / 2 + (l - 1.5) * 0.22;
        sliceHolder.add(leaf);
      }
    }

    // Doctor sausage aluminum clips at ends
    if (type === 'sausage' && (i === 0 || i === N - 1)) {
      const clipMat = new THREE.MeshStandardMaterial({
        color: 0xcfd8dc,
        metalness: 0.86,
        roughness: 0.2,
      });
      const clip = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.11, 10), clipMat);
      clip.rotation.z = Math.PI / 2;
      clip.position.x = i === 0 ? -0.07 : 0.07;
      sliceHolder.add(clip);
    }

    root.add(sliceHolder);
    slices.push({
      index: i,
      mesh: sliceHolder,
      alive: true,
      baseX: centerX,
      shiftX: 0,
      targetShiftX: 0,
      radius: (rLeft + rRight) * 0.5,
      zOffset: zCurveFn(um),
      hasYolk,
    });
  }

  return {
    root,
    slices,
    halfLen,
    sliceWidth: dx,
  };
}

// Preview/Saboteur whole mesh builder (used for floating carousel & Aunt Zina's saboteurs)
export function createIngredientMesh(type) {
  const tex = getTextures();
  const group = new THREE.Group();

  if (type === 'potato') {
    const geo = new THREE.IcosahedronGeometry(0.54, 3);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const bump = 1 + 0.08 * Math.sin(x * 5.2 + y * 3.1) * Math.cos(z * 4.4);
      pos.setXYZ(i, x * 1.32 * bump, y * 0.84 * bump, z * 0.96 * bump);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        map: tex.potatoSkin,
        bumpMap: tex.potatoSkin,
        bumpScale: 0.03,
        roughness: 0.78,
      })
    );
    mesh.castShadow = true;
    group.add(mesh);
  } else if (type === 'carrot') {
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.34, 1.55, 16),
      new THREE.MeshStandardMaterial({
        map: tex.carrotSkin,
        bumpMap: tex.carrotSkin,
        bumpScale: 0.024,
        roughness: 0.66,
      })
    );
    body.rotation.z = Math.PI / 2;
    body.castShadow = true;
    group.add(body);

    const stemMat = new THREE.MeshStandardMaterial({ color: 0x3b9445, roughness: 0.6 });
    for (let i = 0; i < 4; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 6), stemMat);
      leaf.position.set(0.84, (i - 1.5) * 0.05, (i % 2 === 0 ? 1 : -1) * 0.04);
      leaf.rotation.z = -Math.PI / 2 + (i - 1.5) * 0.22;
      group.add(leaf);
    }
  } else if (type === 'sausage') {
    // Plump Doctor Sausage по ГОСТу
    const bodyMat = new THREE.MeshStandardMaterial({
      map: tex.sausageSkin,
      bumpMap: tex.sausageSkin,
      bumpScale: 0.012,
      roughness: 0.48,
    });
    const endMat = new THREE.MeshStandardMaterial({ map: tex.sausageCut, roughness: 0.42 });
    const cyl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 1.48, 22),
      [bodyMat, endMat, endMat]
    );
    cyl.rotation.z = Math.PI / 2;
    cyl.castShadow = true;
    group.add(cyl);

    // ГОСТ band in center
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.432, 0.432, 0.34, 22, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xfff9ec, roughness: 0.4 })
    );
    band.rotation.z = Math.PI / 2;
    group.add(band);

    // Aluminum end clips + twine tips
    const clipMat = new THREE.MeshStandardMaterial({ color: 0xcfd8dc, metalness: 0.85, roughness: 0.2 });
    [-0.78, 0.78].forEach((x) => {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.41, 16, 12), bodyMat);
      cap.scale.set(0.32, 1, 1);
      cap.position.x = x * 0.92;
      group.add(cap);

      const clip = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.14, 10), clipMat);
      clip.rotation.z = Math.PI / 2;
      clip.position.x = x * 1.07;
      group.add(clip);
    });
  } else if (type === 'pickle') {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.68, 0.02, 0.08),
      new THREE.Vector3(-0.22, 0.06, -0.07),
      new THREE.Vector3(0.24, 0.05, -0.06),
      new THREE.Vector3(0.68, 0.0, 0.1),
    ]);
    const pickleMat = new THREE.MeshStandardMaterial({
      map: tex.pickleSkin,
      bumpMap: tex.pickleSkin,
      bumpScale: 0.036,
      roughness: 0.42,
    });
    const body = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.26, 14, false), pickleMat);
    body.castShadow = true;
    group.add(body);

    [-0.68, 0.68].forEach((x, idx) => {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.255, 12, 12), pickleMat);
      cap.position.set(x, idx === 0 ? 0.02 : 0.0, idx === 0 ? 0.08 : 0.1);
      group.add(cap);
    });

    // Bumpy pickle warts
    for (let i = 0; i < 16; i++) {
      const pt = curve.getPoint((i + 1) / 18);
      const ang = i * 1.7;
      const wart = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), pickleMat);
      wart.position.set(pt.x, pt.y + Math.sin(ang) * 0.24, pt.z + Math.cos(ang) * 0.24);
      group.add(wart);
    }
  } else if (type === 'herring') {
    halfLen = 0.86;
    skinMat = new THREE.MeshStandardMaterial({
      map: tex.herringSkin,
      bumpMap: tex.herringSkin,
      bumpScale: 0.018,
      roughness: 0.36,
    });
    fleshMat = new THREE.MeshStandardMaterial({
      map: tex.herringCut,
      bumpMap: tex.herringCut,
      bumpScale: 0.016,
      roughness: 0.32,
    });
    scaleY = 0.56;
    scaleZ = 0.82;
    radiusFn = (u) => 0.36 * Math.sqrt(Math.max(0.05, 1 - u * u * 0.92));
  } else if (type === 'beet') {
    halfLen = 0.72;
    skinMat = new THREE.MeshStandardMaterial({
      map: tex.beetSkin,
      bumpMap: tex.beetSkin,
      bumpScale: 0.036,
      roughness: 0.72,
    });
    fleshMat = new THREE.MeshStandardMaterial({
      map: tex.beetCut,
      bumpMap: tex.beetCut,
      bumpScale: 0.015,
      roughness: 0.44,
    });
    scaleY = 0.9;
    scaleZ = 0.96;
    radiusFn = (u) => 0.48 * Math.sqrt(Math.max(0.03, 1 - u * u * 0.96));
  } else if (type === 'egg') {
    const white = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 20, 18),
      new THREE.MeshPhysicalMaterial({ color: 0xfffcf5, roughness: 0.22, clearcoat: 0.5 })
    );
    white.scale.set(1.26, 0.94, 0.94);
    white.castShadow = true;
    group.add(white);

    const yolk = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xffb703, roughness: 0.45 })
    );
    yolk.position.set(0.04, 0.05, 0);
    group.add(yolk);
  } else if (type === 'apple') {
    // CURSED: Aunt Zina's sour green apple!
    const apple = new THREE.Mesh(
      new THREE.SphereGeometry(0.5, 22, 18),
      new THREE.MeshPhysicalMaterial({ color: 0x76c822, roughness: 0.18, clearcoat: 0.9 })
    );
    apple.scale.set(1.04, 0.94, 1.04);
    apple.castShadow = true;
    group.add(apple);

    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.035, 0.24, 8),
      new THREE.MeshStandardMaterial({ color: 0x4e342e })
    );
    stem.position.y = 0.52;
    stem.rotation.z = 0.2;
    group.add(stem);

    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0x2e7d32 })
    );
    leaf.scale.set(1.6, 0.25, 0.7);
    leaf.position.set(0.14, 0.52, 0);
    leaf.rotation.z = 0.35;
    group.add(leaf);

    group.add(createDangerHalo());
  } else if (type === 'mandarin_peel') {
    // CURSED: Unpeeled mandarin straight in the peel!
    const mand = new THREE.Mesh(
      new THREE.SphereGeometry(0.48, 20, 18),
      new THREE.MeshStandardMaterial({ color: 0xff6d00, roughness: 0.38 })
    );
    mand.scale.set(1.12, 0.84, 1.12);
    mand.castShadow = true;
    group.add(mand);

    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0x2e7d32 })
    );
    leaf.scale.set(1.7, 0.22, 0.7);
    leaf.position.set(0.1, 0.42, 0);
    group.add(leaf);

    group.add(createDangerHalo());
  }

  return group;
}

function createDangerHalo() {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.62, 0.74, 28),
    new THREE.MeshBasicMaterial({
      color: 0xe84855,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = -0.36;
  ring.name = 'dangerHalo';
  return ring;
}

// Stage 2: Nostalgic Tin Can of «Горошек Мозговой»
export function createPeaCan() {
  const tex = getTextures();
  const group = new THREE.Group();

  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xd8dee6,
    metalness: 0.86,
    roughness: 0.22,
  });
  const labelMat = new THREE.MeshStandardMaterial({
    map: tex.peaLabel,
    roughness: 0.42,
    metalness: 0.08,
  });
  const darkInsideMat = new THREE.MeshStandardMaterial({
    color: 0x102819,
    roughness: 0.8,
  });

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.5, 1.12, 26),
    [labelMat, darkInsideMat, metalMat]
  );
  // Face the front of the retro «ЗЕЛЁНЫЙ ГОРОШЕК» badge directly toward camera (+Z)
  body.rotation.y = -Math.PI / 2;
  body.castShadow = true;
  group.add(body);

  // Top & bottom rims
  [0.56, -0.56].forEach((y) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.505, 0.028, 10, 26), metalMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = y;
    group.add(rim);
  });

  // Curled-back open tin lid
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.024, 22), metalMat);
  lid.position.set(-0.32, 0.82, 0);
  lid.rotation.z = 1.15;
  group.add(lid);

  return group;
}

// Stage 2: Ginger Cat Barsik's Mischievous 3D Paw!
export function createCatPaw() {
  const group = new THREE.Group();
  const furMat = new THREE.MeshStandardMaterial({ color: 0x7a849e, roughness: 0.68 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0x4b536b, roughness: 0.72 });
  const whiteFurMat = new THREE.MeshStandardMaterial({ color: 0xfff5e4, roughness: 0.68 });
  const beanMat = new THREE.MeshStandardMaterial({ color: 0xff758f, roughness: 0.4 });

  // Furry forearms matching our cute grey-blue Kenney cat Barsik!
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.25, 1.7, 14), furMat);
  arm.rotation.z = Math.PI / 2;
  arm.position.x = -0.82;
  arm.castShadow = true;
  group.add(arm);

  // Tabby stripes near the wrist
  [-0.26, -0.52, -0.78, -1.05].forEach((x) => {
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.11, 14), stripeMat);
    stripe.rotation.z = Math.PI / 2;
    stripe.position.x = x;
    group.add(stripe);
  });

  // Top of paw + white toes
  const pawTop = new THREE.Mesh(new THREE.SphereGeometry(0.29, 16, 14), furMat);
  pawTop.scale.set(1.15, 0.72, 1.08);
  pawTop.position.x = 0.02;
  pawTop.castShadow = true;
  group.add(pawTop);

  // Cute white toes & pink toe-beans facing slightly forward so you see them!
  [-0.21, -0.07, 0.07, 0.21].forEach((z, idx) => {
    const toe = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), whiteFurMat);
    toe.position.set(0.29 - Math.abs(idx - 1.5) * 0.04, -0.01, z);
    group.add(toe);

    const bean = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), beanMat);
    bean.position.set(0.35 - Math.abs(idx - 1.5) * 0.04, -0.05, z);
    group.add(bean);
  });

  return group;
}

// Stage 3: Squeezable 3D Doy-Pack of «Провансаль 67%»
export function createMayoPack() {
  const tex = getTextures();
  const group = new THREE.Group();

  // Pillowy pouch body pointing down toward nozzle at (0,0,0)
  const pouchGeo = new THREE.SphereGeometry(0.55, 20, 18);
  pouchGeo.scale(0.95, 1.45, 0.48);
  const pouch = new THREE.Mesh(
    pouchGeo,
    new THREE.MeshStandardMaterial({ map: tex.mayoPack, roughness: 0.34 })
  );
  pouch.position.y = 0.98;
  pouch.castShadow = true;
  group.add(pouch);

  // Red screw nozzle at bottom tip
  const nozzle = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.28, 14),
    new THREE.MeshStandardMaterial({ color: 0xe84855, roughness: 0.3 })
  );
  nozzle.rotation.x = Math.PI;
  nozzle.position.y = 0.14;
  group.add(nozzle);

  return { group, pouch };
}

// Stage 4: Carved Wooden Stirring Spoon
export function createWoodenSpoon() {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xd49b61, roughness: 0.52 });

  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 2.25, 12), woodMat);
  handle.position.y = 1.25;
  handle.castShadow = true;
  group.add(handle);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 14), woodMat);
  head.scale.set(0.82, 1.32, 0.38);
  head.position.y = 0.12;
  head.castShadow = true;
  group.add(head);

  return group;
}

// Stage 5: 3D Festive Garnishes
export function createGarnishMesh(kind) {
  const group = new THREE.Group();

  if (kind === 'dill') {
    const mat = new THREE.MeshStandardMaterial({ color: 0x37a849, roughness: 0.55 });
    for (let b = 0; b < 5; b++) {
      const ang = (b / 5) * Math.PI * 2;
      const frond = new THREE.Group();
      for (let f = 0; f < 6; f++) {
        const needle = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.26, 5), mat);
        needle.position.set(0.12 + f * 0.07, 0.04, (f % 2 === 0 ? 1 : -1) * 0.05);
        needle.rotation.z = -1.1;
        needle.rotation.y = (f % 2 === 0 ? 0.45 : -0.45);
        frond.add(needle);
      }
      frond.rotation.y = ang;
      group.add(frond);
    }
  } else if (kind === 'caviar') {
    // Glowing ruby-orange red caviar pearls!
    const caviarMat = new THREE.MeshPhysicalMaterial({
      color: 0xff4518,
      emissive: 0x4a0e00,
      roughness: 0.08,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.92,
    });
    for (let i = 0; i < 24; i++) {
      const r = Math.random() * 0.26;
      const a = Math.random() * Math.PI * 2;
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), caviarMat);
      pearl.position.set(
        Math.cos(a) * r,
        0.04 + (1 - r / 0.3) * 0.11 + Math.random() * 0.03,
        Math.sin(a) * r
      );
      group.add(pearl);
    }
  } else if (kind === 'rose') {
    // Soviet banquet rosette made of rolled pink Doctor sausage slices!
    const petalMat = new THREE.MeshStandardMaterial({
      color: 0xe9828e,
      roughness: 0.38,
      side: THREE.DoubleSide,
    });
    for (let i = 0; i < 9; i++) {
      const t = i / 9;
      const rad = 0.07 + t * 0.2;
      const petal = new THREE.Mesh(
        new THREE.CylinderGeometry(rad, rad * 0.72, 0.22, 14, 1, true, 0, Math.PI * 1.15),
        petalMat
      );
      petal.rotation.y = i * 1.45;
      petal.position.y = 0.11 - t * 0.03;
      group.add(petal);
    }
  } else if (kind === 'sparkler') {
    // Lit New Year Sparkler (Бенгальский огонь!)
    const wire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, 1.35, 8),
      new THREE.MeshStandardMaterial({ color: 0xb0bec5, metalness: 0.9, roughness: 0.2 })
    );
    wire.position.y = 0.55;
    group.add(wire);

    const coat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.038, 0.72, 10),
      new THREE.MeshStandardMaterial({ color: 0x546e7a, roughness: 0.85 })
    );
    coat.position.y = 0.82;
    group.add(coat);

    const ember = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xfff3b0 })
    );
    ember.position.y = 1.15;
    ember.name = 'sparklerEmber';
    group.add(ember);

    const light = new THREE.PointLight(0xffca58, 3.2, 5.5);
    light.position.y = 1.2;
    group.add(light);
  }

  return group;
}

// Crisp sculpted 3D champagne cork with golden wire muselet cap & additive halo glow!
export function createCorkBonus() {
  const group = new THREE.Group();
  const corkMat = new THREE.MeshStandardMaterial({ color: 0xc9965b, roughness: 0.78, metalness: 0.04 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf6c453, metalness: 0.72, roughness: 0.24 });

  // Lower tapered cork stem
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.095, 0.24, 14), corkMat);
  stem.position.y = -0.08;
  group.add(stem);

  // Mushroom top cap
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.165, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), corkMat);
  cap.scale.set(1, 0.72, 1);
  cap.position.y = 0.04;
  group.add(cap);

  // Shiny gold foil muselet disc on top + wire collar
  const foilTop = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.145, 0.045, 16), goldMat);
  foilTop.position.y = 0.13;
  group.add(foilTop);

  const wireRing = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.014, 8, 18), goldMat);
  wireRing.rotation.x = Math.PI / 2;
  wireRing.position.y = 0.01;
  group.add(wireRing);

  // Subtle spinning target halo so the player instantly reads "tap me!"
  const targetRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.018, 8, 28),
    new THREE.MeshBasicMaterial({ color: 0xf6c453, transparent: true, opacity: 0.85, depthWrite: false })
  );
  targetRing.name = 'corkRing';
  group.add(targetRing);

  // Soft warm glow sprite behind cork
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: getTextures().glow,
      color: 0xf6c453,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  halo.scale.set(1.15, 1.15, 1);
  halo.name = 'corkHalo';
  group.add(halo);

  group.scale.setScalar(1.38);
  group.visible = false;
  return group;
}
