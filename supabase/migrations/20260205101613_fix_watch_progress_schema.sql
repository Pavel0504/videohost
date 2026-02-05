/*
  # Fix watch_progress Table Schema

  This migration updates the watch_progress table to match the expected schema used throughout the application.

  ## Changes Made

  1. **Rename Columns**:
     - `file_id` → `video_id` (more descriptive for video files)
     - `position` → `progress_seconds` (clearer unit indication)
     - `duration` → `duration_seconds` (clearer unit indication)

  2. **Add New Column**:
     - `is_completed` (boolean) - Flag to mark videos as fully watched

  3. **Update Constraints**:
     - Update UNIQUE constraint to use `video_id` instead of `file_id`
     - Update CHECK constraints to use new column names

  4. **Update Indexes**:
     - Update indexes to reference new column names

  ## Important Notes

  - This migration preserves all existing data
  - The `video_id` column maintains the foreign key relationship to the `files` table
  - The `is_completed` column defaults to `false` for existing records
  - All RLS policies remain intact and functional
*/

-- Step 1: Rename columns
ALTER TABLE watch_progress 
  RENAME COLUMN file_id TO video_id;

ALTER TABLE watch_progress 
  RENAME COLUMN position TO progress_seconds;

ALTER TABLE watch_progress 
  RENAME COLUMN duration TO duration_seconds;

-- Step 2: Add is_completed column
ALTER TABLE watch_progress 
  ADD COLUMN IF NOT EXISTS is_completed boolean DEFAULT false NOT NULL;

-- Step 3: Update constraints (drop old, create new with updated column names)
ALTER TABLE watch_progress 
  DROP CONSTRAINT IF EXISTS watch_progress_position_valid;

ALTER TABLE watch_progress 
  DROP CONSTRAINT IF EXISTS watch_progress_duration_valid;

ALTER TABLE watch_progress 
  DROP CONSTRAINT IF EXISTS watch_progress_unique_user_file;

ALTER TABLE watch_progress 
  ADD CONSTRAINT watch_progress_progress_valid CHECK (progress_seconds >= 0);

ALTER TABLE watch_progress 
  ADD CONSTRAINT watch_progress_duration_valid CHECK (duration_seconds >= 0);

ALTER TABLE watch_progress 
  ADD CONSTRAINT watch_progress_unique_user_video UNIQUE (user_id, video_id);

-- Step 4: Drop old indexes and create new ones with updated column names
DROP INDEX IF EXISTS idx_watch_progress_file_id;
CREATE INDEX IF NOT EXISTS idx_watch_progress_video_id ON watch_progress(video_id);

-- The index on (user_id, watched_at DESC) already exists and doesn't need updating
-- The index on user_id already exists and doesn't need updating

-- Optional: Add index for completed videos query
CREATE INDEX IF NOT EXISTS idx_watch_progress_completed ON watch_progress(user_id, is_completed, updated_at DESC);
