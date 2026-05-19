/*
  # Fix Anonymous User Profile Creation

  ## Problem
  The `handle_new_user()` trigger fails for anonymous users because:
  - Anonymous users don't have an email address
  - The profiles table requires `email NOT NULL`
  - This causes "Database error creating anonymous user"

  ## Solution
  1. Make `email` column nullable (anonymous users don't have email)
  2. Update the `handle_new_user()` trigger to skip profile creation for anonymous users
  3. Anonymous users will only get a profile created when they convert to authenticated users

  ## Changes Made
  1. Alter profiles table to make email nullable
  2. Update the trigger to only create profiles for non-anonymous users
*/

-- Make email nullable for anonymous users
ALTER TABLE profiles ALTER COLUMN email DROP NOT NULL;

-- Update the trigger function to skip profile creation for anonymous users
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Only create profile for non-anonymous users (users with an email)
  IF new.email IS NOT NULL THEN
    INSERT INTO public.profiles (id, email, full_name, avatar_url)
    VALUES (
      new.id,
      new.email,
      new.raw_user_meta_data->>'full_name',
      new.raw_user_meta_data->>'avatar_url'
    );
  END IF;
  
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recreate the trigger to use the updated function
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
