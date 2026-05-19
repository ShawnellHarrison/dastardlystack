/*
  # Add Trial Tracking System

  1. Changes to Tables
    - Add `trial_ends_at` column to profiles table
      - Stores when the 4-day trial period ends
      - Automatically set to created_at + 4 days for existing users
    - Add `last_reminder_shown_at` column to profiles table
      - Tracks when we last showed a trial reminder to avoid spam
      - Used to show reminder once per day
  
  2. Security
    - No RLS changes needed (profiles already has RLS)
  
  3. Trial Logic
    - Trial ends 4 days after user signup (created_at + 4 days)
    - After trial ends, app becomes read-only unless user has active subscription
    - Reminder shown once per day during trial period
*/

-- Add trial tracking columns to profiles table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'trial_ends_at'
  ) THEN
    ALTER TABLE profiles ADD COLUMN trial_ends_at timestamptz DEFAULT (now() + interval '4 days');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'last_reminder_shown_at'
  ) THEN
    ALTER TABLE profiles ADD COLUMN last_reminder_shown_at timestamptz;
  END IF;
END $$;

-- Update existing users to have trial_ends_at set based on their created_at
UPDATE profiles 
SET trial_ends_at = created_at + interval '4 days'
WHERE trial_ends_at IS NULL;