/*
  # Add Quest Date Support to Tasks

  1. Changes
    - Add `quest_date` column to `tasks` table
      - `quest_date` (date, nullable) - The date this quest is scheduled for
      - Nullable to support both daily quests and general tasks
      - Tasks with null quest_date are general tasks
      - Tasks with a specific date are daily quests
  
  2. Performance
    - Add index on quest_date for efficient date-based queries
    - Add composite index on (user_id, quest_date) for optimal filtering

  3. Notes
    - Existing tasks will have null quest_date (general tasks)
    - New daily quests will have specific dates
    - Users can swipe between days to view/manage quests
*/

-- Add quest_date column to tasks table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'tasks' AND column_name = 'quest_date'
  ) THEN
    ALTER TABLE tasks ADD COLUMN quest_date date;
  END IF;
END $$;

-- Create indexes for efficient date-based queries
CREATE INDEX IF NOT EXISTS idx_tasks_quest_date ON tasks(quest_date);
CREATE INDEX IF NOT EXISTS idx_tasks_user_quest_date ON tasks(user_id, quest_date);
