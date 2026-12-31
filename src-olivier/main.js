// src-olivier/main.js — Clean 60 FPS Three.js engine & stage controller for «Рецепт Оливье».

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { saveScoreToLeaderboard, shareScore, tg } from './api.js';
import { sfx } from './audio.js';
import { pickTitleKey, t, tRu, toggleLang } from './i18n.js';
import {
  buildKitchenEnvironment,
  createCatPaw,
  createChefKnife,
  createCorkBonus,
  createCrystalBowl,
  createGarnishMesh,
  createGrater,
  createIngredientMesh,
  createMayoPack,
  createPeaCan,
  createShubaLayers,
  createSliceableIngredient,
  createWoodenSpoon,
  getTextures,
} from './meshes.js';
import { populateKenneyDecor } from './models.js';
import { GARNISH_QUEUE, getActiveChopQueue, state } from './state.js';
import { createStudioEnvTexture } from './textures.js';
import {
  applyI18n,
  dom,
  flashScreen,
  openLeaderboardModal,
  refreshMiniLeaderboards,
  renderMiniLeaderboards,
  setRecipeUI,
  showCombo,
  showOnlyPanel,
  showToast,
  spawnPopup,
  updateLivesHUD,
  updateStepDots,
  updateTimerHUD,
} from './ui.js';

// ---------- Three.js Renderer, Scene & Lightweight Studio Reflections ----------
const renderer = new THREE.WebGLRenderer({
  canvas: dom.canvas,
  antialias: true,
  powerPreference: 'high-performance',
  preserveDrawingBuffer: true,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x131b2e);
scene.fog = new THREE.FogExp2(0x131b2e, 0.052);
// Ultra-lightweight procedural equirectangular studio envmap (~0% GPU overhead!)
scene.environment = createStudioEnvTexture();

const camera = new THREE.PerspectiveCamera(46, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 60);

// 3-point cinematic lighting
scene.add(new THREE.AmbientLight(0xd9e4ff, 0.62));
const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
keyLight.position.set(3.2, 6.4, 3.8);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(512, 512);
keyLight.shadow.camera.near = 1;
keyLight.shadow.camera.far = 16;
keyLight.shadow.camera.left = -4.5;
keyLight.shadow.camera.right = 4.5;
keyLight.shadow.camera.top = 4.5;
keyLight.shadow.camera.bottom = -4.5;
keyLight.shadow.bias = -0.001;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0x6fa8ff, 0.92);
rimLight.position.set(-4.0, 3.5, -3.5);
scene.add(rimLight);

const warmFill = new THREE.PointLight(0xf6c453, 1.25, 11);
warmFill.position.set(0, 2.8, -1.8);
scene.add(warmFill);

// ---------- World Props ----------
const envTex = getTextures();
const env = buildKitchenEnvironment(scene);
// Load real artist-sculpted CC0 Kenney 3D models (tree, wreath, nutcracker, snowman, gifts, lantern, glasses, plate)
populateKenneyDecor(scene, env);
const bowl = createCrystalBowl();
scene.add(bowl.group);

const shubaLayers = createShubaLayers();
bowl.group.add(shubaLayers.group);

const grater = createGrater();
scene.add(grater);

const knife = createChefKnife();
knife.wrapper.position.set(0.5, 1.05, 1.45);
knife.wrapper.visible = false;
scene.add(knife.wrapper);

// Golden 3D 5mm cut-line laser frame (visible from front camera angle!)
const cutGuide = new THREE.Group();
const cutGuideMat = new THREE.MeshBasicMaterial({ color: 0xf6c453, transparent: true, opacity: 0.85, depthWrite: false });
const cutGuideTop = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.022, 0.92), cutGuideMat);
cutGuideTop.position.y = 0.42;
const cutGuideFront = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.72, 0.022), cutGuideMat);
cutGuideFront.position.set(0, 0.08, 0.45);
const cutGuideFloor = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.012, 1.15), cutGuideMat);
cutGuideFloor.position.set(0, -0.34, 0);
cutGuide.add(cutGuideTop, cutGuideFront, cutGuideFloor);
cutGuide.position.set(0, 0.44, 1.45);
cutGuide.visible = false;
scene.add(cutGuide);

// Player aim line (white -> green on 5mm guide)
const aimLineMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.92, depthTest: false });
const aimLine = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.96, 0.024), aimLineMat);
aimLine.position.set(0, 0.46, 1.45);
aimLine.renderOrder = 10;
aimLine.visible = false;
scene.add(aimLine);

// Vertical trajectory beam (peas & garnish)
const aimBeam = new THREE.Mesh(
  new THREE.CylinderGeometry(0.035, 0.035, 1, 10, 1, true),
  new THREE.MeshBasicMaterial({ color: 0x6bcb77, transparent: true, opacity: 0.35, depthWrite: false })
);
aimBeam.visible = false;
scene.add(aimBeam);
const aimSpot = new THREE.Mesh(
  new THREE.RingGeometry(0.07, 0.12, 24),
  new THREE.MeshBasicMaterial({ color: 0x6bcb77, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })
);
aimSpot.rotation.x = -Math.PI / 2;
aimSpot.visible = false;
scene.add(aimSpot);

function showBeam(x, topY, bottomY, z, colorHex, opacity = 0.35) {
  const h = Math.max(0.05, topY - bottomY);
  aimBeam.visible = true;
  aimBeam.scale.set(1, h, 1);
  aimBeam.position.set(x, bottomY + h / 2, z);
  aimBeam.material.color.setHex(colorHex);
  aimBeam.material.opacity = opacity;
  aimSpot.visible = true;
  aimSpot.position.set(x, bottomY + 0.01, z);
  aimSpot.material.color.setHex(colorHex);
}
function hideBeam() {
  aimBeam.visible = false;
  aimSpot.visible = false;
}

const slashArc = new THREE.Mesh(
  new THREE.RingGeometry(0.35, 0.62, 18, 1, 0, Math.PI * 0.85),
  new THREE.MeshBasicMaterial({ color: 0xfff9ec, transparent: true, opacity: 0, side: THREE.DoubleSide })
);
slashArc.rotation.y = Math.PI / 2;
slashArc.position.set(0, 0.55, 1.45);
scene.add(slashArc);

const peaCan = createPeaCan();
peaCan.visible = false;
scene.add(peaCan);

const catPaw = createCatPaw();
catPaw.visible = false;
scene.add(catPaw);

const corkBonus = createCorkBonus();
scene.add(corkBonus);

const mayoPack = createMayoPack();
mayoPack.group.visible = false;
scene.add(mayoPack.group);

const mayoCheckpoints = [];
const cpRingGeo = new THREE.RingGeometry(0.085, 0.135, 20);
for (let i = 0; i < 8; i++) {
  const t = (i + 0.5) / 8;
  const r = 0.22 + t * 0.78;
  const ang = t * Math.PI * 3.6;
  const lx = Math.cos(ang) * r;
  const lz = Math.sin(ang) * r;
  const ly = 0.81 + (1 - Math.min(1, r / 1.2)) * 0.22;
  const ring = new THREE.Mesh(cpRingGeo, new THREE.MeshBasicMaterial({ color: 0xf6c453, transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(lx, ly, lz);
  ring.visible = false;
  bowl.group.add(ring);
  mayoCheckpoints.push({ mesh: ring, pos: new THREE.Vector3(lx, ly, lz), hit: false });
}

const woodenSpoon = createWoodenSpoon();
woodenSpoon.visible = false;
bowl.group.add(woodenSpoon);

const bullseyeGroup = new THREE.Group();
const outerBull = new THREE.Mesh(
  new THREE.RingGeometry(0.24, 0.31, 28),
  new THREE.MeshBasicMaterial({ color: 0xf6c453, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
);
outerBull.rotation.x = -Math.PI / 2;
const innerBull = new THREE.Mesh(
  new THREE.CircleGeometry(0.11, 20),
  new THREE.MeshBasicMaterial({ color: 0x6bcb77, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
);
innerBull.rotation.x = -Math.PI / 2;
innerBull.position.y = 0.005;
bullseyeGroup.add(outerBull, innerBull);
bullseyeGroup.visible = false;
bowl.group.add(bullseyeGroup);

// Soft round snowflakes strictly behind the frosted glass pane (z = -4.66)
const snowGeo = new THREE.BufferGeometry();
const SNOW_COUNT = 85;
const snowPos = new Float32Array(SNOW_COUNT * 3);
for (let i = 0; i < SNOW_COUNT; i++) {
  snowPos[i * 3] = -2.3 + Math.random() * 3.6;
  snowPos[i * 3 + 1] = 0.7 + Math.random() * 3.2;
  snowPos[i * 3 + 2] = -4.64 - Math.random() * 0.08;
}
snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
scene.add(new THREE.Points(snowGeo, new THREE.PointsMaterial({ map: envTex.snow, color: 0xffffff, size: 0.16, transparent: true, opacity: 0.92, depthWrite: false })));

// Warm steam wisps
const steamWisps = [];
for (let i = 0; i < 6; i++) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: envTex.steam, color: 0xfff7e6, transparent: true, opacity: 0, depthWrite: false }));
  scene.add(sp);
  steamWisps.push({ sprite: sp, phase: (i / 6) * 2.4, xOff: (Math.random() - 0.5) * 0.6, zOff: (Math.random() - 0.5) * 0.35 });
}

// Title preview carousel (original Olivier ingredients!)
const previewCarousel = new THREE.Group();
previewCarousel.position.set(0, 1.45, -0.85);
['potato', 'carrot', 'sausage', 'pickle', 'egg'].forEach((type, i) => {
  const m = createIngredientMesh(type);
  m.scale.setScalar(0.42);
  const ang = (i / 5) * Math.PI * 2;
  m.position.set(Math.cos(ang) * 1.15, Math.sin(i * 1.3) * 0.14, Math.sin(ang) * 1.15);
  previewCarousel.add(m);
});
scene.add(previewCarousel);

// ---------- Pooled Dynamic Geometry & Cached Materials ----------
const cubeGeo = new RoundedBoxGeometry(0.145, 0.145, 0.145, 2, 0.026);
const juiceGeo = new THREE.SphereGeometry(0.022, 6, 5);
const peaGeo = new THREE.SphereGeometry(0.082, 10, 10);
const mayoBeadGeo = new THREE.SphereGeometry(0.115, 10, 8);
const sparkGeo = new THREE.BoxGeometry(0.045, 0.045, 0.045);
const confettiGeo = new THREE.PlaneGeometry(0.13, 0.075);
const scarGeo = new THREE.BoxGeometry(0.024, 0.008, 0.52);
const scarMat = new THREE.MeshStandardMaterial({ color: 0x3b2212, roughness: 0.92 });
const sharedPeaMats = [new THREE.MeshStandardMaterial({ color: 0x5ec46a, roughness: 0.28 }), new THREE.MeshStandardMaterial({ color: 0x48ab54, roughness: 0.28 })];
const sharedMayoMat = new THREE.MeshStandardMaterial({ color: 0xfff9eb, roughness: 0.24 });
const sparkMatCache = new Map();
const cubeMatCache = new Map();
const getSparkMat = (hex) => sparkMatCache.get(hex) || (sparkMatCache.set(hex, new THREE.MeshBasicMaterial({ color: hex })), sparkMatCache.get(hex));
const getCubeMat = (hex) => cubeMatCache.get(hex) || (cubeMatCache.set(hex, new THREE.MeshStandardMaterial({ color: hex, roughness: 0.5 })), cubeMatCache.get(hex));

const activeBoardCubes = [];
const bowlCubes = [];
const flungCubes = [];
const boardScars = [];
const fallingPeas = [];
const tablePeas = [];
const mayoBeads = [];
const landedGarnishes = [];
const sparks = [];
const confettiList = [];
let pendingTimers = [];
let lastTickSec = -1;
let mandarinBounce = 0;
let catBounce = 0;
let nutBounce = 0;
let snowmanWave = 0;
let treeShake = 0;
let presentBounce = 0;
let snowFlurry = 0;
let isDrawingWindow = false;
let grandmaEffect = null; // 'salt' | 'balcony' | 'spoon' | null
let grandmaEffectTimer = 0;
let grandmaCalledThisRun = false;
let grandmaRingInterval = null;
let grandmaExpireTimer = null;
let corkActive = false;
let corkState = 'idle'; // idle | fly | hover | fall
let corkTime = 0;
let corkShownThisRun = false;
const corkStartPos = new THREE.Vector3(1.9, 1.05, -0.55);
const corkHoverPos = new THREE.Vector3(0.0, 2.02, -0.32);
const corkVel = new THREE.Vector3();

function wipeWindowAt(uv) {
  const wg = env.windowGlass;
  if (!wg || !uv) return;
  const cx = uv.x * wg.canvas.width;
  const cy = (1 - uv.y) * wg.canvas.height;
  wg.ctx.save();
  wg.ctx.globalCompositeOperation = 'destination-out';
  wg.ctx.fillStyle = 'rgba(0,0,0,0.68)';
  wg.ctx.beginPath();
  wg.ctx.arc(cx, cy, 11, 0, Math.PI * 2);
  wg.ctx.fill();
  wg.ctx.restore();
  wg.tex.needsUpdate = true;
}

function clearCorkBonus() {
  corkActive = false;
  corkState = 'idle';
  corkTime = 0;
  corkBonus.visible = false;
}

function spawnCorkBonus() {
  if (corkShownThisRun || !['MAYO', 'STIR'].includes(state.phase)) return;
  corkShownThisRun = true;
  corkActive = true;
  corkState = 'fly';
  corkTime = 0;
  corkBonus.visible = true;
  corkBonus.position.copy(corkStartPos);
  corkBonus.rotation.set(0, 0, 0);
  sfx.playCorkPop();
  spawnSparks(corkStartPos, 0xfff9ec, 14, 2.9);
  spawnSparks(corkStartPos, 0xf6c453, 8, 2.2);
  if (dom.grandmaCard.classList.contains('hidden')) {
    showToast(t('toast_cork'), false, 2800);
  }
}

function catchCorkBonus() {
  if (!corkActive || corkState === 'fall') return;
  const hitPos = corkBonus.position.clone();
  clearCorkBonus();
  sfx.playGlassClink();
  sfx.playCheckpoint(5);
  flashScreen('gold');
  addScore(500, t('pop_cork_catch'), hitPos);
  spawnSparks(hitPos, 0xf6c453, 20, 3.6);
  spawnSparks(hitPos, 0xfff9ec, 12, 2.8);
}

function stopGrandmaCall() {
  if (grandmaRingInterval) { clearInterval(grandmaRingInterval); grandmaRingInterval = null; }
  if (grandmaExpireTimer) { clearTimeout(grandmaExpireTimer); grandmaExpireTimer = null; }
  dom.grandmaCard.classList.add('hidden');
  dom.toastWrap.classList.remove('calling');
  sfx.restoreMusic();
}

function startGrandmaCall() {
  if (grandmaCalledThisRun) return;
  if (!['PEAS', 'MAYO', 'STIR'].includes(state.phase)) return;
  grandmaCalledThisRun = true;
  dom.chefToast.classList.remove('show');
  dom.toastWrap.classList.add('calling');
  dom.grandmaCard.classList.remove('hidden');
  sfx.playPhoneRing();
  grandmaRingInterval = setInterval(() => {
    if (dom.grandmaCard.classList.contains('hidden')) {
      stopGrandmaCall();
      return;
    }
    sfx.playPhoneRing();
  }, 2900);
  grandmaExpireTimer = setTimeout(() => {
    stopGrandmaCall();
  }, 11000);
}

function triggerGrandmaCall() {
  stopGrandmaCall();
  const modes = ['salt', 'balcony', 'spoon'];
  const pick = modes[Math.floor(Math.random() * modes.length)];
  grandmaEffect = pick;
  grandmaEffectTimer = 5.0;
  if (pick === 'salt') {
    addScore(250, t('grandma_salt'), bowl.group.position);
    spawnSparks(bowl.group.position.clone().add(new THREE.Vector3(0, 1.4, 0)), 0xffffff, 24, 2.5);
    showToast(t('grandma_salt'), false, 2600);
  } else if (pick === 'balcony') {
    snowFlurry = 5.0;
    sfx.playSnowWhoosh();
    showToast(t('grandma_balcony'), false, 2600);
  } else {
    if (state.phase === 'PEAS') {
      state.peasCaught = Math.min(state.peasGoal - 1, state.peasCaught + 6);
      dom.stageBadgeEl.textContent = `${state.peasCaught} / ${state.peasGoal}`;
      dom.stageMeterEl.style.width = `${Math.min(100, (state.peasCaught / state.peasGoal) * 100)}%`;
      addScore(180, t('pop_grandma_peas'), bowl.group.position);
    } else if (state.phase === 'MAYO') {
      state.mayoPercent = Math.max(state.mayoPercent, Math.min(67, state.mayoPercent + 12));
      dom.stageMeterEl.style.width = `${Math.min(100, (state.mayoPercent / 115) * 100)}%`;
      dom.stageBadgeEl.textContent = `${Math.round(state.mayoPercent)}% • ${state.mayoCheckpointsHit}/8`;
      if (state.mayoPercent >= 35 && dom.finishMayoBtn.classList.contains('hidden')) {
        dom.stageActionsEl.style.display = 'flex';
        dom.finishMayoBtn.classList.remove('hidden');
      }
      addScore(180, t('pop_grandma_mayo'), bowl.group.position);
    } else {
      state.mixProgress = Math.min(99, state.mixProgress + 22);
      dom.stageMeterEl.style.width = `${Math.round(state.mixProgress)}%`;
      dom.stageBadgeEl.textContent = `${Math.round(state.mixProgress)}%`;
    }
    sfx.playGiftPop();
    showToast(t('grandma_spoon'), false, 2600);
  }
}

function schedule(fn, ms) {
  const id = setTimeout(() => {
    pendingTimers = pendingTimers.filter((t) => t !== id);
    fn();
  }, ms);
  pendingTimers.push(id);
}
function clearPendingTimers() {
  pendingTimers.forEach((id) => clearTimeout(id));
  pendingTimers = [];
}

function addScore(points, label = null, worldPos = null) {
  state.score = Math.max(0, Math.round(state.score + points));
  dom.scoreChip.textContent = `${state.score} ${t('pts')}`;
  if (label) spawnPopup(label, worldPos, camera, points < 0 ? '#E84855' : '#F6C453');
}

function loseLife(reasonText) {
  if (state.phase === 'FINALE' || state.phase === 'TITLE') return;
  if (state.endless) {
    state.cameraShake = 0.1;
    sfx.playPenalty();
    showToast(reasonText.replace(' −1 ❤️', ''), true, 2000);
    return;
  }
  state.lives = Math.max(0, state.lives - 1);
  state.cameraShake = 0.16;
  flashScreen('red');
  updateLivesHUD();
  sfx.playPenalty();
  showToast(reasonText, true, 2400);
  if (state.lives <= 0) finishRun('hearts');
}

function spawnSparks(origin, colorHex = 0xf6c453, count = 10, speed = 2.8) {
  const mat = getSparkMat(colorHex);
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(sparkGeo, mat);
    m.position.copy(origin);
    scene.add(m);
    sparks.push({ mesh: m, vel: new THREE.Vector3((Math.random() - 0.5) * speed, 1.2 + Math.random() * speed, (Math.random() - 0.5) * speed), life: 0.42 + Math.random() * 0.35 });
  }
}

function spawnJuice(origin, colorHex, count = 7) {
  const mat = getCubeMat(colorHex);
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(juiceGeo, mat);
    m.position.copy(origin);
    scene.add(m);
    sparks.push({ mesh: m, vel: new THREE.Vector3((Math.random() - 0.5) * 2.5, 1.4 + Math.random() * 2.0, (Math.random() - 0.3) * 2.0), life: 0.48 + Math.random() * 0.28 });
  }
}

// ---------- Scene Reset & Menu Return ----------
function clearDynamicScene() {
  clearPendingTimers();
  if (state.currentSliceable) { scene.remove(state.currentSliceable.root); state.currentSliceable = null; }
  if (state.currentSaboteurMesh) { scene.remove(state.currentSaboteurMesh); state.currentSaboteurMesh = null; }
  if (state.currentGrateMesh) { scene.remove(state.currentGrateMesh); state.currentGrateMesh = null; }
  if (state.activeGarnish?.mesh) { scene.remove(state.activeGarnish.mesh); state.activeGarnish = null; }
  grater.visible = false;
  shubaLayers.map.forEach((m) => { m.visible = false; m.scale.set(1, 1, 1); });

  activeBoardCubes.splice(0).forEach((c) => scene.remove(c.mesh));
  bowlCubes.splice(0).forEach((c) => bowl.group.remove(c.mesh));
  flungCubes.splice(0).forEach((c) => scene.remove(c.mesh));
  boardScars.splice(0).forEach((m) => scene.remove(m));
  fallingPeas.splice(0).forEach((p) => scene.remove(p.mesh));
  tablePeas.splice(0).forEach((p) => scene.remove(p.mesh));
  mayoBeads.splice(0).forEach((b) => bowl.group.remove(b.mesh));
  landedGarnishes.splice(0).forEach((g) => { if (g.parent) g.parent.remove(g); });
  confettiList.splice(0).forEach((c) => scene.remove(c.mesh));

  mayoCheckpoints.forEach((cp) => { cp.hit = false; cp.mesh.visible = false; cp.mesh.material.color.setHex(0xf6c453); cp.mesh.scale.setScalar(1); });
  bowl.group.position.set(0, 0.08, -0.85);
  bowl.group.rotation.y = 0;
  bowl.mound.visible = false;
  bowl.mound.scale.set(0.88, 0.06, 0.88);
  bowl.moundMat.color.setHex(0xe6cfa8);
  bowl.moundMat.roughness = 0.62;

  knife.wrapper.visible = false;
  cutGuide.visible = false;
  aimLine.visible = false;
  hideBeam();
  peaCan.visible = false;
  catPaw.visible = false;
  mayoPack.group.visible = false;
  woodenSpoon.visible = false;
  bullseyeGroup.visible = false;
  stopGrandmaCall();
  clearCorkBonus();
  corkShownThisRun = false;
  grandmaEffect = null;
  grandmaEffectTimer = 0;
  grandmaCalledThisRun = false;
  dom.rpmWrapEl.classList.add('hidden');
  dom.gostZoneEl.classList.add('hidden');
  dom.sweepBtn.classList.add('hidden');
  dom.finishMayoBtn.classList.add('hidden');
  dom.stageActionsEl.style.display = 'none';
}

function goToMenu() {
  clearDynamicScene();
  state.phase = 'TITLE';
  state.endless = false;
  state.awaitingSweep = false;
  state.sparklerLit = false;
  previewCarousel.visible = true;
  updateStepDots(0);
  dom.menuBtn.classList.add('hidden');
  dom.livesChip.classList.add('hidden');
  dom.timerChip.classList.add('hidden');
  dom.scoreChip.textContent = `0 ${t('pts')}`;
  showOnlyPanel(dom.titlePanel);
  refreshMiniLeaderboards(state.recipe);
  try { tg?.BackButton?.hide(); } catch {}
}

function startNewGame(opts = {}) {
  sfx.init();
  if (typeof opts.endless === 'boolean') state.endless = opts.endless;
  if (opts.recipe) state.recipe = opts.recipe;
  clearDynamicScene();
  previewCarousel.visible = false;

  Object.assign(state, {
    phase: 'CHOP',
    score: opts.keepScore ? state.score : 0,
    saladsCompleted: opts.keepScore ? state.saladsCompleted : 0,
    awaitingSweep: false,
    combo: 1,
    lives: 3,
    timeLeft: 90.0,
    earlyFailReason: null,
    totalChops: 0,
    accurateChops: 0,
    chopIdx: 0,
    currentItem: null,
    appleChopped: false,
    saboteursYeeted: 0,
    peasCaught: 0,
    peasSpilled: 0,
    peaSpawnAcc: 0,
    isPouringPeas: false,
    catActive: false,
    catWave: 0,
    catsShooed: 0,
    mayoPercent: 0,
    mayoCheckpointsHit: 0,
    isDrawingMayo: false,
    lastMayoPt: null,
    mixProgress: 0,
    stirRpm: 0,
    stirSpillCooldown: 0,
    stirBonusAcc: 0,
    spoonAngle: 0,
    lastPointerAngle: null,
    garnishIdx: 0,
    garnishBullseyes: 0,
    sparklerLit: false,
    verdictMinimized: false,
  });

  dom.scoreChip.textContent = `${state.score} ${t('pts')}`;
  dom.menuBtn.classList.remove('hidden');
  dom.livesChip.classList.toggle('hidden', !!state.endless);
  dom.timerChip.classList.remove('hidden');
  updateLivesHUD();
  updateTimerHUD();
  dom.verdictStatsEl.classList.remove('hidden');
  dom.verdictQuoteEl.classList.remove('hidden');
  dom.verdictBtnsEl.classList.remove('hidden');
  try { tg?.BackButton?.show(); } catch {}

  enterChopStage();
}

// ---------- Stage 1: Chop / Grate / Sweep ----------
function enterChopStage() {
  state.phase = 'CHOP';
  updateStepDots(1);
  showOnlyPanel(dom.playPanel);
  knife.wrapper.visible = true;
  knife.wrapper.position.set(0.4, 1.05, 1.45);
  spawnNextChopItem();
}

function getAliveChunks(slices) {
  const chunks = [];
  let start = -1;
  for (let i = 0; i < slices.length; i++) {
    if (slices[i].alive) {
      if (start === -1) start = i;
      else if (Math.abs(slices[i].targetShiftX - slices[i - 1].targetShiftX) > 0.04) {
        chunks.push({ start, end: i - 1 });
        start = i;
      }
    } else if (start !== -1) {
      chunks.push({ start, end: i - 1 });
      start = -1;
    }
  }
  if (start !== -1) chunks.push({ start, end: slices.length - 1 });
  return chunks;
}

const getSliceWorldX = (sl, s) => sl.root.position.x + s.baseX + s.shiftX;

function updateCutGuidePosition() {
  if (!state.currentSliceable) { cutGuide.visible = false; return; }
  const slices = state.currentSliceable.slices;
  const chunks = getAliveChunks(slices);
  if (!chunks.length) { cutGuide.visible = false; return; }
  chunks.sort((a, b) => (b.end - b.start) - (a.end - a.start));
  const best = chunks[0];
  const len = best.end - best.start + 1;
  const idx = len <= 3 ? Math.floor((best.start + best.end) / 2) : Math.max(best.start, best.end - 2);
  cutGuide.visible = true;
  cutGuide.position.x = getSliceWorldX(state.currentSliceable, slices[idx]);
}

function spawnNextChopItem() {
  if (state.phase !== 'CHOP') return;
  if (state.currentSliceable) { scene.remove(state.currentSliceable.root); state.currentSliceable = null; }
  if (state.currentSaboteurMesh) { scene.remove(state.currentSaboteurMesh); state.currentSaboteurMesh = null; }
  if (state.currentGrateMesh) { scene.remove(state.currentGrateMesh); state.currentGrateMesh = null; }
  grater.visible = false;

  const queue = getActiveChopQueue();
  if (state.chopIdx >= queue.length) {
    knife.wrapper.visible = false;
    cutGuide.visible = false;
    schedule(() => { if (state.phase === 'CHOP') enterPeasStage(); }, 420);
    return;
  }

  const item = queue[state.chopIdx];
  state.currentItem = item;
  dom.stageTitleEl.textContent = t(item.titleKey);
  dom.stageMeterEl.style.width = '0%';
  dom.stageBadgeEl.classList.toggle('alert', !!item.saboteur);

  if (item.saboteur) {
    cutGuide.visible = false;
    knife.wrapper.visible = false;
    const mesh = createIngredientMesh(item.type);
    mesh.position.set(-2.3, 0.44, 1.45);
    scene.add(mesh);
    state.currentSaboteurMesh = mesh;
    state.saboteurFuse = 3.0;
    dom.stageBadgeEl.textContent = `⏱ 3.0${t('sec_unit')}`;
    dom.stageHintEl.textContent = t('hint_saboteur');
    sfx.haptic('warning');
  } else if (item.grate) {
    cutGuide.visible = false;
    knife.wrapper.visible = false;
    grater.visible = true;
    const mesh = createSliceableIngredient(item.type).root;
    mesh.scale.setScalar(0.84);
    mesh.rotation.z = Math.PI / 2;
    mesh.position.set(0, 0.88, 1.88);
    scene.add(mesh);
    state.currentGrateMesh = mesh;
    state.grateProgress = 0;
    state.grateStroke = 0;
    dom.stageBadgeEl.textContent = t('grate_badge', { pct: 0 });
    dom.stageHintEl.textContent = t('hint_grate');
  } else {
    knife.wrapper.visible = true;
    const sliceable = createSliceableIngredient(item.type);
    sliceable.root.position.set(-2.3, 0.36, 1.45);
    scene.add(sliceable.root);
    state.currentSliceable = sliceable;
    dom.stageBadgeEl.textContent = t('combo_badge', { n: state.combo });
    dom.stageHintEl.textContent = t('hint_chop');
    updateCutGuidePosition();
  }
  showToast(t(item.toastKey), !!item.saboteur);
}

function spawnSaladCubeAt(item, worldX, worldZ, scale = 1.0, forceAlt = false) {
  const hex = forceAlt || (item.altColor && Math.random() < 0.28) ? item.altColor : item.color;
  const mesh = new THREE.Mesh(cubeGeo, getCubeMat(hex));
  mesh.scale.setScalar(0.1);
  mesh.position.set(worldX + (Math.random() - 0.5) * 0.14, 0.26 + Math.random() * 0.18, worldZ + (Math.random() - 0.5) * 0.26);
  mesh.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
  scene.add(mesh);
  activeBoardCubes.push({
    mesh, baseColor: new THREE.Color(hex), targetScale: scale, mode: 'board',
    vel: new THREE.Vector3((Math.random() - 0.5) * 1.5, 1.35 + Math.random() * 1.25, (Math.random() - 0.5) * 1.4),
    arcT: 0, arcStart: new THREE.Vector3(), arcEnd: new THREE.Vector3(),
  });
}

function launchBoardCubesToBowl() {
  sfx.playScrape();
  sfx.playBowlToss();
  activeBoardCubes.forEach((c, idx) => {
    c.mode = 'arc';
    c.arcT = -idx * 0.012;
    c.arcStart.copy(c.mesh.position);
    const fillLayer = Math.min(0.58, (bowlCubes.length + idx) * 0.0032);
    const maxR = Math.min(1.02, 0.72 + fillLayer * 0.5);
    const r = Math.sqrt(Math.random()) * maxR;
    const a = Math.random() * Math.PI * 2;
    c.arcEnd.set(bowl.group.position.x + Math.cos(a) * r, bowl.group.position.y + 0.21 + fillLayer + (1 - r / Math.max(0.75, maxR)) * 0.12, bowl.group.position.z + Math.sin(a) * r);
  });
}

function detachSliceRange(sliceable, item, dStart, dEnd, cubeScale) {
  for (let i = dStart; i <= dEnd; i++) {
    const s = sliceable.slices[i];
    if (!s.alive) continue;
    s.alive = false;
    s.mesh.visible = false;
    const wx = getSliceWorldX(sliceable, s);
    const wz = 1.45 + (s.zOffset || 0);
    spawnSaladCubeAt(item, wx, wz, cubeScale, s.hasYolk);
    if (i === dStart || i === dEnd) spawnSaladCubeAt(item, wx, wz, cubeScale, false);
  }
}

function performSpatialChop(strikeX, strikeZ = 1.45) {
  if (state.phase !== 'CHOP' || !state.currentItem) return;
  const item = state.currentItem;

  if (item.saboteur && state.currentSaboteurMesh) {
    if (item.type === 'apple') state.appleChopped = true;
    state.combo = 1;
    state.knifeTargetX = THREE.MathUtils.clamp(strikeX, -0.8, 0.8);
    state.knifeSwing = 1.0;
    addScore(-250, t('pop_sabotage_chop'), state.currentSaboteurMesh.position);
    spawnSparks(state.currentSaboteurMesh.position, 0xe84855, 12, 3.2);
    scene.remove(state.currentSaboteurMesh);
    state.currentSaboteurMesh = null;
    state.currentItem = null;
    loseLife(t('life_sabotage_chop'));
    if (state.lives > 0 || state.endless) { state.chopIdx++; schedule(spawnNextChopItem, 420); }
    return;
  }

  const sliceable = state.currentSliceable;
  if (!sliceable) return;
  const clampedX = THREE.MathUtils.clamp(strikeX, -1.55, 1.55);
  state.knifeTargetX = clampedX;
  knife.wrapper.position.x = clampedX;
  state.knifeSwing = 1.0;
  slashArc.position.x = clampedX;
  slashArc.material.opacity = 0.9;
  state.cameraShake = 0.065;
  state.totalChops++;

  const slices = sliceable.slices;
  const chunks = getAliveChunks(slices);
  let hitChunk = null, nearestIdx = -1, nearestDist = Infinity;
  if (Math.abs(strikeZ - 1.45) < 1.15) {
    for (const ch of chunks) {
      for (let i = ch.start; i <= ch.end; i++) {
        const d = Math.abs(clampedX - getSliceWorldX(sliceable, slices[i]));
        if (d < nearestDist) { nearestDist = d; nearestIdx = i; hitChunk = ch; }
      }
    }
  }

  if (!hitChunk || nearestDist > Math.max(0.14, sliceable.sliceWidth * 2.1)) {
    state.combo = 1;
    dom.stageBadgeEl.textContent = t('combo_badge', { n: 1 });
    sfx.playWoodMiss();
    const scar = new THREE.Mesh(scarGeo, scarMat);
    scar.position.set(THREE.MathUtils.clamp(clampedX, -1.65, 1.65), 0.132, 1.45);
    scene.add(scar);
    boardScars.push(scar);
    if (boardScars.length > 10) scene.remove(boardScars.shift());
    addScore(-25, t('pop_board_miss'), new THREE.Vector3(clampedX, 0.35, 1.45));
    return;
  }

  const len = hitChunk.end - hitChunk.start + 1;
  const leftCount = nearestIdx - hitChunk.start;
  const rightCount = hitChunk.end - nearestIdx + 1;
  spawnJuice(new THREE.Vector3(clampedX, 0.42, 1.45), item.color, 7);
  const wasCombo = state.combo;

  if (len <= 4 || leftCount <= 3 || rightCount <= 3) {
    const shaveLeft = leftCount <= rightCount;
    const dStart = len <= 4 ? hitChunk.start : shaveLeft ? hitChunk.start : Math.max(hitChunk.start, nearestIdx);
    const dEnd = len <= 4 ? hitChunk.end : shaveLeft ? Math.min(hitChunk.end, Math.max(hitChunk.start, nearestIdx)) : hitChunk.end;
    detachSliceRange(sliceable, item, dStart, dEnd, 1.0);
    state.combo = Math.min(6, state.combo + 1);
    state.accurateChops++;
    sfx.playChop(state.combo);
    sfx.playCheckpoint(state.combo);
    const pts = 95 * state.combo;
    dom.stageBadgeEl.textContent = t('combo_badge', { n: state.combo });
    addScore(pts, t('pop_perfect_cut', { pts }), new THREE.Vector3(clampedX, 0.45, 1.45));
    spawnSparks(new THREE.Vector3(clampedX, 0.38, 1.45), 0xf6c453, 7, 2.4);
  } else if (leftCount >= 6 && rightCount >= 6) {
    for (let i = 0; i < slices.length; i++) {
      if (!slices[i].alive) continue;
      slices[i].targetShiftX += i < nearestIdx ? -0.095 : 0.095;
    }
    state.accurateChops++;
    sfx.playChop(state.combo);
    spawnSaladCubeAt(item, clampedX, 1.45, 0.85, slices[nearestIdx].hasYolk);
    spawnSaladCubeAt(item, clampedX, 1.45, 0.85, false);
    addScore(55, t('pop_half_cut'), new THREE.Vector3(clampedX, 0.45, 1.45));
  } else {
    const shaveLeft = leftCount <= rightCount;
    detachSliceRange(sliceable, item, shaveLeft ? hitChunk.start : nearestIdx, shaveLeft ? nearestIdx : hitChunk.end, 1.42);
    state.combo = 1;
    dom.stageBadgeEl.textContent = t('combo_badge', { n: 1 });
    sfx.playChop(1);
    addScore(20, t('pop_rough_cut'), new THREE.Vector3(clampedX, 0.45, 1.45));
  }

  if (state.combo > wasCombo) { state.hitStop = 0.06; flashScreen('gold'); showCombo(state.combo); }
  const aliveCount = slices.filter((s) => s.alive).length;
  dom.stageMeterEl.style.width = `${Math.round((1 - aliveCount / slices.length) * 100)}%`;

  if (aliveCount === 0) {
    cutGuide.visible = false;
    scene.remove(sliceable.root);
    state.currentSliceable = null;
    state.awaitingSweep = true;
    dom.stageHintEl.textContent = t('hint_sweep_cubes');
    dom.stageBadgeEl.textContent = t('to_bowl_badge');
    dom.stageActionsEl.style.display = 'flex';
    dom.sweepBtn.classList.remove('hidden');
  } else {
    updateCutGuidePosition();
  }
}

function performGrateStroke() {
  if (state.phase !== 'CHOP' || !state.currentItem?.grate || !state.currentGrateMesh) return;
  const item = state.currentItem;
  state.grateProgress = Math.min(100, state.grateProgress + 16);
  state.grateStroke = 1.0;
  sfx.playGrate();
  for (let i = 0; i < 4; i++) spawnSaladCubeAt(item, (Math.random() - 0.5) * 0.55, 1.68 + (Math.random() - 0.5) * 0.25, 0.56, false);
  addScore(45, t('pop_grate'), new THREE.Vector3(0, 0.85, 1.75));
  dom.stageBadgeEl.textContent = t('grate_badge', { pct: Math.round(state.grateProgress) });
  dom.stageMeterEl.style.width = `${Math.round(state.grateProgress)}%`;
  state.currentGrateMesh.scale.setScalar(Math.max(0.26, 0.84 * (1 - state.grateProgress / 115)));

  if (state.grateProgress >= 100) {
    scene.remove(state.currentGrateMesh);
    state.currentGrateMesh = null;
    grater.visible = false;
    state.awaitingSweep = true;
    dom.stageHintEl.textContent = t('hint_sweep_grated');
    dom.stageBadgeEl.textContent = t('to_bowl_badge');
    dom.stageActionsEl.style.display = 'flex';
    dom.sweepBtn.classList.remove('hidden');
  }
}

function executeSweepToBowl() {
  if (!state.awaitingSweep) return;
  state.awaitingSweep = false;
  dom.sweepBtn.classList.add('hidden');
  dom.stageActionsEl.style.display = 'none';
  const curType = state.currentItem?.type;
  launchBoardCubesToBowl();
  if (state.recipe === 'shuba' && curType && shubaLayers.map.has(curType)) {
    const layer = shubaLayers.map.get(curType);
    layer.visible = true;
    layer.scale.set(0.2, 1, 0.2);
    let prog = 0;
    const iv = setInterval(() => {
      prog = Math.min(1, prog + 0.08);
      const s = 0.2 + 0.8 * (1 - Math.pow(1 - prog, 3));
      layer.scale.set(s, 1, s);
      if (prog >= 1) clearInterval(iv);
    }, 16);
  }
  addScore(45, t('pop_sweep'), new THREE.Vector3(0, 0.55, 0.6));
  state.chopIdx++;
  schedule(spawnNextChopItem, 680);
}

function yeetSaboteur(dirSign = 1) {
  if (state.phase !== 'CHOP' || !state.currentItem?.saboteur || !state.currentSaboteurMesh) return;
  sfx.playYeet();
  state.saboteursYeeted++;
  const flyingMesh = state.currentSaboteurMesh;
  state.currentSaboteurMesh = null;
  state.currentItem = null;
  addScore(350, t('pop_yeet'), flyingMesh.position);
  spawnSparks(flyingMesh.position, 0x6bcb77, 14, 3.4);
  const vel = new THREE.Vector3(dirSign * 5.2, 5.0, -3.2);
  const iv = setInterval(() => {
    flyingMesh.position.addScaledVector(vel, 0.032);
    vel.y -= 9.8 * 0.032;
    flyingMesh.rotation.z += dirSign * 0.35;
    if (flyingMesh.position.y < -2 || Math.abs(flyingMesh.position.x) > 9) { clearInterval(iv); scene.remove(flyingMesh); }
  }, 16);
  state.chopIdx++;
  schedule(spawnNextChopItem, 420);
}

// ---------- Stage 2: Peas & Cat Barsik ----------
function enterPeasStage() {
  state.phase = 'PEAS';
  updateStepDots(2);
  showOnlyPanel(dom.playPanel);
  dom.stageBadgeEl.classList.remove('alert');
  dom.stageTitleEl.textContent = state.recipe === 'shuba' ? t('stage_peas_shuba') : t('stage_peas_olivier');
  dom.stageBadgeEl.textContent = `0 / ${state.peasGoal}`;
  dom.stageMeterEl.style.width = '0%';
  dom.stageHintEl.textContent = t('hint_peas');
  peaCan.visible = true;
  peaCan.position.set(0, 2.16, -0.85);
  state.canX = 0; state.canTargetX = 0; state.isPouringPeas = false;
  state.peasCaught = 0; state.peasSpilled = 0; state.catWave = 0; state.catActive = false;
  showToast(t('toast_peas'));
  if (!grandmaCalledThisRun) {
    schedule(() => startGrandmaCall(), 1400);
  }
}

function spawnCatAttack() {
  if (state.catActive || state.phase !== 'PEAS') return;
  state.catActive = true;
  state.catWave++;
  state.catSide = state.catWave % 2 === 1 ? 1 : -1;
  state.catTimeLeft = 2.0;
  catPaw.visible = true;
  flashScreen('red');
  catPaw.scale.x = state.catSide === -1 ? 1 : -1;
  catPaw.rotation.y = state.catSide * 0.25;
  catPaw.rotation.z = state.catSide * 0.18;
  sfx.playMeow(false);
  showToast(t('toast_cat_attack'), true);
}

function shooCatPaw() {
  if (!state.catActive) return;
  state.catActive = false;
  catPaw.visible = false;
  state.catsShooed++;
  sfx.playMeow(true);
  sfx.playCheckpoint(2);
  addScore(320, t('pop_cat_shoo'), catPaw.position);
  spawnSparks(catPaw.position, 0xf6c453, 14, 3.0);
}

// ---------- Stage 3: Mayo Checkpoints ----------
function enterMayoStage() {
  state.phase = 'MAYO';
  state.catActive = false; state.isPouringPeas = false;
  catPaw.visible = false; peaCan.visible = false; hideBeam();
  fallingPeas.splice(0).forEach((p) => scene.remove(p.mesh));
  tablePeas.splice(0).forEach((p) => scene.remove(p.mesh));
  updateStepDots(3);
  showOnlyPanel(dom.playPanel);
  dom.gostZoneEl.classList.remove('hidden');
  dom.stageBadgeEl.classList.remove('alert');
  dom.stageTitleEl.textContent = t('stage_mayo');
  dom.stageBadgeEl.textContent = '0% • 0/8';
  dom.stageMeterEl.style.width = '0%';
  dom.stageHintEl.textContent = t('hint_mayo');
  state.mayoPercent = 0; state.mayoCheckpointsHit = 0;
  mayoCheckpoints.forEach((cp) => { cp.hit = false; cp.mesh.visible = true; cp.mesh.material.color.setHex(0xf6c453); cp.mesh.scale.setScalar(1); });
  mayoPack.group.visible = true;
  mayoPack.group.position.set(0, 1.46, -0.85);
  state.mayoTargetPos.set(0, 1.46, -0.85);
  showToast(t('toast_mayo'));
  if (!grandmaCalledThisRun) {
    schedule(() => startGrandmaCall(), 900);
  }
  if (!corkShownThisRun) {
    schedule(() => spawnCorkBonus(), 1800);
  }
}

function addMayoAtBowlLocal(lx, lz) {
  const r = Math.hypot(lx, lz);
  if (r > 1.24) return;
  const pt = new THREE.Vector3(lx, 0.78 + (1 - Math.min(1, r / 1.25)) * 0.22, lz);
  if (state.lastMayoPt && state.lastMayoPt.distanceTo(pt) < 0.095) return;
  const steps = state.lastMayoPt ? Math.min(4, Math.max(1, Math.floor(state.lastMayoPt.distanceTo(pt) / 0.09))) : 1;

  for (let s = 1; s <= steps; s++) {
    const p = state.lastMayoPt ? state.lastMayoPt.clone().lerp(pt, s / steps) : pt.clone();
    const bead = new THREE.Mesh(mayoBeadGeo, sharedMayoMat);
    bead.scale.set(1.15, 0.58, 1.15);
    bead.position.copy(p);
    bowl.group.add(bead);
    mayoBeads.push({ mesh: bead, baseScale: bead.scale.clone() });

    for (const cp of mayoCheckpoints) {
      if (!cp.hit && Math.hypot(p.x - cp.pos.x, p.z - cp.pos.z) < 0.25) {
        cp.hit = true; cp.mesh.visible = false; state.mayoCheckpointsHit++;
        sfx.playCheckpoint(state.mayoCheckpointsHit);
        const w = cp.pos.clone().add(bowl.group.position);
        spawnSparks(w, 0x6bcb77, 7, 2.2);
        addScore(80, t('pop_mayo_ring', { n: state.mayoCheckpointsHit }), w);
        if (state.mayoCheckpointsHit === 8) addScore(300, t('pop_mayo_pattern'), bowl.group.position);
      }
    }
  }
  state.lastMayoPt = pt;
  state.mayoPercent = Math.min(100, state.mayoPercent + 1.85 * steps);
  sfx.playMayoSquirt();
  dom.stageMeterEl.style.width = `${Math.min(100, (state.mayoPercent / 115) * 100)}%`;
  const pct = Math.round(state.mayoPercent);
  dom.stageBadgeEl.textContent = `${pct}% • ${state.mayoCheckpointsHit}/8`;
  dom.stageBadgeEl.classList.toggle('alert', pct > 84);
  if (state.mayoPercent >= 35 && dom.finishMayoBtn.classList.contains('hidden')) {
    dom.stageActionsEl.style.display = 'flex';
    dom.finishMayoBtn.classList.remove('hidden');
  }
  if (state.mayoPercent >= 98) completeMayoStage(true);
}

function completeMayoStage(overfilled = false) {
  if (state.phase !== 'MAYO') return;
  const pct = Math.round(state.mayoPercent);
  mayoCheckpoints.forEach((cp) => (cp.mesh.visible = false));
  mayoPack.group.visible = false;
  dom.gostZoneEl.classList.add('hidden');
  dom.finishMayoBtn.classList.add('hidden');
  dom.stageActionsEl.style.display = 'none';
  dom.stageBadgeEl.classList.remove('alert');
  if (overfilled) {
    addScore(-200, t('pop_mayo_over'), bowl.group.position);
    loseLife(t('life_mayo_over'));
    if (state.lives <= 0 && !state.endless) return;
  } else if (pct >= 64 && pct <= 74) {
    sfx.playBowlToss();
    addScore(750, t('pop_mayo_sniper', { pct }), bowl.group.position);
  } else if (pct >= 54 && pct <= 84) {
    addScore(400, t('pop_mayo_close', { pct }), bowl.group.position);
  } else {
    addScore(180, t('pop_mayo_dry', { pct }), bowl.group.position);
  }
  enterStirStage();
}

// ---------- Stage 4: Stir / Smooth ----------
function enterStirStage() {
  state.phase = 'STIR';
  updateStepDots(4);
  showOnlyPanel(dom.playPanel);
  dom.rpmWrapEl.classList.remove('hidden');
  dom.stageTitleEl.textContent = state.recipe === 'shuba' ? t('stage_stir_shuba') : t('stage_stir_olivier');
  dom.stageBadgeEl.textContent = '0%';
  dom.stageMeterEl.style.width = '0%';
  dom.rpmFillEl.style.width = '0%';
  dom.rpmStatusEl.textContent = t('rpm_default');
  if (!grandmaCalledThisRun) {
    schedule(() => startGrandmaCall(), 800);
  }
  if (!corkShownThisRun) {
    schedule(() => spawnCorkBonus(), 1200);
  }
  dom.stageHintEl.textContent = state.recipe === 'shuba' ? t('hint_stir_shuba') : t('hint_stir_olivier');
  state.mixProgress = 0; state.stirRpm = 0;
  woodenSpoon.visible = true;
  bowl.mound.visible = false;
  bowl.mound.scale.set(0.88, 0.06, 0.88);
  showToast(t('toast_stir'));
}

function advanceStir(deltaAmount) {
  if (state.phase !== 'STIR') return;
  state.stirRpm = Math.min(100, state.stirRpm + deltaAmount * 78);
  const inSweet = state.stirRpm >= 55 && state.stirRpm <= 85;
  const overspeed = state.stirRpm > 88;
  state.mixProgress = Math.min(100, state.mixProgress + deltaAmount * 14.5 * (inSweet ? 2.15 : overspeed ? 0.55 : 1.0));
  sfx.playStir(state.stirRpm / 22);

  if (inSweet) {
    state.stirBonusAcc += deltaAmount;
    if (state.stirBonusAcc >= 0.45) { state.stirBonusAcc = 0; addScore(35, t('pop_turbo'), bowl.group.position); }
  }
  if (overspeed && state.stirSpillCooldown <= 0 && bowlCubes.length > 0 && state.recipe !== 'shuba') {
    state.stirSpillCooldown = 0.34;
    state.cameraShake = 0.08;
    sfx.playWoodMiss();
    const item = bowlCubes.pop();
    const wp = item.mesh.position.clone().add(bowl.group.position);
    bowl.group.remove(item.mesh);
    item.mesh.position.copy(wp);
    scene.add(item.mesh);
    const ang = Math.random() * Math.PI * 2;
    flungCubes.push({ mesh: item.mesh, vel: new THREE.Vector3(Math.cos(ang) * 3.1, 2.8 + Math.random() * 1.4, Math.sin(ang) * 3.1) });
    addScore(-50, t('pop_spilled_cube'), bowl.group.position);
  }

  const pct = Math.round(state.mixProgress);
  dom.stageMeterEl.style.width = `${pct}%`;
  dom.stageBadgeEl.textContent = `${pct}%`;
  const mixT = state.mixProgress / 100;
  if (state.recipe !== 'shuba' && mixT > 0.06) {
    bowl.mound.visible = true;
    bowl.moundMat.color.setHex(0xe6cfa8).lerp(new THREE.Color(0xfff5dc), mixT * 0.85);
    bowl.mound.scale.set(0.88, THREE.MathUtils.lerp(0.08, 0.46, mixT), 0.88);
  }
  mayoBeads.forEach((b) => { b.mesh.scale.copy(b.baseScale).multiplyScalar(Math.max(0.01, 1 - mixT * 1.05)); if (mixT > 0.96) b.mesh.visible = false; });

  if (state.mixProgress >= 100) {
    woodenSpoon.visible = false;
    stopGrandmaCall();
    dom.rpmWrapEl.classList.add('hidden');
    addScore(500, t('pop_stir_done'), bowl.group.position);
    sfx.playBowlToss();
    enterGarnishStage();
  }
}

// ---------- Stage 5: Garnish Drop ----------
function enterGarnishStage() {
  state.phase = 'GARNISH';
  updateStepDots(5);
  showOnlyPanel(dom.garnishPanel);
  bowl.group.position.x = 0;
  state.garnishIdx = 0; state.garnishBullseyes = 0;
  bullseyeGroup.visible = true;
  spawnNextGarnishDropper();
  showToast(t('toast_garnish'));
}

function spawnNextGarnishDropper() {
  if (state.phase !== 'GARNISH') return;
  if (state.garnishIdx >= GARNISH_QUEUE.length) {
    bullseyeGroup.visible = false;
    hideBeam();
    if (!state.endless && state.timeLeft > 0) {
      const bonus = Math.ceil(state.timeLeft) * 45;
      addScore(bonus, t('pop_time_bonus', { pts: bonus }), bowl.group.position);
    }
    finishRun(null);
    return;
  }
  const def = GARNISH_QUEUE[state.garnishIdx];
  const mesh = createGarnishMesh(def.kind);
  mesh.position.set(-1.1, 2.25, -0.85 + def.spot.z);
  scene.add(mesh);
  bullseyeGroup.position.set(def.spot.x, 0.94, def.spot.z);
  dom.garnishCountEl.textContent = `${state.garnishIdx + 1} / ${GARNISH_QUEUE.length}`;
  dom.garnishLabelEl.textContent = t(def.labelKey);
  dom.dropGarnishBtn.disabled = false;
  state.activeGarnish = { mesh, kind: def.kind, dropping: false, phase: -Math.PI / 2, speed: def.speed, velY: 0, targetSpot: def.spot.clone() };
}

function triggerGarnishDrop() {
  if (state.phase !== 'GARNISH' || !state.activeGarnish || state.activeGarnish.dropping) return;
  state.activeGarnish.dropping = true;
  state.activeGarnish.velY = -1.2;
  dom.dropGarnishBtn.disabled = true;
  sfx.haptic('light');
}

// ---------- Finale ----------
function spawnFinaleConfetti() {
  const confMats = [0xf6c453, 0xe84855, 0x6bcb77, 0x70c1ff, 0xfff9ec].map((c) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
  for (let i = 0; i < 65; i++) {
    const mesh = new THREE.Mesh(confettiGeo, confMats[i % confMats.length]);
    mesh.position.set((Math.random() - 0.5) * 1.4, 1.8 + Math.random() * 1.2, -0.85 + (Math.random() - 0.5) * 1.4);
    scene.add(mesh);
    confettiList.push({ mesh, vel: new THREE.Vector3((Math.random() - 0.5) * 3.8, 2.2 + Math.random() * 3.2, (Math.random() - 0.5) * 3.8), rotVel: new THREE.Vector3(Math.random() * 8, Math.random() * 8, Math.random() * 8), life: 3.8 + Math.random() * 1.8 });
  }
}

function finishRun(failReason = null) {
  if (state.phase === 'FINALE') return;
  state.phase = 'FINALE';
  state.earlyFailReason = failReason;
  updateStepDots(0);
  aimLine.visible = false; hideBeam(); knife.wrapper.visible = false; cutGuide.visible = false;
  peaCan.visible = false; catPaw.visible = false; mayoPack.group.visible = false;
  mayoCheckpoints.forEach((cp) => (cp.mesh.visible = false));
  woodenSpoon.visible = false; bullseyeGroup.visible = false; grater.visible = false;
  stopGrandmaCall();
  clearCorkBonus();
  grandmaEffect = null;
  grandmaEffectTimer = 0;
  dom.rpmWrapEl.classList.add('hidden');
  if (state.activeGarnish?.mesh) { scene.remove(state.activeGarnish.mesh); state.activeGarnish = null; }

  try { localStorage.setItem('olivier_played_once', '1'); dom.endlessBtn.classList.remove('hidden'); } catch {}

  if (state.endless && !failReason) {
    state.saladsCompleted++;
    sfx.playChimes();
    spawnFinaleConfetti();
    addScore(500);
    showToast(t('toast_endless_next', { n: state.saladsCompleted }), false, 2200);
    schedule(() => { if (state.endless) startNewGame({ keepScore: true, endless: true }); }, 1500);
    return;
  }

  const pct = Math.round(state.mayoPercent);
  const accPct = state.totalChops > 0 ? Math.round((state.accurateChops / state.totalChops) * 100) : 0;
  const mistakeHeavy = (!state.endless && state.lives <= 1) || (state.totalChops > 0 && accPct < 55);
  let gradeKey = 'grade_a';
  let titleKey = pickTitleKey(state.recipe === 'shuba' ? 'title_pool_a_shuba' : 'title_pool_a_olivier');
  let quoteKey = state.recipe === 'shuba' ? 'quote_a_shuba' : 'quote_a_olivier';

  if (failReason === 'hearts') {
    sfx.playPenalty();
    gradeKey = 'grade_fail';
    titleKey = pickTitleKey('title_pool_fail');
    quoteKey = 'quote_fail';
  } else if (failReason === 'time') {
    sfx.playChimes();
    gradeKey = 'grade_time';
    titleKey = pickTitleKey('title_pool_time');
    quoteKey = 'quote_time';
  } else {
    sfx.playChimes();
    spawnFinaleConfetti();
    if (state.score >= 6800) {
      gradeKey = 'grade_splus';
      titleKey = pickTitleKey(state.recipe === 'shuba' ? 'title_pool_splus_shuba' : 'title_pool_splus_olivier');
    } else if (mistakeHeavy) {
      gradeKey = 'grade_sloppy';
      titleKey = pickTitleKey('title_pool_sloppy');
      quoteKey = 'quote_sloppy';
    } else if (state.score >= 4800) {
      gradeKey = 'grade_s';
      titleKey = pickTitleKey('title_pool_s');
    }
  }

  state.verdictKeys = { gradeKey, titleKey, quoteKey };
  dom.verdictGradeEl.textContent = t(gradeKey);
  dom.verdictTitleEl.textContent = t(titleKey);
  dom.verdictQuoteEl.textContent = t(quoteKey);
  dom.stScoreEl.textContent = String(state.score);
  dom.stCubesEl.textContent = `${accPct}%`;
  dom.stMayoEl.textContent = `${pct}%`;
  showOnlyPanel(dom.finalePanel);
  renderMiniLeaderboards();
  saveScoreToLeaderboard(state.score, tRu(titleKey), bowlCubes.length, (s) => showToast(t('toast_new_record', { s })), state.recipe).finally(() => refreshMiniLeaderboards(state.recipe));
}

// ---------- Pointer Controls ----------
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
const boardPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.2);
const mayoPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.92);
const hitVec = new THREE.Vector3();
let pointerDown = false, downPos = { x: 0, y: 0 }, lastPointerX = 0;
const updateNDC = (cx, cy) => { pointerNDC.x = (cx / window.innerWidth) * 2 - 1; pointerNDC.y = -(cy / window.innerHeight) * 2 + 1; };

dom.canvas.addEventListener('pointerdown', (e) => {
  sfx.init();
  pointerDown = true; downPos = { x: e.clientX, y: e.clientY }; lastPointerX = e.clientX;
  updateNDC(e.clientX, e.clientY);
  raycaster.setFromCamera(pointerNDC, camera);

  // Catch bonus golden champagne cork first so it always feels instant & generous!
  if (corkActive && corkState !== 'fall' && corkBonus.visible) {
    const corkScreen = corkBonus.position.clone().project(camera);
    const cx = (corkScreen.x * 0.5 + 0.5) * window.innerWidth;
    const cy = (-corkScreen.y * 0.5 + 0.5) * window.innerHeight;
    if (raycaster.intersectObject(corkBonus, true).length > 0 || Math.hypot(e.clientX - cx, e.clientY - cy) < 68) {
      catchCorkBonus();
      return;
    }
  }

  // Interactive kitchen props & Easter eggs (unique sound for each!)
  if (state.phase === 'TITLE' || state.phase === 'FINALE' || state.phase === 'CHOP') {
    if (env.kenneyCat && raycaster.intersectObject(env.kenneyCat, true).length > 0) {
      catBounce = 1.0;
      sfx.playMeow(false);
      spawnSparks(env.kenneyCat.position.clone().add(new THREE.Vector3(0, 0.72, 0)), 0xf6c453, 10, 2.0);
      showToast(t('toast_cat'), false, 1600);
      return;
    }
    if (env.presents?.length && raycaster.intersectObjects(env.presents, true).length > 0) {
      presentBounce = 1.0;
      sfx.playGiftPop();
      const pos = env.presents[0].position.clone().add(new THREE.Vector3(0.3, 0.7, 0));
      spawnSparks(pos, 0xe84855, 10, 2.6);
      spawnSparks(pos, 0xf6c453, 10, 2.6);
      spawnSparks(pos, 0x6bcb77, 10, 2.6);
      showToast(t('toast_gift'), false, 1700);
      return;
    }
    if (env.nutcracker && raycaster.intersectObject(env.nutcracker, true).length > 0) {
      nutBounce = 1.0;
      sfx.playNutcrackerClack();
      spawnSparks(env.nutcracker.position.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xf6c453, 8, 1.8);
      showToast(t('toast_nut'), false, 1600);
      return;
    }
    if (env.snowman && raycaster.intersectObject(env.snowman, true).length > 0) {
      snowmanWave = 1.0;
      snowFlurry = 2.6;
      sfx.playSnowWhoosh();
      showToast(t('toast_snow'), false, 1600);
      return;
    }
    if (env.kenneyTree && raycaster.intersectObject(env.kenneyTree, true).length > 0) {
      treeShake = 1.0;
      sfx.playTreeRustle();
      spawnSparks(env.kenneyTree.position.clone().add(new THREE.Vector3(0, 2.1, 0.8)), 0xf6c453, 12, 2.4);
      showToast(t('toast_tree'), false, 1400);
      return;
    }
    if (env.candle && raycaster.intersectObject(env.candle.group, true).length > 0) {
      env.candle.lit = !env.candle.lit; sfx.playScrape(); return;
    }
    if (env.flutesGroup && raycaster.intersectObject(env.flutesGroup, true).length > 0) {
      sfx.playGlassClink();
      spawnSparks(env.flutesGroup.position.clone().add(new THREE.Vector3(0, 1.15, 0)), 0xf6c453, 14, 2.4);
      showToast(t('toast_clink'), false, 1500);
      return;
    }
    if (env.mandarin && raycaster.intersectObject(env.mandarin, true).length > 0) {
      mandarinBounce = 1.0; sfx.playPeaPlink(3); return;
    }
  }

  // Draw with finger on frosted window glass in TITLE or FINALE!
  if ((state.phase === 'TITLE' || state.phase === 'FINALE') && env.windowGlass) {
    const wh = raycaster.intersectObject(env.windowGlass.mesh, false);
    if (wh.length > 0) {
      isDrawingWindow = true;
      wipeWindowAt(wh[0].uv);
      return;
    }
  }

  if (isDrawingWindow && pointerDown && env.windowGlass) {
    const wh = raycaster.intersectObject(env.windowGlass.mesh, false);
    if (wh.length > 0) wipeWindowAt(wh[0].uv);
    return;
  }
  if (state.phase === 'CHOP') {
    if (state.awaitingSweep) { executeSweepToBowl(); return; }
    if (state.currentItem?.grate) { performGrateStroke(); return; }
    if (!state.currentItem?.saboteur && raycaster.ray.intersectPlane(boardPlane, hitVec)) {
      state.aiming = true; state.gestureCut = false;
      state.aimX = THREE.MathUtils.clamp(hitVec.x, -1.55, 1.55);
      state.knifeTargetX = state.aimX;
      sfx.haptic('select');
    }
  } else if (state.phase === 'PEAS') {
    if (state.catActive) {
      const hits = raycaster.intersectObject(catPaw, true);
      const ps = catPaw.position.clone().project(camera);
      if (hits.length > 0 || Math.hypot(e.clientX - (ps.x * 0.5 + 0.5) * window.innerWidth, e.clientY - (-ps.y * 0.5 + 0.5) * window.innerHeight) < 92) {
        shooCatPaw(); return;
      }
    }
    state.isPouringPeas = true;
    state.canTargetX = THREE.MathUtils.clamp(pointerNDC.x * 1.65, -1.4, 1.4);
  } else if (state.phase === 'MAYO') {
    state.isDrawingMayo = true; state.lastMayoPt = null;
    if (raycaster.ray.intersectPlane(mayoPlane, hitVec)) {
      state.mayoTargetPos.set(hitVec.x, 1.38, hitVec.z);
      addMayoAtBowlLocal(hitVec.x - bowl.group.position.x, hitVec.z - bowl.group.position.z);
    }
  } else if (state.phase === 'STIR') {
    const bs = bowl.group.position.clone().project(camera);
    state.lastPointerAngle = Math.atan2(e.clientY - (-bs.y * 0.5 + 0.5) * window.innerHeight, e.clientX - (bs.x * 0.5 + 0.5) * window.innerWidth);
  } else if (state.phase === 'GARNISH') {
    triggerGarnishDrop();
  }
});

dom.canvas.addEventListener('pointermove', (e) => {
  updateNDC(e.clientX, e.clientY);
  raycaster.setFromCamera(pointerNDC, camera);
  if (isDrawingWindow && pointerDown && env.windowGlass) {
    const wh = raycaster.intersectObject(env.windowGlass.mesh, false);
    if (wh.length > 0) wipeWindowAt(wh[0].uv);
    return;
  }
  if (state.phase === 'CHOP') {
    if (raycaster.ray.intersectPlane(boardPlane, hitVec)) {
      state.knifeTargetX = THREE.MathUtils.clamp(hitVec.x, -1.4, 1.4);
      if (state.aiming) { state.aimX = THREE.MathUtils.clamp(hitVec.x, -1.55, 1.55); state.knifeTargetX = state.aimX; }
    }
    if (!pointerDown) return;
    const dx = e.clientX - downPos.x, dy = e.clientY - downPos.y;
    if (state.aiming && !state.gestureCut && dy > 46 && Math.abs(dx) < dy) {
      state.gestureCut = true; state.aiming = false; performSpatialChop(state.aimX, 1.45); return;
    }
    if (state.currentItem?.saboteur && Math.hypot(dx, dy) > 36) {
      pointerDown = false; yeetSaboteur(dx >= 0 ? 1 : -1);
    }
  } else if (state.phase === 'PEAS' && pointerDown && state.isPouringPeas) {
    state.canTargetX = THREE.MathUtils.clamp(pointerNDC.x * 1.75, -1.42, 1.42);
  } else if (state.phase === 'MAYO' && pointerDown && state.isDrawingMayo) {
    if (raycaster.ray.intersectPlane(mayoPlane, hitVec)) {
      state.mayoTargetPos.set(hitVec.x, 1.38, hitVec.z);
      addMayoAtBowlLocal(hitVec.x - bowl.group.position.x, hitVec.z - bowl.group.position.z);
    }
  } else if (state.phase === 'STIR' && pointerDown) {
    const bs = bowl.group.position.clone().project(camera);
    const ang = Math.atan2(e.clientY - (-bs.y * 0.5 + 0.5) * window.innerHeight, e.clientX - (bs.x * 0.5 + 0.5) * window.innerWidth);
    if (state.lastPointerAngle !== null) {
      let delta = ang - state.lastPointerAngle;
      if (delta > Math.PI) delta -= Math.PI * 2;
      if (delta < -Math.PI) delta += Math.PI * 2;
      const step = Math.max(Math.abs(delta), Math.abs(e.clientX - lastPointerX) * 0.008);
      if (step > 0.012) { state.spoonAngle += delta || (e.clientX > lastPointerX ? 0.12 : -0.12); advanceStir(Math.min(0.28, step * 0.42)); }
    }
    state.lastPointerAngle = ang; lastPointerX = e.clientX;
  } else if (state.phase === 'FINALE' && pointerDown) {
    state.finaleOrbitAngle -= (e.clientX - lastPointerX) * 0.01; lastPointerX = e.clientX;
  }
});

window.addEventListener('pointerup', (e) => {
  if (state.phase === 'CHOP' && state.aiming && !state.gestureCut) performSpatialChop(state.aimX, 1.45);
  state.aiming = false;
  if (pointerDown && state.phase === 'CHOP' && state.currentItem?.saboteur && Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) <= 36) performSpatialChop(0, 1.45);
  pointerDown = false; isDrawingWindow = false; state.isPouringPeas = false; state.isDrawingMayo = false; state.lastMayoPt = null; state.lastPointerAngle = null;
});

// ---------- Button Listeners ----------
try {
  if (localStorage.getItem('olivier_played_once') === '1') dom.endlessBtn.classList.remove('hidden');
  tg?.BackButton?.onClick(goToMenu);
} catch {}

function refreshActiveStageUI() {
  if (state.phase === 'CHOP' && state.currentItem) {
    dom.stageTitleEl.textContent = t(state.currentItem.titleKey);
    if (state.awaitingSweep) {
      dom.stageBadgeEl.textContent = t('to_bowl_badge');
      dom.stageHintEl.textContent = state.currentItem.grate ? t('hint_sweep_grated') : t('hint_sweep_cubes');
    } else if (state.currentItem.saboteur) {
      dom.stageBadgeEl.textContent = `⏱ ${state.saboteurFuse.toFixed(1)}${t('sec_unit')}`;
      dom.stageHintEl.textContent = t('hint_saboteur');
    } else if (state.currentItem.grate) {
      dom.stageBadgeEl.textContent = t('grate_badge', { pct: Math.round(state.grateProgress) });
      dom.stageHintEl.textContent = t('hint_grate');
    } else {
      dom.stageBadgeEl.textContent = t('combo_badge', { n: state.combo });
      dom.stageHintEl.textContent = t('hint_chop');
    }
  } else if (state.phase === 'PEAS') {
    dom.stageTitleEl.textContent = state.recipe === 'shuba' ? t('stage_peas_shuba') : t('stage_peas_olivier');
    dom.stageHintEl.textContent = t('hint_peas');
  } else if (state.phase === 'MAYO') {
    dom.stageTitleEl.textContent = t('stage_mayo');
    dom.stageHintEl.textContent = t('hint_mayo');
  } else if (state.phase === 'STIR') {
    dom.stageTitleEl.textContent = state.recipe === 'shuba' ? t('stage_stir_shuba') : t('stage_stir_olivier');
    dom.stageHintEl.textContent = state.recipe === 'shuba' ? t('hint_stir_shuba') : t('hint_stir_olivier');
    dom.rpmStatusEl.textContent = state.stirRpm > 88 ? t('rpm_fast') : state.stirRpm >= 55 ? t('rpm_turbo') : t('rpm_warm');
  } else if (state.phase === 'GARNISH' && state.garnishIdx < GARNISH_QUEUE.length) {
    dom.garnishLabelEl.textContent = t(GARNISH_QUEUE[state.garnishIdx].labelKey);
  } else if (state.phase === 'FINALE' && state.verdictKeys) {
    dom.verdictGradeEl.textContent = t(state.verdictKeys.gradeKey);
    dom.verdictTitleEl.textContent = t(state.verdictKeys.titleKey);
    dom.verdictQuoteEl.textContent = t(state.verdictKeys.quoteKey);
  }
}

dom.langBtn.addEventListener('click', () => { toggleLang(); applyI18n(); refreshActiveStageUI(); });
dom.grandmaAnswerBtn.addEventListener('click', triggerGrandmaCall);
dom.grandmaDismissBtn.addEventListener('click', stopGrandmaCall);
dom.menuBtn.addEventListener('click', goToMenu);
applyI18n();
dom.recipeOlivierBtn.addEventListener('click', () => setRecipeUI('olivier'));
dom.recipeShubaBtn.addEventListener('click', () => setRecipeUI('shuba'));
dom.sweepBtn.addEventListener('click', executeSweepToBowl);
dom.startBtn.addEventListener('click', () => startNewGame({ endless: false }));
dom.endlessBtn.addEventListener('click', () => startNewGame({ endless: true }));
dom.replayBtn.addEventListener('click', () => startNewGame({ endless: false }));
dom.finaleEndlessBtn.addEventListener('click', () => startNewGame({ endless: true }));
dom.finishMayoBtn.addEventListener('click', () => completeMayoStage(false));
dom.dropGarnishBtn.addEventListener('click', () => { sfx.init(); triggerGarnishDrop(); });
dom.muteBtn.addEventListener('click', () => { dom.muteBtn.textContent = sfx.toggleMute() ? '🔇' : '🔊'; });
dom.openLbBtn.addEventListener('click', () => { sfx.init(); openLeaderboardModal(state.recipe); });
dom.titleLbMini.addEventListener('click', () => { sfx.init(); openLeaderboardModal(state.recipe); });
dom.finaleLbBtn.addEventListener('click', () => openLeaderboardModal(state.recipe));
dom.finaleLbMini.addEventListener('click', () => openLeaderboardModal(state.recipe));
dom.lbTabOlivier.addEventListener('click', () => openLeaderboardModal('olivier'));
dom.lbTabShuba.addEventListener('click', () => openLeaderboardModal('shuba'));
dom.closeLbBtn.addEventListener('click', () => dom.lbModal.classList.add('hidden'));
dom.toggleViewBtn.addEventListener('click', () => {
  state.verdictMinimized = !state.verdictMinimized;
  dom.verdictStatsEl.classList.toggle('hidden', state.verdictMinimized);
  dom.verdictQuoteEl.classList.toggle('hidden', state.verdictMinimized);
  dom.verdictBtnsEl.classList.toggle('hidden', state.verdictMinimized);
  if (state.verdictMinimized) dom.finaleLbMini.classList.add('hidden');
  else renderMiniLeaderboards();
});
dom.shareBtn.addEventListener('click', () => shareScore(state.score, state.recipe === 'shuba' ? t('title_shuba') : t('title_olivier'), dom.verdictTitleEl.textContent));

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------- Camera & 60 FPS Loop ----------
const camCurrentPos = new THREE.Vector3(0, 3.6, 5.2);
const camCurrentLook = new THREE.Vector3(0, 0.55, 0.1);
const clock = new THREE.Clock();

function getCameraTarget(elapsed) {
  const aspect = window.innerWidth / Math.max(1, window.innerHeight);
  const z = aspect < 0.85 ? Math.min(1.76, 0.86 / Math.max(0.45, aspect)) : 1.0;
  if (state.phase === 'TITLE') return { pos: new THREE.Vector3(Math.sin(elapsed * 0.45) * 0.75, 3.25 * z, 4.85 * z), look: new THREE.Vector3(-0.15, 0.35, -0.35) };
  if (state.phase === 'CHOP') return { pos: new THREE.Vector3(0, 3.05 * z, 4.35 * z), look: new THREE.Vector3(0, 0.14, 0.46) };
  if (state.phase === 'PEAS') return { pos: new THREE.Vector3(0, 3.15 * z, 3.75 * z), look: new THREE.Vector3(0, 0.88, -0.85) };
  if (state.phase === 'MAYO') return { pos: new THREE.Vector3(0, 4.3 * z, 1.65 * z), look: new THREE.Vector3(0, 0.58, -0.92) };
  if (state.phase === 'STIR') return { pos: new THREE.Vector3(0, 3.95 * z, 1.95 * z), look: new THREE.Vector3(0, 0.52, -0.9) };
  if (state.phase === 'GARNISH') return { pos: new THREE.Vector3(0, 3.2 * z, 2.85 * z), look: new THREE.Vector3(0, 0.62, -0.88) };
  const r = 3.35 * z;
  return { pos: new THREE.Vector3(Math.sin(state.finaleOrbitAngle) * r, 2.4 * z, -0.85 + Math.cos(state.finaleOrbitAngle) * r), look: new THREE.Vector3(0, 0.38, -0.85) };
}

function animate() {
  requestAnimationFrame(animate);
  const rawDt = Math.min(0.05, clock.getDelta());
  const dt = state.hitStop > 0 ? ((state.hitStop -= rawDt), rawDt * 0.1) : rawDt;
  const elapsed = clock.elapsedTime;
  const isPlaying = ['CHOP', 'PEAS', 'MAYO', 'STIR', 'GARNISH'].includes(state.phase);

  if (isPlaying && !state.endless) {
    state.timeLeft = Math.max(0, state.timeLeft - rawDt);
    updateTimerHUD();
    const curSec = Math.ceil(state.timeLeft);
    if (curSec <= 10 && curSec > 0 && curSec !== lastTickSec) { lastTickSec = curSec; sfx.playTick(); }
    if (state.timeLeft <= 0) finishRun('time');
  } else if (!isPlaying) lastTickSec = -1;

  const targetCam = getCameraTarget(elapsed);
  camCurrentPos.lerp(targetCam.pos, 1 - Math.exp(-3.4 * dt));
  camCurrentLook.lerp(targetCam.look, 1 - Math.exp(-4.0 * dt));
  camera.position.copy(camCurrentPos);
  if (state.cameraShake > 0.001) {
    camera.position.x += (Math.random() - 0.5) * state.cameraShake;
    camera.position.y += (Math.random() - 0.5) * state.cameraShake;
    state.cameraShake *= Math.exp(-16 * dt);
  }
  camera.lookAt(camCurrentLook);

  // Environment life
  const glowBoost = isPlaying && !state.endless && state.timeLeft < 20 ? 1 + (20 - state.timeLeft) * 0.035 : 1.0;
  env.bulbs.forEach((b) => {
    const p = 0.72 + 0.28 * Math.sin(elapsed * 3.1 + b.phase);
    b.mesh.material.color.copy(b.baseColor).multiplyScalar(p);
    if (b.halo) b.halo.material.opacity = 0.38 * p * glowBoost;
  });
  env.bokehItems?.forEach((bk) => (bk.sprite.position.y = bk.baseY + Math.sin(elapsed * 0.6 + bk.phase) * 0.18));
  if (env.candle) {
    const fl = 0.9 + 0.14 * Math.sin(elapsed * 16) + 0.06 * Math.cos(elapsed * 27);
    env.candle.flame.visible = env.candle.lit;
    if (env.candle.core) env.candle.core.visible = env.candle.lit;
    if (env.candle.halo) env.candle.halo.visible = env.candle.lit;
    if (env.candle.lit) {
      env.candle.flame.scale.set(0.22 * (0.94 + 0.08 * Math.sin(elapsed * 11)), 0.34 * fl, 1);
      env.candle.flame.position.x = Math.sin(elapsed * 8) * 0.012;
      if (env.candle.core) {
        env.candle.core.scale.set(0.11, 0.19 * (0.92 + 0.12 * fl), 1);
        env.candle.core.position.x = Math.sin(elapsed * 9 + 0.5) * 0.008;
      }
      if (env.candle.halo) env.candle.halo.material.opacity = 0.58 * fl;
      env.candle.light.intensity = 1.65 * fl * glowBoost;
    } else env.candle.light.intensity = 0;
  }
  if (env.bonfire) {
    env.bonfire.tongues?.forEach((t) => {
      const wave = 0.86 + 0.18 * Math.sin(elapsed * t.speed + t.phase) + 0.08 * Math.cos(elapsed * t.speed * 1.7 + t.phase);
      t.sprite.scale.set(t.w * (0.94 + 0.1 * Math.cos(elapsed * 9 + t.phase)), t.h * wave, 1);
      t.sprite.position.x = t.x + Math.sin(elapsed * 6.5 + t.phase) * 0.035;
      t.sprite.material.opacity = t.op * (0.88 + 0.14 * Math.sin(elapsed * 11 + t.phase));
    });
    env.bonfire.embers?.forEach((e) => {
      e.phase = (e.phase + dt * 0.45) % 1.0;
      const p = e.phase;
      e.sprite.position.set(e.xOff + Math.sin(elapsed * 3.5 + p * 8) * 0.12, 0.25 + p * 1.15, 0.02);
      e.sprite.material.opacity = Math.sin(p * Math.PI) * 0.9;
      e.sprite.scale.setScalar(0.06 + (1 - p) * 0.045);
    });
    env.bonfire.glow.material.opacity = 0.22 + 0.1 * Math.sin(elapsed * 10);
  }
  if (mandarinBounce > 0.001 && env.mandarin) {
    mandarinBounce = Math.max(0, mandarinBounce - dt * 2.2);
    env.mandarin.position.y = 0.16 + Math.abs(Math.sin(mandarinBounce * Math.PI * 2.5)) * 0.28 * mandarinBounce;
    env.mandarin.rotation.z += dt * 7 * mandarinBounce;
  }
  if (catBounce > 0.001 && env.kenneyCat) {
    catBounce = Math.max(0, catBounce - dt * 2.4);
    env.kenneyCat.position.y = -0.18 + Math.abs(Math.sin(catBounce * Math.PI * 2)) * 0.26 * catBounce;
    env.kenneyCat.rotation.y = 0.82 + Math.sin(catBounce * Math.PI * 3) * 0.22 * catBounce;
  }
  if (presentBounce > 0.001 && env.presents?.length) {
    presentBounce = Math.max(0, presentBounce - dt * 2.0);
    const hop = Math.abs(Math.sin(presentBounce * Math.PI * 2.5)) * 0.22 * presentBounce;
    env.presents.forEach((p, idx) => {
      p.position.y = -0.18 + hop * (idx === 0 ? 1 : 0.8);
      p.rotation.z = Math.sin(presentBounce * Math.PI * 5 + idx) * 0.12 * presentBounce;
    });
  }
  if (nutBounce > 0.001 && env.nutcracker) {
    nutBounce = Math.max(0, nutBounce - dt * 2.4);
    env.nutcracker.position.y = -0.18 + Math.abs(Math.sin(nutBounce * Math.PI * 3)) * 0.18 * nutBounce;
    env.nutcracker.rotation.z = Math.sin(nutBounce * Math.PI * 6) * 0.1 * nutBounce;
  }
  if (snowmanWave > 0.001 && env.snowman) {
    snowmanWave = Math.max(0, snowmanWave - dt * 1.6);
    env.snowman.position.y = 1.06 + Math.abs(Math.sin(snowmanWave * Math.PI * 2)) * 0.12 * snowmanWave;
    env.snowman.rotation.z = Math.sin(snowmanWave * Math.PI * 5) * 0.18 * snowmanWave;
  }
  if (treeShake > 0.001 && env.kenneyTree) {
    treeShake = Math.max(0, treeShake - dt * 2.0);
    env.kenneyTree.rotation.z = Math.sin(treeShake * Math.PI * 7) * 0.055 * treeShake;
  }
  if (corkActive && corkBonus.visible) {
    corkTime += dt;
    const ring = corkBonus.getObjectByName('corkRing');
    const halo = corkBonus.getObjectByName('corkHalo');
    if (ring) { ring.rotation.x += dt * 3.4; ring.rotation.y += dt * 2.6; }
    if (halo) halo.material.opacity = 0.48 + 0.2 * Math.sin(elapsed * 9);
    if (corkState === 'fly') {
      const k = Math.min(1, corkTime / 0.52);
      const ease = 1 - Math.pow(1 - k, 3);
      corkBonus.position.lerpVectors(corkStartPos, corkHoverPos, ease);
      corkBonus.position.y += Math.sin(k * Math.PI) * 0.72;
      corkBonus.rotation.z = k * Math.PI * 2;
      if (k >= 1) { corkState = 'hover'; corkTime = 0; }
    } else if (corkState === 'hover') {
      corkBonus.position.x = corkHoverPos.x + Math.sin(corkTime * 2.6) * 0.55;
      corkBonus.position.y = corkHoverPos.y + Math.sin(corkTime * 4.8) * 0.16;
      corkBonus.rotation.z += dt * 2.2;
      corkBonus.rotation.y += dt * 1.8;
      if (corkTime >= 3.8) {
        corkState = 'fall';
        corkTime = 0;
        corkVel.set(-1.6, 1.4, 0.5);
      }
    } else if (corkState === 'fall') {
      corkVel.y -= 7.8 * dt;
      corkBonus.position.addScaledVector(corkVel, dt);
      corkBonus.rotation.z += dt * 6;
      if (corkBonus.position.y < -1.5) clearCorkBonus();
    }
  }
  if (snowFlurry > 0) snowFlurry = Math.max(0, snowFlurry - dt);
  if (grandmaEffectTimer > 0) {
    grandmaEffectTimer = Math.max(0, grandmaEffectTimer - dt);
    if (grandmaEffect === 'balcony') {
      scene.background.lerp(new THREE.Color(0x0d2142), 1 - Math.exp(-3 * dt));
      if (state.phase === 'STIR') state.stirRpm = Math.min(state.stirRpm, 78);
    }
    if (grandmaEffectTimer <= 0) {
      grandmaEffect = null;
    }
  } else {
    scene.background.lerp(new THREE.Color(0x131b2e), 1 - Math.exp(-2 * dt));
  }

  const steamHot = (state.phase === 'CHOP' && (state.currentItem?.type === 'potato' || state.currentItem?.type === 'egg')) || ['TITLE', 'GARNISH', 'FINALE'].includes(state.phase);
  const steamBase = state.phase === 'CHOP' ? new THREE.Vector3(0, 0.55, 1.45) : new THREE.Vector3(bowl.group.position.x, 1.05, bowl.group.position.z);
  steamWisps.forEach((w) => {
    w.phase = (w.phase + dt * 0.42) % 1.0;
    const t = w.phase;
    w.sprite.position.set(steamBase.x + w.xOff + Math.sin(elapsed * 1.4 + t * 4) * 0.18, steamBase.y + t * 1.25, steamBase.z + w.zOff);
    w.sprite.material.opacity = steamHot ? Math.sin(t * Math.PI) * 0.34 : 0;
    w.sprite.scale.setScalar(0.55 + t * 0.9);
  });

  if (env.sleepingCat && env.sleepingCat.group.visible) {
    const breath = Math.sin(elapsed * 2.1);
    env.sleepingCat.body.scale.y = 0.56 + breath * 0.04;
    env.sleepingCat.head.position.y = 0.24 + breath * 0.015;
    env.sleepingCat.tail.rotation.y = Math.sin(elapsed * 1.4) * 0.16;
  }

  if (env.catEyes) {
    if (state.phase === 'PEAS' && !state.catActive && state.peasCaught >= 6 && state.peasCaught < 8) { env.catEyes.visible = true; env.catEyes.position.set(1.45, 0.62, -1.65); }
    else if (state.phase === 'PEAS' && !state.catActive && state.peasCaught >= 18 && state.peasCaught < 20) { env.catEyes.visible = true; env.catEyes.position.set(-1.45, 0.62, -1.65); }
    else env.catEyes.visible = false;
  }

  const sp = snowGeo.attributes.position;
  const snowSpeed = snowFlurry > 0 ? 1.85 : 0.52;
  for (let i = 0; i < SNOW_COUNT; i++) {
    let y = sp.getY(i) - dt * snowSpeed;
    if (y < 0.65) y = 3.85;
    sp.setXY(i, sp.getX(i) + Math.sin(elapsed * 1.1 + i) * dt * (snowFlurry > 0 ? 0.42 : 0.12), y);
  }
  sp.needsUpdate = true;

  if (previewCarousel.visible) {
    previewCarousel.rotation.y = elapsed * 0.7;
    previewCarousel.children.forEach((ch, idx) => { ch.rotation.y = elapsed * 1.2 + idx; ch.position.y = Math.sin(elapsed * 2.2 + idx * 1.3) * 0.14; });
  }

  // Stage 1
  if (isDrawingWindow && pointerDown && env.windowGlass) {
    const wh = raycaster.intersectObject(env.windowGlass.mesh, false);
    if (wh.length > 0) wipeWindowAt(wh[0].uv);
    return;
  }
  if (state.phase === 'CHOP') {
    if (state.currentSliceable) {
      const root = state.currentSliceable.root;
      root.position.x = THREE.MathUtils.lerp(root.position.x, 0, 1 - Math.exp(-6.5 * dt));
      root.position.y = THREE.MathUtils.lerp(root.position.y, 0.36, 1 - Math.exp(-8.0 * dt));
      for (const s of state.currentSliceable.slices) {
        if (!s.alive) continue;
        s.shiftX = THREE.MathUtils.lerp(s.shiftX, s.targetShiftX, 1 - Math.exp(-8.5 * dt));
        s.mesh.position.x = s.baseX + s.shiftX;
        s.mesh.rotation.y = THREE.MathUtils.lerp(s.mesh.rotation.y, Math.sign(s.targetShiftX) * Math.min(1, Math.abs(s.targetShiftX) / 0.095) * 0.28, 1 - Math.exp(-7.5 * dt));
      }
      updateCutGuidePosition();
      cutGuideMat.opacity = 0.56 + 0.34 * Math.sin(elapsed * 5.2);
    }
    if (state.currentGrateMesh) {
      if (state.grateStroke > 0.01) { state.grateStroke = Math.max(0, state.grateStroke - dt * 5.2); state.currentGrateMesh.position.y = 0.88 - Math.sin(state.grateStroke * Math.PI) * 0.32; }
      else state.currentGrateMesh.position.y = 0.88 + Math.sin(elapsed * 3.0) * 0.02;
    }
    if (state.currentSaboteurMesh && state.currentItem?.saboteur) {
      const m = state.currentSaboteurMesh;
      m.position.x = THREE.MathUtils.lerp(m.position.x, 0, 1 - Math.exp(-10 * dt));
      m.position.y = 0.44 + Math.sin(elapsed * 8) * 0.03;
      state.saboteurFuse = Math.max(0, state.saboteurFuse - dt);
      dom.stageBadgeEl.textContent = `⏱ ${state.saboteurFuse.toFixed(1)}${t('sec_unit')}`;
      dom.stageMeterEl.style.width = `${Math.round((state.saboteurFuse / 3.0) * 100)}%`;
      const halo = m.getObjectByName('dangerHalo');
      if (halo) halo.scale.set(0.4 + 0.85 * (state.saboteurFuse / 3.0), 0.4 + 0.85 * (state.saboteurFuse / 3.0), 1);
      if (state.saboteurFuse <= 0) {
        if (state.currentItem.type === 'apple') state.appleChopped = true;
        scene.remove(m); state.currentSaboteurMesh = null; state.currentItem = null;
        addScore(-250, t('pop_too_late'), bowl.group.position);
        loseLife(t('life_sabotage_fell'));
        if (state.lives > 0 || state.endless) { state.chopIdx++; schedule(spawnNextChopItem, 420); }
      }
    }
    knife.wrapper.position.x = THREE.MathUtils.lerp(knife.wrapper.position.x, state.knifeTargetX, 1 - Math.exp(-11.5 * dt));
    if (state.knifeSwing > 0.01) {
      const p = 1 - state.knifeSwing;
      const easeDown = p < 0.38 ? Math.pow(p / 0.38, 2.2) : 1 - Math.pow((p - 0.38) / 0.62, 1.8);
      const lift = Math.max(0, Math.min(1, easeDown));
      knife.wrapper.position.y = 1.12 - lift * 0.78;
      knife.pivot.rotation.z = -lift * 0.36;
      knife.pivot.rotation.x = Math.sin(p * Math.PI) * 0.22;
      state.knifeSwing = Math.max(0, state.knifeSwing - dt * 4.4);
    } else {
      knife.wrapper.position.y = 1.05 + Math.sin(elapsed * 2.6) * 0.032;
      knife.pivot.rotation.z = THREE.MathUtils.lerp(knife.pivot.rotation.z, 0, 1 - Math.exp(-8 * dt));
      knife.pivot.rotation.x = THREE.MathUtils.lerp(knife.pivot.rotation.x, 0, 1 - Math.exp(-8 * dt));
    }
    if (slashArc.material.opacity > 0.01) slashArc.material.opacity *= Math.exp(-14 * dt);
    if (state.aiming && state.currentSliceable) {
      aimLine.visible = true; aimLine.position.x = state.aimX;
      const aligned = cutGuide.visible && Math.abs(state.aimX - cutGuide.position.x) < state.currentSliceable.sliceWidth * 1.3;
      aimLine.material.color.setHex(aligned ? 0x6bcb77 : 0xffffff);
      knife.wrapper.position.y = 1.3;
    } else aimLine.visible = false;
  } else aimLine.visible = false;

  // Cubes bouncing or flying into bowl
  for (let i = activeBoardCubes.length - 1; i >= 0; i--) {
    const c = activeBoardCubes[i];
    if (c.mode === 'board') {
      c.mesh.scale.setScalar(THREE.MathUtils.lerp(c.mesh.scale.x, c.targetScale || 1, 1 - Math.exp(-14 * dt)));
      c.mesh.position.addScaledVector(c.vel, dt); c.vel.y -= 9.8 * dt;
      c.mesh.rotation.x += dt * 3.2; c.mesh.rotation.z += dt * 2.4;
      if (c.mesh.position.y < 0.16) { c.mesh.position.y = 0.16; c.vel.y *= -0.32; c.vel.x *= 0.68; c.vel.z *= 0.68; }
    } else {
      c.arcT += dt * 1.45;
      if (c.arcT < 0) continue;
      const t = Math.min(1, c.arcT);
      const easeT = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      c.mesh.position.lerpVectors(c.arcStart, c.arcEnd, easeT);
      c.mesh.position.y += Math.sin(t * Math.PI) * 1.35;
      c.mesh.rotation.x += dt * 4.5; c.mesh.rotation.y += dt * 4.0;
      if (t >= 1) {
        scene.remove(c.mesh);
        if (state.recipe !== 'shuba') {
          const lp = c.arcEnd.clone().sub(bowl.group.position);
          c.mesh.position.copy(lp); bowl.group.add(c.mesh);
          bowlCubes.push({ mesh: c.mesh, baseColor: c.baseColor, radius: Math.hypot(lp.x, lp.z), angle: Math.atan2(lp.z, lp.x), baseY: lp.y });
        }
        activeBoardCubes.splice(i, 1);
      }
    }
  }

  // Stage 2
  if (state.phase === 'PEAS') {
    const balconySlow = grandmaEffect === 'balcony' ? 0.62 : 1.0;
    state.bowlSlidePhase += dt * balconySlow * (1.45 + 0.35 * Math.sin(elapsed * 0.7));
    bowl.group.position.x = Math.sin(state.bowlSlidePhase) * 0.96;
    state.canX = THREE.MathUtils.lerp(state.canX, state.canTargetX, 1 - Math.exp(-13 * dt));
    peaCan.position.set(state.canX, 2.16 + Math.sin(elapsed * 5) * 0.03, -0.85);
    peaCan.rotation.z = THREE.MathUtils.lerp(peaCan.rotation.z, (state.isPouringPeas ? -0.62 : 0) + (state.canX - state.canTargetX) * 0.25, 1 - Math.exp(-14 * dt));
    if (state.isPouringPeas) {
      state.peaSpawnAcc += dt;
      if (state.peaSpawnAcc >= 0.13) {
        state.peaSpawnAcc = 0;
        const peaMesh = new THREE.Mesh(peaGeo, sharedPeaMats[Math.random() < 0.5 ? 0 : 1]);
        peaMesh.position.set(peaCan.position.x + 0.34 + (Math.random() - 0.5) * 0.12, peaCan.position.y - 0.24, -0.85 + (Math.random() - 0.5) * 0.2);
        scene.add(peaMesh);
        fallingPeas.push({ mesh: peaMesh, vel: new THREE.Vector3((Math.random() - 0.5) * 0.42, -0.9, (Math.random() - 0.5) * 0.3) });
      }
    }
    for (let i = fallingPeas.length - 1; i >= 0; i--) {
      const p = fallingPeas[i];
      p.vel.y -= 8.4 * dt; p.mesh.position.addScaledVector(p.vel, dt);
      const dx = p.mesh.position.x - bowl.group.position.x, dz = p.mesh.position.z - bowl.group.position.z, dist = Math.hypot(dx, dz);
      if (p.mesh.position.y <= 0.92 && p.mesh.position.y >= 0.35 && dist < 1.18) {
        scene.remove(p.mesh);
        if (state.recipe !== 'shuba') {
          const r = Math.min(1.06, dist * 0.85), ang = Math.atan2(dz, dx), ly = 0.68 + (1 - r / 1.15) * 0.22;
          p.mesh.position.set(Math.cos(ang) * r, ly, Math.sin(ang) * r); bowl.group.add(p.mesh);
          bowlCubes.push({ mesh: p.mesh, radius: r, angle: ang, baseY: ly });
        }
        state.peasCaught++; sfx.playPeaPlink(state.peasCaught); addScore(30);
        dom.stageBadgeEl.textContent = `${state.peasCaught} / ${state.peasGoal}`;
        dom.stageMeterEl.style.width = `${Math.min(100, (state.peasCaught / state.peasGoal) * 100)}%`;
        fallingPeas.splice(i, 1);
        if (state.peasCaught >= state.peasGoal) { addScore(350, t('pop_peas_done'), bowl.group.position); enterMayoStage(); break; }
      } else if (p.mesh.position.y <= 0.14) {
        p.mesh.position.y = 0.14; p.vel.y = 0; p.vel.x = (p.mesh.position.x >= bowl.group.position.x ? 1 : -1) * (1.2 + Math.random() * 0.9);
        tablePeas.push(p); fallingPeas.splice(i, 1);
        if (tablePeas.length > 26) scene.remove(tablePeas.shift().mesh);
        state.peasSpilled++; addScore(-15);
        if (state.peasSpilled % 12 === 0) loseLife(t('life_peas_spill'));
      }
    }
    tablePeas.forEach((tp) => { tp.mesh.position.addScaledVector(tp.vel, dt); tp.vel.multiplyScalar(Math.exp(-2.8 * dt)); });
    const spoutX = peaCan.position.x + 0.34, overBowl = Math.abs(spoutX - bowl.group.position.x) < 1.0;
    showBeam(spoutX, peaCan.position.y - 0.25, overBowl ? 0.9 : 0.14, -0.85, overBowl ? 0x6bcb77 : 0xe84855, state.isPouringPeas ? 0.42 : 0.18);
    if (!state.catActive && ((state.peasCaught >= 8 && state.catWave === 0) || (state.peasCaught >= 20 && state.catWave === 1))) spawnCatAttack();
    if (state.catActive) {
      state.catTimeLeft = Math.max(0, state.catTimeLeft - dt);
      catPaw.position.set(THREE.MathUtils.lerp(state.catSide * 1.65, bowl.group.position.x + state.catSide * 0.4, Math.min(1, (1 - state.catTimeLeft / 2.0) * 1.25)), 1.12 + Math.sin(elapsed * 11) * 0.06, -0.55);
      if (state.catTimeLeft <= 0) { state.catActive = false; catPaw.visible = false; addScore(-250, t('pop_cat_miss'), bowl.group.position); loseLife(t('life_cat_miss')); }
    }
  }

  // Stage 3
  if (state.phase === 'MAYO') {
    bowl.group.position.x = THREE.MathUtils.lerp(bowl.group.position.x, 0, 1 - Math.exp(-8 * dt));
    mayoPack.group.position.lerp(state.mayoTargetPos, 1 - Math.exp(-15 * dt));
    const sq = state.isDrawingMayo ? 0.86 : 1.0;
    mayoPack.pouch.scale.lerp(new THREE.Vector3(sq, 1 + (1 - sq) * 0.35, sq), 1 - Math.exp(-18 * dt));
    mayoCheckpoints.forEach((cp, idx) => {
      if (!cp.hit && cp.mesh.visible) {
        const isNext = mayoCheckpoints.findIndex((c) => !c.hit) === idx;
        cp.mesh.scale.set(isNext ? 1.25 + 0.3 * Math.sin(elapsed * 9) : 0.85, isNext ? 1.25 + 0.3 * Math.sin(elapsed * 9) : 0.85, 1);
        cp.mesh.material.opacity = isNext ? 1 : 0.35;
      }
    });
  }

  // Stage 4
  if (state.phase === 'STIR') {
    state.stirSpillCooldown = Math.max(0, state.stirSpillCooldown - dt);
    state.stirRpm = Math.max(0, state.stirRpm - dt * 44);
    dom.rpmFillEl.style.width = `${Math.round(state.stirRpm)}%`;
    dom.rpmFillEl.style.background = state.stirRpm > 88 ? '#E84855' : state.stirRpm >= 55 ? '#6BCB77' : '#F6C453';
    dom.rpmStatusEl.textContent = state.stirRpm > 88 ? t('rpm_fast') : state.stirRpm >= 55 ? t('rpm_turbo') : t('rpm_warm');
    woodenSpoon.position.set(Math.cos(state.spoonAngle) * 0.56, 0.56, Math.sin(state.spoonAngle) * 0.56);
    woodenSpoon.rotation.set(Math.sin(state.spoonAngle) * 0.32, 0, -Math.cos(state.spoonAngle) * 0.32);
    if (state.stirRpm > 2 && state.recipe !== 'shuba') {
      const spin = (state.stirRpm / 22) * dt * 1.15;
      bowlCubes.forEach((c) => { c.angle += spin; c.mesh.position.set(Math.cos(c.angle) * c.radius, c.baseY + Math.sin(c.angle * 2 + elapsed * 5) * 0.05, Math.sin(c.angle) * c.radius); c.mesh.rotation.x += dt * 4; c.mesh.rotation.y += dt * 5; });
    }
  }
  for (let i = flungCubes.length - 1; i >= 0; i--) {
    const fc = flungCubes[i]; fc.vel.y -= 10.5 * dt; fc.mesh.position.addScaledVector(fc.vel, dt);
    if (fc.mesh.position.y < 0.14) { fc.mesh.position.y = 0.14; fc.vel.y *= -0.25; fc.vel.x *= 0.65; fc.vel.z *= 0.65; }
  }

  // Stage 5
  if (state.phase === 'GARNISH') {
    bowl.group.rotation.y += dt * 0.55;
    const pulse = 1 + 0.1 * Math.sin(elapsed * 7);
    bullseyeGroup.scale.set(pulse, 1, pulse);
    if (state.activeGarnish) {
      const g = state.activeGarnish;
      const wt = g.targetSpot.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), bowl.group.rotation.y).add(bowl.group.position);
      if (!g.dropping) {
        g.phase += dt * g.speed;
        g.mesh.position.set(Math.sin(g.phase) * 1.28, 2.25 + Math.sin(elapsed * 6) * 0.04, wt.z);
        const dBull = Math.hypot(g.mesh.position.x - wt.x, g.mesh.position.z - wt.z), dBowl = Math.abs(g.mesh.position.x - bowl.group.position.x);
        showBeam(g.mesh.position.x, g.mesh.position.y - 0.1, dBowl < 1.0 ? 0.98 : 0.14, g.mesh.position.z, dBull < 0.34 ? 0x6bcb77 : dBowl < 1.0 ? 0xf6c453 : 0xe84855, dBull < 0.34 ? 0.5 : 0.25);
      } else {
        hideBeam(); g.velY -= 11.5 * dt; g.mesh.position.y += g.velY * dt;
        if (Math.hypot(g.mesh.position.x - bowl.group.position.x, g.mesh.position.z - bowl.group.position.z) < 1.05 && g.mesh.position.y <= 0.96) {
          const dBull = Math.hypot(g.mesh.position.x - wt.x, g.mesh.position.z - wt.z);
          scene.remove(g.mesh);
          const rel = g.mesh.position.clone().sub(bowl.group.position).applyAxisAngle(new THREE.Vector3(0, 1, 0), -bowl.group.rotation.y);
          rel.y = g.targetSpot.y; g.mesh.position.copy(rel); bowl.group.add(g.mesh); landedGarnishes.push(g.mesh);
          if (g.kind === 'sparkler') state.sparklerLit = true;
          if (dBull < 0.34) { state.garnishBullseyes++; sfx.playCheckpoint(4); addScore(300, t('pop_bullseye'), wt); spawnSparks(wt, 0xf6c453, 14, 3.0); }
          else { sfx.playGarnish(); addScore(120, t('pop_landed'), wt); }
          state.activeGarnish = null; state.garnishIdx++; schedule(spawnNextGarnishDropper, 360);
        } else if (g.mesh.position.y <= 0.16) {
          g.mesh.position.y = 0.16; landedGarnishes.push(g.mesh); sfx.playWoodMiss();
          addScore(-100, t('pop_garnish_miss'), g.mesh.position);
          state.activeGarnish = null; state.garnishIdx++; schedule(spawnNextGarnishDropper, 360);
        }
      }
    }
  }

  if (state.sparklerLit && (state.phase === 'GARNISH' || state.phase === 'FINALE') && Math.random() < 0.45) {
    spawnSparks(new THREE.Vector3(0, 1.56, 0.02).applyAxisAngle(new THREE.Vector3(0, 1, 0), bowl.group.rotation.y).add(bowl.group.position), Math.random() < 0.5 ? 0xf6c453 : 0xfff9ec, 2, 2.5);
  }
  if (state.phase === 'FINALE' && !pointerDown) state.finaleOrbitAngle += dt * 0.42;

  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i]; s.life -= dt; s.vel.y -= 6.5 * dt; s.mesh.position.addScaledVector(s.vel, dt);
    s.mesh.scale.setScalar(Math.max(0.01, s.life * 1.8));
    if (s.life <= 0) { scene.remove(s.mesh); sparks.splice(i, 1); }
  }
  for (let i = confettiList.length - 1; i >= 0; i--) {
    const c = confettiList[i]; c.life -= dt; c.vel.y -= 3.2 * dt; c.mesh.position.addScaledVector(c.vel, dt);
    c.mesh.rotation.x += c.rotVel.x * dt; c.mesh.rotation.y += c.rotVel.y * dt;
    if (c.life <= 0 || c.mesh.position.y < -0.5) { scene.remove(c.mesh); confettiList.splice(i, 1); }
  }

  renderer.render(scene, camera);
}

animate();
