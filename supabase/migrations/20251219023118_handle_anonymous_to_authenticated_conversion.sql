/*
  # Handle Anonymous to Authenticated User Conversion

  1. Purpose
    - When anonymous users convert to authenticated (via magic link), create/update their profile
    - Track that they started as anonymous and when they converted
    - Grant them a 7-day trial when they convert

  2. Changes
    - Create trigger function to detect when anonymous users add an email
    - Update profiles table with conversion tracking
    - Set trial_ends_at to 7 days from conversion

  3. Security
    - No RLS changes needed (existing policies apply)
*/

-- Create or update function to handle anonymous user conversion
CREATE OR REPLACE FUNCTION handle_anonymous_conversion()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if user just converted from anonymous to authenticated
  -- (email changed from NULL to something, or is_anonymous changed to false)
  IF (OLD.email IS NULL AND NEW.email IS NOT NULL)
     OR (OLD.is_anonymous = true AND NEW.is_anonymous = false) THEN

    -- Create or update profile for the converted user
    INSERT INTO public.profiles (
      id,
      email,
      full_name,
      avatar_url,
      started_as_anonymous,
      anonymous_converted_at,
      trial_ends_at
    )
    VALUES (
      NEW.id,
      NEW.email,
      NEW.raw_user_meta_data->>'full_name',
      NEW.raw_user_meta_data->>'avatar_url',
      true,
      NOW(),
      NOW() + INTERVAL '7 days'
    )
    ON CONFLICT (id)
    DO UPDATE SET
      email = EXCLUDED.email,
      full_name = COALESCE(EXCLUDED.full_name, profiles.full_name),
      avatar_url = COALESCE(EXCLUDED.avatar_url, profiles.avatar_url),
      started_as_anonymous = true,
      anonymous_converted_at = NOW(),
      trial_ends_at = COALESCE(profiles.trial_ends_at, NOW() + INTERVAL '7 days'),
      updated_at = NOW();
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop existing trigger if it exists and recreate
DROP TRIGGER IF EXISTS on_anonymous_user_converted ON auth.users;
CREATE TRIGGER on_anonymous_user_converted
  AFTER UPDATE ON auth.users
  FOR EACH ROW
  WHEN (OLD.email IS DISTINCT FROM NEW.email OR OLD.is_anonymous IS DISTINCT FROM NEW.is_anonymous)
  EXECUTE FUNCTION handle_anonymous_conversion();