/*
  # Create Writing Pages Table

  ## Changes Made
  
  1. New Tables
    - `writing_pages` table for storing user notes and writing
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `title` (text) - page name/title
      - `content` (text) - the actual writing content
      - `position` (integer) - for custom ordering
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
  
  2. Security
    - Enable RLS on `writing_pages` table
    - Add policies for users to:
      - View their own pages
      - Insert their own pages
      - Update their own pages
      - Delete their own pages
  
  3. Indexes
    - Index on user_id for fast queries
    - Composite index on user_id and position for ordering
    - Index on created_at for chronological sorting

  ## Important Notes
  
  This table supports the Writing Mode with:
  - Multiple pages per user
  - Auto-save functionality
  - Page switching
  - Page deletion
  - Future AI writing enhancement capabilities
*/

-- Create writing_pages table
CREATE TABLE IF NOT EXISTS writing_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title text DEFAULT 'New Page' NOT NULL,
  content text DEFAULT '' NOT NULL,
  position integer DEFAULT 0 NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE writing_pages ENABLE ROW LEVEL SECURITY;

-- Policies for writing_pages table
CREATE POLICY "Users can view own writing pages"
  ON writing_pages FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own writing pages"
  ON writing_pages FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own writing pages"
  ON writing_pages FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own writing pages"
  ON writing_pages FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_writing_pages_user_id ON writing_pages(user_id);
CREATE INDEX IF NOT EXISTS idx_writing_pages_user_position ON writing_pages(user_id, position);
CREATE INDEX IF NOT EXISTS idx_writing_pages_created_at ON writing_pages(created_at DESC);

-- Trigger for writing_pages updated_at
DROP TRIGGER IF EXISTS update_writing_pages_updated_at ON writing_pages;
CREATE TRIGGER update_writing_pages_updated_at
  BEFORE UPDATE ON writing_pages
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
