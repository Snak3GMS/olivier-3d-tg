// endpoints/getOlivierScores.js — returns top 20 Olivier chefs with cached avatars & privacy-masked tags.

import { api, cache, db } from 'sdk';
import { desc, eq } from 'sdk/db';
import { olivierScores, shubaScores } from '../schema.js';

function uint8ToBase64(bytes) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let out = '';
  const len = bytes.length;
  for (let i = 0; i < len; i += 3) {
    const a = bytes[i];
    const b = i + 1 < len ? bytes[i + 1] : 0;
    const c = i + 2 < len ? bytes[i + 2] : 0;
    const n = (a << 16) | (b << 8) | c;
    out += chars[(n >> 18) & 63];
    out += chars[(n >> 12) & 63];
    out += i + 1 < len ? chars[(n >> 6) & 63] : '=';
    out += i + 2 < len ? chars[n & 63] : '=';
  }
  return out;
}

// Adaptive privacy-preserving masking — never leaks full @username over the wire!
function maskHandle(username, userId) {
  const u = String(username || '').replace(/^@+/, '').trim();
  if (!u) {
    return `#${String(userId).slice(-3).padStart(3, '0')}`;
  }
  const len = u.length;
  if (len <= 2) return `@${u[0]}*`;
  if (len === 3) return `@${u[0]}**`;
  if (len <= 5) return `@${u[0]}${'*'.repeat(len - 2)}${u[len - 1]}`;
  if (len <= 8) return `@${u.slice(0, 2)}***${u[len - 1]}`;
  return `@${u.slice(0, 2)}***${u.slice(-2)}`;
}

async function getAvatarDataUrl(userId) {
  const key = `ol_av:${userId}`;
  try {
    const cached = await cache.get(key);
    if (cached === 'none') return null;
    if (typeof cached === 'string' && cached.startsWith('data:image/')) return cached;
  } catch {}

  try {
    const res = await api.getUserProfilePhotos({ user_id: userId, limit: 1 });
    const thumb = res?.photos?.[0]?.[0];
    if (!thumb?.file_id) {
      await cache.set(key, 'none', { ttl: 21600 }).catch(() => {});
      return null;
    }
    const bytes = await api.getFileContent(thumb.file_id);
    if (!bytes || bytes.length === 0 || bytes.length > 42000) {
      await cache.set(key, 'none', { ttl: 21600 }).catch(() => {});
      return null;
    }
    const dataUrl = `data:image/jpeg;base64,${uint8ToBase64(bytes)}`;
    await cache.set(key, dataUrl, { ttl: 86400 }).catch(() => {});
    return dataUrl;
  } catch {
    await cache.set(key, 'none', { ttl: 3600 }).catch(() => {});
    return null;
  }
}

async function getMaskedTag(userId) {
  const key = `ol_tag:${userId}`;
  try {
    const cached = await cache.get(key);
    if (typeof cached === 'string' && cached.length > 0) return cached;
  } catch {}

  let tag = maskHandle('', userId);
  try {
    const chat = await api.getChat({ chat_id: userId });
    tag = maskHandle(chat?.username, userId);
    await cache.set(key, tag, { ttl: 86400 }).catch(() => {});
  } catch {
    await cache.set(key, tag, { ttl: 3600 }).catch(() => {});
  }
  return tag;
}

export default async function (input, ctx) {
  const userId = ctx?.initData?.user?.id ?? null;
  const recipe = input?.recipe === 'shuba' ? 'shuba' : 'olivier';
  const tbl = recipe === 'shuba' ? shubaScores : olivierScores;

  const rawTop = await db
    .select({
      userId: tbl.userId,
      name: tbl.name,
      score: tbl.score,
      rankTitle: tbl.rankTitle,
      cubes: tbl.cubes,
    })
    .from(tbl)
    .orderBy(desc(tbl.score))
    .limit(20)
    .all();

  const top = await Promise.all(
    rawTop.map(async (row) => {
      const [avatar, tag] = await Promise.all([
        getAvatarDataUrl(row.userId),
        getMaskedTag(row.userId),
      ]);
      return { ...row, avatar, tag };
    })
  );

  let me = null;
  if (userId) {
    me = await db
      .select({
        userId: tbl.userId,
        name: tbl.name,
        score: tbl.score,
        rankTitle: tbl.rankTitle,
        cubes: tbl.cubes,
      })
      .from(tbl)
      .where(eq(tbl.userId, userId))
      .get();
  }

  return { recipe, top, me };
}
