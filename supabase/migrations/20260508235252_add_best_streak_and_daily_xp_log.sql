/*
  # Add best_streak to user_progress and create daily_xp_log table

  1. Changes to user_progress
    - `best_streak` (int, default 0): all-time highest streak ever achieved

  2. New Tables
    - `daily_xp_log`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `log_date` (date): the calendar day
      - `xp_earned` (int): total XP earned that day
      - `quests_completed` (int): tasks completed that day
      - unique constraint on (user_id, log_date) so we upsert safely

  3. Security
    - RLS enabled on daily_xp_log
    - Users can only read/write their own rows
*/

-- Add best_streak to user_progress
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_progress' AND column_name = 'best_streak'
  ) THEN
    ALTER TABLE user_progress ADD COLUMN best_streak int NOT NULL DEFAULT 0;
  END IF;
END $$;

-- Backfill best_streak from current_streak for existing users
UPDATE user_progress
SET best_streak = GREATEST(best_streak, current_streak)
WHERE best_streak < current_streak;

-- daily_xp_log table
CREATE TABLE IF NOT EXISTS daily_xp_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  log_date date NOT NULL DEFAULT CURRENT_DATE,
  xp_earned int NOT NULL DEFAULT 0,
  quests_completed int NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT daily_xp_log_user_date_unique UNIQUE (user_id, log_date)
);

ALTER TABLE daily_xp_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can select own daily xp log"
  ON daily_xp_log FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own daily xp log"
  ON daily_xp_log FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own daily xp log"
  ON daily_xp_log FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS daily_xp_log_user_date_idx ON daily_xp_log(user_id, log_date DESC);
