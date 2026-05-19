/*
  # Create Shopping Items Table

  ## Changes Made
  
  1. New Tables
    - `shopping_items` table for storing shopping list items
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `name` (text) - item name
      - `checked` (boolean, default false) - completion status
      - `position` (integer) - for custom ordering
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
  
  2. Security
    - Enable RLS on `shopping_items` table
    - Add policies for users to:
      - View their own items
      - Insert their own items
      - Update their own items
      - Delete their own items
  
  3. Indexes
    - Index on user_id for fast queries
    - Index on checked status for filtering
    - Composite index on user_id and position for ordering

  ## Important Notes
  
  This table supports the Shopping List mode with:
  - Check/uncheck functionality
  - Auto-sorting (unchecked first, checked last)
  - Quick deletion
  - Future AI expansion capabilities
*/

-- Create shopping_items table
CREATE TABLE IF NOT EXISTS shopping_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  checked boolean DEFAULT false NOT NULL,
  position integer DEFAULT 0 NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE shopping_items ENABLE ROW LEVEL SECURITY;

-- Policies for shopping_items table
CREATE POLICY "Users can view own shopping items"
  ON shopping_items FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own shopping items"
  ON shopping_items FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own shopping items"
  ON shopping_items FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own shopping items"
  ON shopping_items FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_shopping_items_user_id ON shopping_items(user_id);
CREATE INDEX IF NOT EXISTS idx_shopping_items_checked ON shopping_items(checked);
CREATE INDEX IF NOT EXISTS idx_shopping_items_user_position ON shopping_items(user_id, position);

-- Trigger for shopping_items updated_at
DROP TRIGGER IF EXISTS update_shopping_items_updated_at ON shopping_items;
CREATE TRIGGER update_shopping_items_updated_at
  BEFORE UPDATE ON shopping_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
