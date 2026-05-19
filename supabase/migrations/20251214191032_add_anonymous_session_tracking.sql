/*
  # Add Anonymous Session Tracking

  1. Changes to Tables
    - Add `started_as_anonymous` column to profiles table
      - Tracks whether this user started as an anonymous session
      - Used to identify users who converted from anonymous
    - Add `anonymous_converted_at` column to profiles table
      - Timestamp of when anonymous user converted to authenticated
    - Modify `trial_ends_at` to NOT have a default value
      - Trial only starts when user authenticates with email, not during anonymous session
  
  2. Security
    - No RLS changes needed (profiles already has RLS)
  
  3. Anonymous Session Logic
    - Anonymous users can interact without creating a profile
    - Profile and trial_ends_at are only created when user authenticates
    - First 2 actions are free for anonymous users
    - On 3rd action, prompt to sign in or continue anonymously
*/

-- Add anonymous session tracking columns to profiles table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'started_as_anonymous'
  ) THEN
    ALTER TABLE profiles ADD COLUMN started_as_anonymous boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'anonymous_converted_at'
  ) THEN
    ALTER TABLE profiles ADD COLUMN anonymous_converted_at timestamptz;
  END IF;
END $$;

-- Remove default value from trial_ends_at so it only gets set on authentication
ALTER TABLE profiles ALTER COLUMN trial_ends_at DROP DEFAULT;
