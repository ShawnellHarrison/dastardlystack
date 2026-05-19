/*
  # Add Description Field to Project Subtasks

  1. Changes
    - Add `description` column to `project_subtasks` table
      - Type: text (nullable)
      - Purpose: Allow users to add detailed notes/descriptions to subtasks

  2. Notes
    - This is a non-destructive addition
    - Existing subtasks will have null descriptions by default
*/

-- Add description column to project_subtasks
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'project_subtasks' AND column_name = 'description'
  ) THEN
    ALTER TABLE project_subtasks ADD COLUMN description text;
  END IF;
END $$;
