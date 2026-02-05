/*
  # Add preview_path to files table

  1. Changes
    - `files` table gets new `preview_path` column to store generated preview URLs
    - Previews are generated server-side for videos, images, and PDFs
    - Preview generation happens automatically during upload

  2. Migration Details
    - Adds nullable `preview_path` text column to store preview URL
    - RLS policies remain unchanged (users access their own files)
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'files' AND column_name = 'preview_path'
  ) THEN
    ALTER TABLE files ADD COLUMN preview_path text;
  END IF;
END $$;
