/*
  # Create Food Logs Table

  1. New Tables
    - `food_logs`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `meal_type` (text) - breakfast, lunch, dinner, snack
      - `food_name` (text, optional) - what they ate
      - `portion` (text, optional) - serving size
      - `calories` (integer, optional) - calorie count
      - `log_date` (date) - which day this log belongs to
      - `xp_reward` (integer) - XP earned for logging
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `food_logs` table
    - Add policies for authenticated users to manage their own food logs

  3. Indexes
    - Add index on user_id and log_date for fast queries
*/

CREATE TABLE IF NOT EXISTS food_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  meal_type text NOT NULL CHECK (meal_type IN ('breakfast', 'lunch', 'dinner', 'snack')),
  food_name text DEFAULT '',
  portion text DEFAULT '',
  calories integer DEFAULT NULL,
  log_date date NOT NULL DEFAULT CURRENT_DATE,
  xp_reward integer NOT NULL DEFAULT 10,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE food_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own food logs"
  ON food_logs FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own food logs"
  ON food_logs FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own food logs"
  ON food_logs FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own food logs"
  ON food_logs FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS food_logs_user_date_idx ON food_logs(user_id, log_date DESC);