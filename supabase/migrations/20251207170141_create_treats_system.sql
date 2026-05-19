/*
  # Create Treats Reward System

  1. New Tables
    - `treats`
      - `id` (uuid, primary key) - Unique identifier for the treat
      - `user_id` (uuid, foreign key) - References auth.users
      - `title` (text) - Name of the treat/reward
      - `description` (text, nullable) - Optional description of the treat
      - `milestone_type` (text) - Type of milestone: 'quests_completed', 'level_reached', 'streak_reached'
      - `milestone_value` (integer) - The value to achieve (e.g., 5 quests, level 10, 7 day streak)
      - `is_recurring` (boolean) - Whether this treat repeats (e.g., every 5 quests vs one-time at level 10)
      - `last_claimed_at` (timestamptz, nullable) - When the treat was last claimed
      - `times_claimed` (integer) - How many times this treat has been claimed
      - `created_at` (timestamptz) - When the treat was created
      - `updated_at` (timestamptz) - When the treat was last updated

  2. Security
    - Enable RLS on `treats` table
    - Add policy for users to read their own treats
    - Add policy for users to insert their own treats
    - Add policy for users to update their own treats
    - Add policy for users to delete their own treats

  3. Indexes
    - Add index on user_id for efficient queries
    - Add index on milestone_type for filtering

  4. Notes
    - Users can create custom treats as rewards for achievements
    - The system will notify them when they hit milestones
    - Treats can be one-time or recurring rewards
    - Examples: "Ice cream after 10 quests", "Movie night at level 5", "Day off after 30 day streak"
*/

-- Create treats table
CREATE TABLE IF NOT EXISTS treats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text,
  milestone_type text NOT NULL CHECK (milestone_type IN ('quests_completed', 'level_reached', 'streak_reached')),
  milestone_value integer NOT NULL CHECK (milestone_value > 0),
  is_recurring boolean DEFAULT false,
  last_claimed_at timestamptz,
  times_claimed integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE treats ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own treats"
  ON treats FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own treats"
  ON treats FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own treats"
  ON treats FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own treats"
  ON treats FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_treats_user_id ON treats(user_id);
CREATE INDEX IF NOT EXISTS idx_treats_milestone_type ON treats(milestone_type);
CREATE INDEX IF NOT EXISTS idx_treats_user_milestone ON treats(user_id, milestone_type);
