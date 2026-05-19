/*
  # Add Date Fields to Projects and Subtasks

  1. Changes
    - Add `quest_date` column to `projects` table
      - Stores the date when the project is scheduled
      - Allows null for projects without specific dates
      - Uses DATE type for date-only storage
    - Add `quest_date` column to `project_subtasks` table
      - Stores the date when the subtask is scheduled
      - Allows null for subtasks without specific dates
      - Uses DATE type for date-only storage
    - Add indexes on quest_date for efficient date-based queries

  2. Notes
    - Projects can now be scheduled for specific dates
    - Subtasks can have independent dates from their parent project
    - Calendar view will display both regular tasks and project subtasks
    - Null dates indicate tasks that are not yet scheduled
*/

-- Add quest_date to projects table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projects' AND column_name = 'quest_date'
  ) THEN
    ALTER TABLE projects ADD COLUMN quest_date date;
  END IF;
END $$;

-- Add quest_date to project_subtasks table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'project_subtasks' AND column_name = 'quest_date'
  ) THEN
    ALTER TABLE project_subtasks ADD COLUMN quest_date date;
  END IF;
END $$;

-- Create indexes for efficient date-based queries
CREATE INDEX IF NOT EXISTS idx_projects_quest_date ON projects(user_id, quest_date);
CREATE INDEX IF NOT EXISTS idx_project_subtasks_quest_date ON project_subtasks(user_id, quest_date);
CREATE INDEX IF NOT EXISTS idx_project_subtasks_project_date ON project_subtasks(project_id, quest_date);
