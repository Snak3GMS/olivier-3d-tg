// src-olivier/ui.js — DOM references, HUD updates, popups, toasts & leaderboard modal.

import { callServerless, rawInitData, tgUser } from './api.js';
import { getLang, t } from './i18n.js';
import { state } from './state.js';

export const dom = {
  canvas: document.getElementById('webgl-canvas'),
  popupsLayer: document.getElementById('popups-layer'),
  menuBtn: document.getElementById('menu-btn'),
  livesChip: document.getElementById('lives-chip'),
  timerChip: document.getElementById('timer-chip'),
  scoreChip: document.getElementById('score-chip'),
  langBtn: document.getElementById('lang-btn'),
  muteBtn: document.getElementById('mute-btn'),
  toastWrap: document.getElementById('toast-wrap'),
  grandmaCard: document.getElementById('grandma-card'),
  grandmaNameEl: document.getElementById('grandma-name'),
  grandmaSubEl: document.getElementById('grandma-sub'),
  grandmaAnswerBtn: document.getElementById('grandma-answer-btn'),
  grandmaDismissBtn: document.getElementById('grandma-dismiss-btn'),
  stageStepsEl: document.getElementById('stage-steps'),
  stepDots: Array.from(document.querySelectorAll('.step-dot')),
  chefToast: document.getElementById('chef-toast'),
  flashEl: document.getElementById('screen-flash'),
  comboEl: document.getElementById('combo-pop'),

  titlePanel: document.getElementById('title-panel'),
  playPanel: document.getElementById('play-panel'),
  garnishPanel: document.getElementById('garnish-panel'),
  finalePanel: document.getElementById('finale-panel'),

  heroTitleEl: document.getElementById('hero-title'),
  heroSubEl: document.getElementById('hero-sub'),
  recipeOlivierBtn: document.getElementById('recipe-olivier-btn'),
  recipeShubaBtn: document.getElementById('recipe-shuba-btn'),
  startBtn: document.getElementById('start-btn'),
  endlessBtn: document.getElementById('endless-btn'),
  openLbBtn: document.getElementById('open-lb-btn'),

  stageTitleEl: document.getElementById('stage-title'),
  stageBadgeEl: document.getElementById('stage-badge'),
  stageMeterEl: document.getElementById('stage-meter'),
  gostZoneEl: document.getElementById('gost-zone'),
  rpmWrapEl: document.getElementById('rpm-wrap'),
  rpmLabelEl: document.getElementById('rpm-label'),
  rpmFillEl: document.getElementById('rpm-fill'),
  rpmStatusEl: document.getElementById('rpm-status'),
  stageHintEl: document.getElementById('stage-hint'),
  stageActionsEl: document.getElementById('stage-actions'),
  sweepBtn: document.getElementById('sweep-btn'),
  finishMayoBtn: document.getElementById('finish-mayo-btn'),

  garnishStageTitleEl: document.getElementById('garnish-stage-title'),
  garnishCountEl: document.getElementById('garnish-count'),
  garnishLabelEl: document.getElementById('garnish-label'),
  garnishBonusEl: document.getElementById('garnish-bonus'),
  dropGarnishBtn: document.getElementById('drop-garnish-btn'),

  verdictGradeEl: document.getElementById('verdict-grade'),
  verdictTitleEl: document.getElementById('verdict-title'),
  verdictQuoteEl: document.getElementById('verdict-quote'),
  verdictStatsEl: document.getElementById('verdict-stats'),
  verdictBtnsEl: document.getElementById('verdict-btns'),
  stScoreEl: document.getElementById('st-score'),
  stCubesEl: document.getElementById('st-cubes'),
  stMayoEl: document.getElementById('st-mayo'),
  stScoreLblEl: document.getElementById('st-score-lbl'),
  stAccLblEl: document.getElementById('st-acc-lbl'),
  stMayoLblEl: document.getElementById('st-mayo-lbl'),
  replayBtn: document.getElementById('replay-btn'),
  finaleEndlessBtn: document.getElementById('finale-endless-btn'),
  shareBtn: document.getElementById('share-btn'),
  finaleLbBtn: document.getElementById('finale-lb-btn'),
  toggleViewBtn: document.getElementById('toggle-view-btn'),

  lbModal: document.getElementById('lb-modal'),
  lbTitleEl: document.getElementById('lb-title'),
  lbNote: document.getElementById('lb-note'),
  lbList: document.getElementById('lb-list'),
  closeLbBtn: document.getElementById('close-lb-btn'),
};

let toastTimer = null;
export function showToast(text, isAlert = false, duration = 2300) {
  dom.chefToast.textContent = text;
  dom.chefToast.classList.toggle('alert', isAlert);
  dom.chefToast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => dom.chefToast.classList.remove('show'), duration);
}

export function flashScreen(kind = 'gold') {
  dom.flashEl.className = '';
  void dom.flashEl.offsetWidth;
  dom.flashEl.className = `flash-${kind}`;
}

export function showCombo(n) {
  if (n < 3) return;
  dom.comboEl.textContent = n >= 6 ? t('combo_pop_chef', { n }) : t('combo_pop', { n });
  dom.comboEl.classList.remove('pop');
  void dom.comboEl.offsetWidth;
  dom.comboEl.classList.add('pop');
}

export function spawnPopup(text, worldPos, camera, color = '#F6C453') {
  const el = document.createElement('div');
  el.className = 'float-pop';
  el.textContent = text;
  el.style.color = color;

  let x = window.innerWidth * 0.5;
  let y = window.innerHeight * 0.42;
  if (worldPos && camera) {
    const projected = worldPos.clone().project(camera);
    x = (projected.x * 0.5 + 0.5) * window.innerWidth;
    y = (-projected.y * 0.5 + 0.5) * window.innerHeight;
  }
  el.style.left = `${Math.max(58, Math.min(window.innerWidth - 58, x))}px`;
  el.style.top = `${Math.max(66, Math.min(window.innerHeight - 120, y))}px`;
  dom.popupsLayer.appendChild(el);
  setTimeout(() => el.remove(), 880);
}

export function updateLivesHUD() {
  const full = '❤️'.repeat(Math.max(0, state.lives));
  const empty = '🖤'.repeat(Math.max(0, 3 - state.lives));
  dom.livesChip.textContent = full + empty;
  dom.livesChip.classList.toggle('danger', state.lives <= 1);
}

export function updateTimerHUD() {
  if (state.endless) {
    dom.timerChip.textContent = t('endless_chip', { n: state.saladsCompleted + 1 });
    dom.timerChip.classList.remove('danger');
    return;
  }
  const secs = Math.max(0, Math.ceil(state.timeLeft));
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  dom.timerChip.textContent = `🕛 ${mm}:${ss}`;
  dom.timerChip.classList.toggle('danger', secs <= 15);
}

export function updateStepDots(stepNum) {
  dom.stageStepsEl.classList.toggle('hidden', stepNum === 0);
  dom.stepDots.forEach((dot, idx) => {
    const n = idx + 1;
    dot.classList.toggle('done', n < stepNum);
    dot.classList.toggle('active', n === stepNum);
  });
}

export function showOnlyPanel(panel) {
  [dom.titlePanel, dom.playPanel, dom.garnishPanel, dom.finalePanel].forEach((p) => {
    p.classList.toggle('hidden', p !== panel);
  });
}

export function applyI18n() {
  const lang = getLang();
  document.documentElement.lang = lang;
  document.title = t('page_title');
  dom.langBtn.textContent = lang.toUpperCase();
  dom.menuBtn.setAttribute('aria-label', t('aria_menu'));
  dom.muteBtn.setAttribute('aria-label', t('aria_mute'));
  dom.grandmaDismissBtn.setAttribute('aria-label', t('aria_dismiss'));
  dom.toggleViewBtn.title = t('title_view_3d');
  dom.gostZoneEl.title = t('title_gost');
  dom.startBtn.textContent = t('btn_start');
  dom.endlessBtn.textContent = t('btn_endless');
  dom.openLbBtn.textContent = t('btn_top');
  dom.recipeOlivierBtn.textContent = t('btn_olivier');
  dom.recipeShubaBtn.textContent = t('btn_shuba');
  dom.sweepBtn.textContent = t('btn_sweep');
  dom.finishMayoBtn.textContent = t('btn_to_stir');
  dom.rpmLabelEl.textContent = t('rpm_label');
  dom.garnishStageTitleEl.textContent = t('stage_garnish');
  dom.garnishBonusEl.textContent = t('center_bonus');
  dom.dropGarnishBtn.textContent = t('btn_drop');
  dom.stScoreLblEl.textContent = t('stat_score');
  dom.stAccLblEl.textContent = t('stat_acc');
  dom.stMayoLblEl.textContent = t('stat_mayo');
  dom.replayBtn.textContent = t('btn_replay');
  dom.closeLbBtn.textContent = t('btn_close');
  dom.lbTitleEl.textContent = t('lb_title');
  dom.grandmaNameEl.textContent = t('grandma_name');
  dom.grandmaSubEl.textContent = t('grandma_incoming');
  dom.grandmaAnswerBtn.textContent = t('grandma_answer');
  dom.lbNote.textContent = t('lb_local_note');
  dom.scoreChip.textContent = `${state.score} ${t('pts')}`;
  setRecipeUI(state.recipe);
  updateTimerHUD();
}

export function setRecipeUI(recipe) {
  state.recipe = recipe;
  const isShuba = recipe === 'shuba';
  dom.recipeOlivierBtn.classList.toggle('btn-pea', !isShuba);
  dom.recipeOlivierBtn.classList.toggle('btn-ghost', isShuba);
  dom.recipeShubaBtn.classList.toggle('btn-pea', isShuba);
  dom.recipeShubaBtn.classList.toggle('btn-ghost', !isShuba);
  dom.heroTitleEl.textContent = isShuba ? t('title_shuba') : t('title_olivier');
  dom.heroSubEl.textContent = isShuba ? t('sub_shuba') : t('sub_olivier');
}

export async function openLeaderboardModal() {
  dom.lbModal.classList.remove('hidden');
  dom.lbNote.classList.toggle('hidden', !!rawInitData);
  dom.lbList.innerHTML = `<div class="lb-row"><span class="lb-sub">${t('lb_loading')}</span></div>`;

  const res = await callServerless('getOlivierScores', {});
  const myId = tgUser?.id ?? null;
  let rows = res.ok && Array.isArray(res.data?.top) ? res.data.top : [];

  if (rows.length === 0) {
    try {
      const local = JSON.parse(localStorage.getItem('olivier_best_v2') || 'null');
      if (local) {
        rows = [{ userId: myId || 1, name: tgUser?.first_name || t('lb_you'), score: local.score, rankTitle: local.rankTitle }];
      }
    } catch {}
  }

  if (rows.length === 0) {
    dom.lbList.innerHTML = `<div class="lb-row"><span class="lb-sub">${t('lb_empty')}</span></div>`;
    return;
  }

  dom.lbList.innerHTML = '';
  const avatarPalette = ['#E84855', '#F6C453', '#6BCB77', '#4D96FF', '#9B5DE5', '#FF9F1C'];
  rows.forEach((item, idx) => {
    const row = document.createElement('div');
    row.className = 'lb-row' + (myId && item.userId === myId ? ' me' : '');

    const left = document.createElement('div');
    left.className = 'lb-left';
    const rank = document.createElement('span');
    rank.className = 'lb-rank';
    rank.textContent = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}.`;

    const avatarEl = document.createElement('div');
    avatarEl.className = 'lb-avatar';
    if (item.avatar && typeof item.avatar === 'string' && item.avatar.startsWith('data:image/')) {
      const img = document.createElement('img');
      img.src = item.avatar;
      img.alt = '';
      avatarEl.appendChild(img);
    } else {
      const cleanName = (item.name || t('lb_default_initial')).replace(/[^\p{L}\p{N}]/gu, '');
      avatarEl.textContent = (cleanName[0] || t('lb_default_initial')).toUpperCase();
      avatarEl.style.background = avatarPalette[Math.abs(item.userId || idx) % avatarPalette.length];
    }

    const info = document.createElement('div');
    info.style.minWidth = '0';
    const nm = document.createElement('div');
    nm.className = 'lb-name';
    nm.textContent = item.name || t('lb_default_name');
    if (item.tag) {
      const tag = document.createElement('span');
      tag.className = 'lb-tag';
      tag.textContent = item.tag;
      nm.appendChild(tag);
    }
    const sub = document.createElement('div');
    sub.className = 'lb-sub';
    sub.textContent = item.rankTitle || t('lb_default_rank');
    info.append(nm, sub);
    left.append(rank, avatarEl, info);

    const sc = document.createElement('div');
    sc.className = 'lb-score';
    sc.textContent = `${item.score}`;

    row.append(left, sc);
    dom.lbList.appendChild(row);
  });
}
