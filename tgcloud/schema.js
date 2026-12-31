import { integer, table, text } from 'sdk/db';

// Leaderboard table for «Рецепт Оливье» Mini App.
// One row per Telegram user storing their personal best score.
export const olivierScores = table('olivier_scores', {
  userId: integer('user_id').primaryKey(),
  name: text('name').notNull(),
  score: integer('score').notNull().default(0),
  rankTitle: text('rank_title').notNull().default('Мастер тазика'),
  cubes: integer('cubes').notNull().default(0),
  updatedAt: integer('updated_at').notNull(),
});
