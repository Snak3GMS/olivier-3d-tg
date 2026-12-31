// src-olivier/api.js — Telegram WebApp bridge, auth persistence & serverless API.

import { t } from './i18n.js';

export const tg = window.Telegram?.WebApp || null;
export let rawInitData = '';
export let tgUser = null;

if (tg) {
  try {
    tg.ready();
    tg.expand();
    if (typeof tg.disableVerticalSwipes === 'function') {
      tg.disableVerticalSwipes();
    }
    if (tg.initData) {
      rawInitData = tg.initData;
      try { sessionStorage.setItem('tg_init_data', rawInitData); } catch {}
    }
    if (tg.initDataUnsafe?.user) {
      tgUser = tg.initDataUnsafe.user;
      try { sessionStorage.setItem('tg_user', JSON.stringify(tgUser)); } catch {}
    }
  } catch {}
}

if (!rawInitData) {
  try { rawInitData = sessionStorage.getItem('tg_init_data') || ''; } catch {}
}
if (!tgUser) {
  try { tgUser = JSON.parse(sessionStorage.getItem('tg_user') || 'null'); } catch {}
}

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

export function callServerless(endpoint, payload = {}) {
  return new Promise((resolve) => {
    const fetchFallback = () => {
      const headers = { 'Content-Type': 'application/json' };
      if (rawInitData) {
        try { headers.Authorization = `TMA ${utf8ToBase64(rawInitData)}`; } catch {}
      }
      fetch(`/api/${endpoint}`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      })
        .then(async (r) => {
          if (!r.ok) return resolve({ ok: false, status: r.status });
          resolve({ ok: true, data: await r.json() });
        })
        .catch(() => resolve({ ok: false }));
    };

    try {
      if (tg?.Serverless?.call && tg.initData) {
        tg.Serverless.call(endpoint, payload, (err, result) => {
          if (err) fetchFallback();
          else resolve({ ok: true, data: result });
        });
        return;
      }
    } catch {}
    fetchFallback();
  });
}

export function saveLocalScore(score, rankTitle, cubes, recipe = 'olivier') {
  try {
    const key = recipe === 'shuba' ? 'shuba_best_v1' : 'olivier_best_v2';
    const raw = localStorage.getItem(key);
    const prev = raw ? JSON.parse(raw) : null;
    if (!prev || score > prev.score) {
      localStorage.setItem(key, JSON.stringify({ score, rankTitle, cubes }));
    }
  } catch {}
}

export async function saveScoreToLeaderboard(score, rankTitle, cubes, onRecord, recipe = 'olivier') {
  if (score <= 0) return;
  saveLocalScore(score, rankTitle, cubes, recipe);
  const res = await callServerless('submitOlivierScore', { score, rankTitle, cubes, recipe });
  if (res.ok && res.data?.isRecord && onRecord) onRecord(score);
}

export function shareScore(score, recipeName, rankTitle) {
  const shareText = t('share_text', { recipe: recipeName, score, rank: rankTitle });
  const appLink = 'https://t.me/YOUR_BOT_USERNAME?startapp=olivier';
  const tgShareUrl = `https://t.me/share/url?url=${encodeURIComponent(appLink)}&text=${encodeURIComponent(shareText)}`;
  try {
    if (tg?.openTelegramLink) {
      tg.openTelegramLink(tgShareUrl);
      return;
    }
  } catch {}
  window.open(tgShareUrl, '_blank');
}
