// endpoints/submitOlivierScore.js — saves caller's Olivier 3D score if it beats their personal best.

import { db, EndpointError } from 'sdk';
import { desc, eq } from 'sdk/db';
import { olivierScores } from '../schema.js';

export default async function (input, ctx) {
  const user = ctx?.initData?.user;
  if (!user?.id) {
    throw new EndpointError('User not authenticated', { code: 'NO_USER' });
  }

  const score = Math.floor(Number(input?.score ?? 0));
  const cubes = Math.max(0, Math.min(5000, Math.floor(Number(input?.cubes ?? 0))));
  const rankTitle = String(input?.rankTitle || 'Мастер тазика').slice(0, 64);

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
    .from(olivierScores)
    .where(eq(olivierScores.userId, user.id))
    .get();

  let isRecord = false;
  if (!existing) {
    await db
      .insert(olivierScores)
      .values({ userId: user.id, name, score, rankTitle, cubes, updatedAt: now })
      .run();
    isRecord = score > 0;
  } else if (score > existing.score) {
    await db
      .update(olivierScores)
      .set({ name, score, rankTitle, cubes, updatedAt: now })
      .where(eq(olivierScores.userId, user.id))
      .run();
    isRecord = true;
  }

  const top = await db
    .select({
      userId: olivierScores.userId,
      name: olivierScores.name,
      score: olivierScores.score,
      rankTitle: olivierScores.rankTitle,
      cubes: olivierScores.cubes,
    })
    .from(olivierScores)
    .orderBy(desc(olivierScores.score))
    .limit(20)
    .all();

  return {
    isRecord,
    best: Math.max(score, existing?.score ?? 0),
    top,
  };
}
