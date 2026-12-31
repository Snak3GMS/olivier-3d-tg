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
  titleLbMini: document.getElementById('title-lb-mini'),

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
  finaleLbMini: document.getElementById('finale-lb-mini'),
  toggleViewBtn: document.getElementById('toggle-view-btn'),

  lbModal: document.getElementById('lb-modal'),
  lbTitleEl: document.getElementById('lb-title'),
  lbTabOlivier: document.getElementById('lb-tab-olivier'),
  lbTabShuba: document.getElementById('lb-tab-shuba'),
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
  dom.lbTabOlivier.textContent = t('btn_olivier');
  dom.lbTabShuba.textContent = t('btn_shuba');
  dom.lbTitleEl.textContent = activeLbRecipe === 'shuba' ? t('lb_title_shuba') : t('lb_title_olivier');
  dom.grandmaNameEl.textContent = t('grandma_name');
  dom.grandmaSubEl.textContent = t('grandma_incoming');
  dom.grandmaAnswerBtn.textContent = t('grandma_answer');
  dom.lbNote.textContent = t('lb_local_note');
  dom.scoreChip.textContent = `${state.score} ${t('pts')}`;
  setRecipeUI(state.recipe);
  updateTimerHUD();
  renderMiniLeaderboards();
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
  renderMiniLeaderboards();
  if (!cachedLbByRecipe[recipe]) refreshMiniLeaderboards(recipe);
}

const AVATAR_PALETTE = ['#E84855', '#F6C453', '#6BCB77', '#4D96FF', '#9B5DE5', '#FF9F1C'];
const cachedLbByRecipe = { olivier: null, shuba: null };
let activeLbRecipe = 'olivier';

function createAvatarNode(item, idx, clsName) {
  const el = document.createElement('div');
  el.className = clsName;
  if (item.avatar && typeof item.avatar === 'string' && item.avatar.startsWith('data:image/')) {
    const img = document.createElement('img');
    img.src = item.avatar;
    img.alt = '';
    el.appendChild(img);
  } else {
    const cleanName = (item.name || t('lb_default_initial')).replace(/[^\p{L}\p{N}]/gu, '');
    el.textContent = (cleanName[0] || t('lb_default_initial')).toUpperCase();
    el.style.background = AVATAR_PALETTE[Math.abs(item.userId || idx) % AVATAR_PALETTE.length];
  }
  return el;
}

function getFallbackLocalRow(recipe = 'olivier') {
  try {
    const key = recipe === 'shuba' ? 'shuba_best_v1' : 'olivier_best_v2';
    const local = JSON.parse(localStorage.getItem(key) || 'null');
    if (local && typeof local.score === 'number') {
      return { userId: tgUser?.id || 1, name: tgUser?.first_name || t('lb_you'), score: local.score, rankTitle: local.rankTitle };
    }
  } catch {}
  return null;
}

function renderMiniInto(el, rows, meRow, recipe) {
  if (!el) return;
  const myId = tgUser?.id ?? meRow?.userId ?? null;
  const top3 = rows.slice(0, 3);
  if (top3.length === 0) {
    el.innerHTML = '';
    const footer = document.createElement('div');
    footer.className = 'lb-mini-footer';
    footer.style.marginTop = '0';
    footer.style.paddingTop = '0';
    footer.style.borderTop = '0';
    const nudge = document.createElement('span');
    nudge.className = 'lb-mini-nudge';
    nudge.textContent = recipe === 'shuba' ? t('lb_empty_shuba') : t('lb_nudge_none');
    const more = document.createElement('span');
    more.className = 'lb-mini-more';
    more.textContent = t('lb_mini_more');
    footer.append(nudge, more);
    el.append(footer);
    el.classList.remove('hidden');
    return;
  }

  el.innerHTML = '';
  const podium = document.createElement('div');
  podium.className = 'lb-mini-podium';
  top3.forEach((item, idx) => {
    const card = document.createElement('div');
    const isMe = myId && item.userId === myId;
    card.className = 'lb-mini-card' + (isMe ? ' me' : '');

    const head = document.createElement('div');
    head.className = 'lb-mini-head';
    const medal = document.createElement('span');
    medal.className = 'lb-mini-medal';
    medal.textContent = idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉';
    const av = createAvatarNode(item, idx, 'lb-mini-avatar');
    const nm = document.createElement('span');
    nm.className = 'lb-mini-name';
    nm.textContent = String(item.name || t('lb_default_name')).split(/\s+/)[0];
    head.append(medal, av, nm);

    const sc = document.createElement('div');
    sc.className = 'lb-mini-score';
    sc.textContent = Number(item.score || 0).toLocaleString(getLang() === 'ru' ? 'ru-RU' : 'en-US');

    card.append(head, sc);
    podium.appendChild(card);
  });

  // Determine player standing & motivational nudge
  const locale = getLang() === 'ru' ? 'ru-RU' : 'en-US';
  const fmt = (n) => Number(n || 0).toLocaleString(locale);
  const myRankIdx = myId ? rows.findIndex((r) => r.userId === myId) : -1;
  const effectiveMe = myRankIdx >= 0 ? rows[myRankIdx] : meRow;
  let nudgeText = t('lb_nudge_none');
  let tierClass = '';

  if (myRankIdx === 0) {
    nudgeText = t('lb_nudge_1');
    tierClass = 'tier-gold';
  } else if (myRankIdx === 1 || myRankIdx === 2) {
    const diff = Math.max(1, (rows[0]?.score ?? 0) - (effectiveMe?.score ?? 0));
    nudgeText = t('lb_nudge_top3', { diff: fmt(diff) });
    tierClass = 'tier-pea';
  } else if (effectiveMe) {
    const targetScore = rows[2]?.score ?? rows[rows.length - 1]?.score ?? 0;
    const diff = Math.max(1, targetScore - (effectiveMe.score ?? 0));
    nudgeText = t('lb_nudge_more', { diff: fmt(diff) });
    tierClass = 'tier-more';
  }

  el.append(podium);

  // If player is outside top 3, show their own compact rank row explicitly.
  if (effectiveMe && myRankIdx !== 0 && myRankIdx !== 1 && myRankIdx !== 2) {
    const youRow = document.createElement('div');
    youRow.className = 'lb-mini-you';
    const left = document.createElement('div');
    left.className = 'lb-mini-you-left';
    const rk = document.createElement('span');
    rk.className = 'lb-mini-you-rank';
    rk.textContent = myRankIdx >= 3 ? `#${myRankIdx + 1}` : t('lb_rank_outside');
    const av = createAvatarNode(effectiveMe, Math.max(0, myRankIdx), 'lb-mini-avatar');
    const nm = document.createElement('span');
    nm.className = 'lb-mini-name';
    nm.textContent = effectiveMe.name || t('lb_you');
    left.append(rk, av, nm);
    const sc = document.createElement('span');
    sc.className = 'lb-mini-score';
    sc.textContent = fmt(effectiveMe.score);
    youRow.append(left, sc);
    el.append(youRow);
  }

  const footer = document.createElement('div');
  footer.className = 'lb-mini-footer';
  const nudge = document.createElement('span');
  nudge.className = `lb-mini-nudge ${tierClass}`.trim();
  nudge.textContent = nudgeText;
  const more = document.createElement('span');
  more.className = 'lb-mini-more';
  more.textContent = t('lb_mini_more');
  footer.append(nudge, more);

  el.append(footer);
  el.classList.remove('hidden');
}

export function renderMiniLeaderboards() {
  const data = cachedLbByRecipe[state.recipe];
  if (!data) return;
  renderMiniInto(dom.titleLbMini, data.rows, data.me, state.recipe);
  renderMiniInto(dom.finaleLbMini, data.rows, data.me, state.recipe);
}

export async function refreshMiniLeaderboards(recipe = state.recipe) {
  const target = recipe === 'shuba' ? 'shuba' : 'olivier';
  const res = await callServerless('getOlivierScores', { recipe: target });
  let rows = res.ok && Array.isArray(res.data?.top) ? res.data.top : [];
  let me = res.ok ? (res.data?.me ?? null) : null;
  if (rows.length === 0) {
    const local = getFallbackLocalRow(target);
    if (local) { rows = [local]; me = local; }
  }
  cachedLbByRecipe[target] = { rows, me };
  if (state.recipe === target) renderMiniLeaderboards();
}

export async function openLeaderboardModal(recipe = state.recipe) {
  const target = recipe === 'shuba' ? 'shuba' : 'olivier';
  activeLbRecipe = target;
  dom.lbTabOlivier.classList.toggle('active', target === 'olivier');
  dom.lbTabShuba.classList.toggle('active', target === 'shuba');
  dom.lbTitleEl.textContent = target === 'shuba' ? t('lb_title_shuba') : t('lb_title_olivier');
  dom.lbModal.classList.remove('hidden');
  dom.lbNote.classList.toggle('hidden', !!rawInitData);
  dom.lbList.innerHTML = `<div class="lb-row"><span class="lb-sub">${t('lb_loading')}</span></div>`;

  const res = await callServerless('getOlivierScores', { recipe: target });
  if (activeLbRecipe !== target) return; // user switched tab while loading
  const myId = tgUser?.id ?? null;
  let rows = res.ok && Array.isArray(res.data?.top) ? res.data.top : [];
  let me = res.ok ? (res.data?.me ?? null) : null;

  if (rows.length === 0) {
    const local = getFallbackLocalRow(target);
    if (local) { rows = [local]; me = local; }
  }
  cachedLbByRecipe[target] = { rows, me };
  if (state.recipe === target) renderMiniLeaderboards();

  if (rows.length === 0) {
    const emptyMsg = target === 'shuba' ? t('lb_empty_shuba') : t('lb_empty');
    dom.lbList.innerHTML = `<div class="lb-row"><span class="lb-sub">${emptyMsg}</span></div>`;
    return;
  }

  dom.lbList.innerHTML = '';
  rows.forEach((item, idx) => {
    const row = document.createElement('div');
    row.className = 'lb-row' + (myId && item.userId === myId ? ' me' : '');

    const left = document.createElement('div');
    left.className = 'lb-left';
    const rank = document.createElement('span');
    rank.className = 'lb-rank';
    rank.textContent = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}.`;

    const avatarEl = createAvatarNode(item, idx, 'lb-avatar');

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
    sub.textContent = item.rankTitle || (target === 'shuba' ? t('lb_default_rank_shuba') : t('lb_default_rank'));
    info.append(nm, sub);
    left.append(rank, avatarEl, info);

    const sc = document.createElement('div');
    sc.className = 'lb-score';
    sc.textContent = `${item.score}`;

    row.append(left, sc);
    dom.lbList.appendChild(row);
  });
}
