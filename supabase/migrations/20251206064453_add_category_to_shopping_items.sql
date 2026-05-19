/*
  # Add Category Column to Shopping Items

  ## Changes Made
  
  1. Schema Changes
    - Add `category` column to `shopping_items` table
      - Type: text
      - Default: 'Other'
      - Used for AI-powered categorization of shopping items
  
  2. Indexes
    - Add index on category for filtering and grouping

  ## Important Notes
  
  This enables AI-powered food detection and categorization:
  - Gemini AI detects if items are food
  - Automatically suggests appropriate categories
  - Categories include: Produce, Dairy, Meat, Bakery, Pantry, Beverages, Snacks, Frozen, Other
*/

-- Add category column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'shopping_items' AND column_name = 'category'
  ) THEN
    ALTER TABLE shopping_items ADD COLUMN category text DEFAULT 'Other' NOT NULL;
  END IF;
END $$;

-- Create index for category filtering
CREATE INDEX IF NOT EXISTS idx_shopping_items_category ON shopping_items(category);
