// src-olivier/state.js — Shared game state, recipe queues & constants.

import * as THREE from 'three';

export const CHOP_QUEUE_OLIVIER = [
  { type: 'potato', title: 'Варёная картошечка', color: 0xf2cf7e, toast: 'Целься по золотой линии — ровный срез 5 мм!' },
  { type: 'carrot', title: 'Сладкая морковка', color: 0xf46d25, toast: 'Можно разрубить пополам или шинковать с края!' },
  { type: 'apple', title: 'Яблоко тёти Зины?!', saboteur: true, color: 0x8be038, toast: 'ДИВЕРСИЯ! Смахни кислое яблоко свайпом за 3 сек!' },
  { type: 'sausage', title: 'Докторская колбаса', color: 0xe98d96, toast: 'Шинкуй Докторскую точно — мимо доски сбивает комбо!' },
  { type: 'pickle', title: 'Бочковой огурчик', color: 0x4b8332, toast: 'Хрустящий огурчик — держи серию идеальных срезов!' },
  { type: 'mandarin_peel', title: 'Мандарин в кожуре?!', saboteur: true, color: 0xff7a18, toast: 'Неочищенный мандарин на доске! Смахни в сторону!' },
  { type: 'egg', title: 'Варёное яйцо', color: 0xfff8e7, altColor: 0xffbe2e, toast: 'Разрежь яйцо аккуратно — внутри золотой желток!' },
];

export const CHOP_QUEUE_SHUBA = [
  { type: 'herring', title: 'Филе селёдки', color: 0xd99ca3, toast: 'Селёдка нарезается кубиком — первый слой!' },
  { type: 'potato', title: 'Тёртый картофель', grate: true, color: 0xf2cf7e, toast: 'Натри картошку на тёрке (тап по экрану)!' },
  { type: 'apple', title: 'Яблоко тёти Зины?!', saboteur: true, color: 0x8be038, toast: 'ДИВЕРСИЯ! Смахни кислое яблоко в сторону!' },
  { type: 'carrot', title: 'Тёртая морковка', grate: true, color: 0xf46d25, toast: 'Натри морковку ровным оранжевым слоем!' },
  { type: 'beet', title: 'Тёртая свёкла', grate: true, color: 0x9e1946, toast: 'Натри сочную бордовую свёклу!' },
  { type: 'egg', title: 'Тёртое яйцо', grate: true, color: 0xfff8e7, altColor: 0xffbe2e, toast: 'Воздушный финальный слой яйца сверху!' },
];

export const GARNISH_QUEUE = [
  { kind: 'dill', label: '🌿 Свежий укроп', speed: 2.35, spot: new THREE.Vector3(-0.34, 0.92, 0.24) },
  { kind: 'caviar', label: '🧡 Красная икра', speed: 2.85, spot: new THREE.Vector3(0.34, 0.91, 0.22) },
  { kind: 'rose', label: '🌸 Роза из колбасы', speed: 3.35, spot: new THREE.Vector3(0.0, 0.95, -0.24) },
  { kind: 'sparkler', label: '🎆 Бенгальский огонь', speed: 3.85, spot: new THREE.Vector3(0.0, 0.9, 0.02) },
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
