/*
  # Add Labels and Label Colors to Folders and Files

  1. Changes
    - Add `label` column to `folders` table (text, nullable)
    - Add `label_color` column to `folders` table (text, nullable, default '#3B82F6')
    - Add `label` column to `files` table (text, nullable)
    - Add `label_color` column to `files` table (text, nullable, default '#3B82F6')

  2. Notes
    - Labels are optional (can be null)
    - Default label color is blue (#3B82F6)
    - Label colors are stored as hex color codes
*/

-- Add label columns to folders table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'folders' AND column_name = 'label'
  ) THEN
    ALTER TABLE folders ADD COLUMN label text;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'folders' AND column_name = 'label_color'
  ) THEN
    ALTER TABLE folders ADD COLUMN label_color text DEFAULT '#3B82F6';
  END IF;
END $$;

-- Add label columns to files table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'files' AND column_name = 'label'
  ) THEN
    ALTER TABLE files ADD COLUMN label text;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'files' AND column_name = 'label_color'
  ) THEN
    ALTER TABLE files ADD COLUMN label_color text DEFAULT '#3B82F6';
  END IF;
END $$;