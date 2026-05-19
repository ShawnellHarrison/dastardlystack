/*
  # Hero Cards & Notifications System

  ## Summary
  Adds two tables to support the collectible hero card system and in-app
  notification preferences for the Dastardly gamified productivity dashboard.

  ## New Tables

  ### hero_card_progress
  Tracks per-user card XP, evolution tier, unlocked weapons, and which card
  is currently equipped as the active UI theme.
  - `user_id` (uuid, FK auth.users) - owner
  - `card_id` (text) - matches a static card definition (e.g. "dastardly_neon")
  - `card_xp` (int) - XP accumulated specifically on this card
  - `card_level` (int) - card-specific level (0-10+)
  - `evolution_tier` (int) - 0=Basic, 1=Advanced, 2=Elite, 3=Legendary, 4=Transcendent
  - `unlocked_weapons` (text[]) - array of weapon IDs unlocked
  - `is_equipped` (bool) - true if this is the user's active hero card
  - `tasks_completed_with_card` (int) - completion count while this card was equipped

  ### notification_preferences
  Stores the user's opt-in preferences for each notification type.
  - `user_id` (uuid, FK auth.users) - owner
  - `streak_alerts` (bool) - warn before losing a streak
  - `xp_milestones` (bool) - celebrate XP thresholds
  - `daily_reminder_hour` (int nullable) - local hour (0-23) for daily planning nudge
  - `weekly_reminder_dow` (int nullable) - 0=Sun..6=Sat for weekly planning nudge
  - `reengage_after_days` (int) - show re-engagement prompt after N idle days
  - `motivational_nudges` (bool) - "take your time back" nudges
  - `task_reminders` (bool) - remind about incomplete tasks

  ## Security
  RLS enabled on both tables with per-user read/write policies.
*/

-- ── hero_card_progress ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS hero_card_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  card_id text NOT NULL DEFAULT 'dastardly_neon',
  card_xp integer NOT NULL DEFAULT 0,
  card_level integer NOT NULL DEFAULT 1,
  evolution_tier integer NOT NULL DEFAULT 0,
  unlocked_weapons text[] NOT NULL DEFAULT '{}',
  is_equipped boolean NOT NULL DEFAULT false,
  tasks_completed_with_card integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, card_id)
);

ALTER TABLE hero_card_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own hero card progress"
  ON hero_card_progress FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own hero card progress"
  ON hero_card_progress FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own hero card progress"
  ON hero_card_progress FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ── notification_preferences ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notification_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  streak_alerts boolean NOT NULL DEFAULT true,
  xp_milestones boolean NOT NULL DEFAULT true,
  daily_reminder_hour integer DEFAULT NULL,
  weekly_reminder_dow integer DEFAULT NULL,
  reengage_after_days integer NOT NULL DEFAULT 3,
  motivational_nudges boolean NOT NULL DEFAULT true,
  task_reminders boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE notification_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own notification preferences"
  ON notification_preferences FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own notification preferences"
  ON notification_preferences FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own notification preferences"
  ON notification_preferences FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Indexes for fast lookup
CREATE INDEX IF NOT EXISTS hero_card_progress_user_idx ON hero_card_progress(user_id);
CREATE INDEX IF NOT EXISTS hero_card_progress_equipped_idx ON hero_card_progress(user_id, is_equipped) WHERE is_equipped = true;
CREATE INDEX IF NOT EXISTS notification_prefs_user_idx ON notification_preferences(user_id);
