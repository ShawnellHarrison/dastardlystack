/*
  # Create Projects and Sub-tasks Tables

  1. New Tables
    - `projects`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users) - Owner of the project
      - `title` (text) - Project name
      - `description` (text, nullable) - Project description
      - `start_date` (date, nullable) - Project start date
      - `end_date` (date, nullable) - Project deadline/end date
      - `status` (text) - Project status: planning, in_progress, completed, on_hold
      - `color` (text) - Color theme for the project
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `project_subtasks`
      - `id` (uuid, primary key)
      - `project_id` (uuid, references projects) - Parent project
      - `user_id` (uuid, references auth.users) - Task owner
      - `title` (text) - Sub-task title
      - `completed` (boolean) - Completion status
      - `position` (integer) - Order within project
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on both tables
    - Add policies for authenticated users to manage their own projects
    - Add policies for authenticated users to manage sub-tasks of their projects

  3. Performance
    - Add indexes on user_id for both tables
    - Add index on project_id for sub-tasks
    - Add index on position for ordering sub-tasks
*/

-- Create projects table
CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text,
  start_date date,
  end_date date,
  status text DEFAULT 'planning' NOT NULL,
  color text DEFAULT 'blue' NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own projects"
  ON projects FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own projects"
  ON projects FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own projects"
  ON projects FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own projects"
  ON projects FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create project_subtasks table
CREATE TABLE IF NOT EXISTS project_subtasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  completed boolean DEFAULT false NOT NULL,
  position integer DEFAULT 0 NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE project_subtasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own project subtasks"
  ON project_subtasks FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own project subtasks"
  ON project_subtasks FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own project subtasks"
  ON project_subtasks FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own project subtasks"
  ON project_subtasks FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_projects_user_id ON projects(user_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_project_subtasks_project_id ON project_subtasks(project_id);
CREATE INDEX IF NOT EXISTS idx_project_subtasks_user_id ON project_subtasks(user_id);
CREATE INDEX IF NOT EXISTS idx_project_subtasks_position ON project_subtasks(position);
