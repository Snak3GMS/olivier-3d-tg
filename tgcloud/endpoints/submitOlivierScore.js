// endpoints/submitOlivierScore.js — saves caller's Olivier 3D score if it beats their personal best.

import { db, EndpointError } from 'sdk';
import { desc, eq } from 'sdk/db';
import { olivierScores, shubaScores } from '../schema.js';

export default async function (input, ctx) {
  const user = ctx?.initData?.user;
  if (!user?.id) {
    throw new EndpointError('User not authenticated', { code: 'NO_USER' });
  }

  const score = Math.floor(Number(input?.score ?? 0));
  const cubes = Math.max(0, Math.min(5000, Math.floor(Number(input?.cubes ?? 0))));
  const recipe = input?.recipe === 'shuba' ? 'shuba' : 'olivier';
  const tbl = recipe === 'shuba' ? shubaScores : olivierScores;
  const rankTitle = String(input?.rankTitle || (recipe === 'shuba' ? 'Шеф Шубы' : 'Мастер тазика')).slice(0, 64);

  if (!Number.isFinite(score) || score < 0 || score > 100_000) {
    throw new EndpointError('Invalid score', { code: 'INVALID_SCORE' });
  }

  const name =
    [user.first_name, user.last_name].filter(Boolean).join(' ').slice(0, 40) ||
    user.username ||
    'Шеф';
  const now = Math.floor(Date.now() / 1000);

  const existing = await db
    .select()
    .from(tbl)
    .where(eq(tbl.userId, user.id))
    .get();

  let isRecord = false;
  if (!existing) {
    await db
      .insert(tbl)
      .values({ userId: user.id, name, score, rankTitle, cubes, updatedAt: now })
      .run();
    isRecord = score > 0;
  } else if (score > existing.score) {
    await db
      .update(tbl)
      .set({ name, score, rankTitle, cubes, updatedAt: now })
      .where(eq(tbl.userId, user.id))
      .run();
    isRecord = true;
  }

  const top = await db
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

  return {
    recipe,
    isRecord,
    best: Math.max(score, existing?.score ?? 0),
    top,
  };
}
