/*
  # Add Details Field to Tasks

  1. Changes
    - Add `details` column to `tasks` table
      - `details` (text, nullable) - Additional information about the quest
      - Allows users to add notes, context, or specifications for each quest
      - Nullable to maintain backward compatibility with existing tasks

  2. Notes
    - Existing tasks will have null details by default
    - Users can now click on quests to edit details and change dates
    - This enhances the quest management experience
*/

-- Add details column to tasks table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'tasks' AND column_name = 'details'
  ) THEN
    ALTER TABLE tasks ADD COLUMN details text;
  END IF;
END $$;
