// src-olivier/state.js — Shared game state, recipe queues & constants.

import * as THREE from 'three';

export const CHOP_QUEUE_OLIVIER = [
  { type: 'potato', titleKey: 'item_potato_title', toastKey: 'item_potato_toast', color: 0xf2cf7e },
  { type: 'carrot', titleKey: 'item_carrot_title', toastKey: 'item_carrot_toast', color: 0xf46d25 },
  { type: 'apple', titleKey: 'item_apple_title', toastKey: 'item_apple_toast', saboteur: true, color: 0x8be038 },
  { type: 'sausage', titleKey: 'item_sausage_title', toastKey: 'item_sausage_toast', color: 0xe98d96 },
  { type: 'pickle', titleKey: 'item_pickle_title', toastKey: 'item_pickle_toast', color: 0x4b8332 },
  { type: 'mandarin_peel', titleKey: 'item_mandarin_title', toastKey: 'item_mandarin_toast', saboteur: true, color: 0xff7a18 },
  { type: 'egg', titleKey: 'item_egg_title', toastKey: 'item_egg_toast', color: 0xfff8e7, altColor: 0xffbe2e },
];

export const CHOP_QUEUE_SHUBA = [
  { type: 'herring', titleKey: 'item_herring_title', toastKey: 'item_herring_toast', color: 0xd99ca3 },
  { type: 'potato', titleKey: 'item_shuba_potato_title', toastKey: 'item_shuba_potato_toast', grate: true, color: 0xf2cf7e },
  { type: 'apple', titleKey: 'item_apple_title', toastKey: 'item_shuba_apple_toast', saboteur: true, color: 0x8be038 },
  { type: 'carrot', titleKey: 'item_shuba_carrot_title', toastKey: 'item_shuba_carrot_toast', grate: true, color: 0xf46d25 },
  { type: 'beet', titleKey: 'item_shuba_beet_title', toastKey: 'item_shuba_beet_toast', grate: true, color: 0x9e1946 },
  { type: 'egg', titleKey: 'item_shuba_egg_title', toastKey: 'item_shuba_egg_toast', grate: true, color: 0xfff8e7, altColor: 0xffbe2e },
];

export const GARNISH_QUEUE = [
  { kind: 'dill', labelKey: 'garnish_dill', speed: 2.35, spot: new THREE.Vector3(-0.34, 0.92, 0.24) },
  { kind: 'caviar', labelKey: 'garnish_caviar', speed: 2.85, spot: new THREE.Vector3(0.34, 0.91, 0.22) },
  { kind: 'rose', labelKey: 'garnish_rose', speed: 3.35, spot: new THREE.Vector3(0.0, 0.95, -0.24) },
  { kind: 'sparkler', labelKey: 'garnish_sparkler', speed: 3.85, spot: new THREE.Vector3(0.0, 0.9, 0.02) },
];

export const state = {
  phase: 'TITLE', // TITLE | CHOP | PEAS | MAYO | STIR | GARNISH | FINALE
  recipe: 'olivier', // 'olivier' | 'shuba'
  endless: false,
  saladsCompleted: 0,
  awaitingSweep: false,
  score: 0,
  combo: 1,
  lives: 3,
  timeLeft: 90.0,
  earlyFailReason: null,
  totalChops: 0,
  accurateChops: 0,
  cameraShake: 0,
  hitStop: 0,
  aiming: false,
  aimX: 0,
  gestureCut: false,

  // Stage 1
  chopIdx: 0,
  currentItem: null,
  currentSliceable: null,
  currentSaboteurMesh: null,
  currentGrateMesh: null,
  grateProgress: 0,
  grateStroke: 0,
  saboteurFuse: 3.0,
  appleChopped: false,
  saboteursYeeted: 0,
  knifeSwing: 0,
  knifeTargetX: 0,

  // Stage 2
  peasCaught: 0,
  peasGoal: 28,
  peasSpilled: 0,
  peaSpawnAcc: 0,
  isPouringPeas: false,
  canX: 0,
  canTargetX: 0,
  bowlSlidePhase: 0,
  catActive: false,
  catSide: -1,
  catTimeLeft: 2.0,
  catWave: 0,
  catsShooed: 0,

  // Stage 3
  mayoPercent: 0,
  mayoCheckpointsHit: 0,
  isDrawingMayo: false,
  lastMayoPt: null,
  mayoTargetPos: new THREE.Vector3(0, 1.46, -0.85),

  // Stage 4
  mixProgress: 0,
  stirRpm: 0,
  stirSpillCooldown: 0,
  stirBonusAcc: 0,
  spoonAngle: 0,
  lastPointerAngle: null,

  // Stage 5
  garnishIdx: 0,
  activeGarnish: null,
  garnishBullseyes: 0,
  sparklerLit: false,

  // Finale
  finaleOrbitAngle: 0,
  verdictMinimized: false,
};

export function getActiveChopQueue() {
  return state.recipe === 'shuba' ? CHOP_QUEUE_SHUBA : CHOP_QUEUE_OLIVIER;
}
