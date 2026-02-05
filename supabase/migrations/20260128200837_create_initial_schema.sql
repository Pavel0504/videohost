/*
  # Initial Database Schema for File Video Storage

  ## Overview
  This migration creates the complete database schema for a file and video storage application
  with folder organization, user profiles, and video watch progress tracking.

  ## New Tables Created

  ### 1. `users`
  User profiles table that extends Supabase auth.users
  - `id` (uuid, PK, FK to auth.users) - User unique identifier
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last profile update timestamp

  ### 2. `folders`
  Hierarchical folder structure for organizing files
  - `id` (uuid, PK) - Folder unique identifier
  - `user_id` (uuid, FK to auth.users) - Owner of the folder
  - `parent_id` (uuid, FK to folders, nullable) - Parent folder for nested structure
  - `name` (text) - Folder name
  - `created_at` (timestamptz) - Folder creation timestamp
  - `updated_at` (timestamptz) - Last folder update timestamp

  ### 3. `files`
  Storage metadata for uploaded files (videos, images, documents)
  - `id` (uuid, PK) - File unique identifier
  - `user_id` (uuid, FK to auth.users) - Owner of the file
  - `folder_id` (uuid, FK to folders, nullable) - Parent folder (null for root)
  - `name` (text) - File display name
  - `type` (text) - File type: 'video', 'image', 'document'
  - `file_path` (text) - Path to file on storage server
  - `size` (bigint) - File size in bytes
  - `mime_type` (text) - MIME type of the file
  - `created_at` (timestamptz) - File upload timestamp
  - `updated_at` (timestamptz) - Last file metadata update timestamp

  ### 4. `watch_progress`
  Tracks video playback position for resuming
  - `id` (uuid, PK) - Progress record unique identifier
  - `user_id` (uuid, FK to auth.users) - User watching the video
  - `file_id` (uuid, FK to files) - Video file being watched
  - `position` (integer) - Current playback position in seconds
  - `duration` (integer) - Total video duration in seconds
  - `watched_at` (timestamptz) - Last watch timestamp
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last progress update timestamp

  ## Security (Row Level Security)
  
  All tables have RLS enabled with restrictive policies:
  - Users can only access their own data
  - All operations (SELECT, INSERT, UPDATE, DELETE) require authentication
  - Policies enforce user_id matching with auth.uid()

  ## Performance Optimizations

  Indexes created on:
  - folders(user_id) - Fast folder listing per user
  - folders(parent_id) - Fast subfolder queries
  - files(user_id) - Fast file listing per user
  - files(folder_id) - Fast files-in-folder queries
  - watch_progress(user_id) - Fast user progress lookup
  - watch_progress(file_id) - Fast video progress lookup
  - watch_progress(user_id, watched_at DESC) - Fast recent videos query

  ## Important Notes

  1. The users table extends auth.users - manual user record creation required after signup
  2. Folders support infinite nesting via parent_id self-reference
  3. Files with null folder_id are stored at root level
  4. Watch progress is automatically updated during video playback
  5. All timestamps use timestamptz for timezone-aware operations
*/

-- Create users profile table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create folders table for hierarchical organization
CREATE TABLE IF NOT EXISTS folders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  parent_id uuid REFERENCES folders(id) ON DELETE CASCADE,
  name text NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  CONSTRAINT folders_name_not_empty CHECK (length(trim(name)) > 0)
);

-- Create files table for storing file metadata
CREATE TABLE IF NOT EXISTS files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  folder_id uuid REFERENCES folders(id) ON DELETE CASCADE,
  name text NOT NULL,
  type text NOT NULL,
  file_path text NOT NULL,
  size bigint DEFAULT 0 NOT NULL,
  mime_type text DEFAULT '' NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  CONSTRAINT files_name_not_empty CHECK (length(trim(name)) > 0),
  CONSTRAINT files_type_valid CHECK (type IN ('video', 'image', 'document')),
  CONSTRAINT files_size_positive CHECK (size >= 0)
);

-- Create watch_progress table for tracking video playback
CREATE TABLE IF NOT EXISTS watch_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  file_id uuid REFERENCES files(id) ON DELETE CASCADE NOT NULL,
  position integer DEFAULT 0 NOT NULL,
  duration integer DEFAULT 0 NOT NULL,
  watched_at timestamptz DEFAULT now() NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  CONSTRAINT watch_progress_position_valid CHECK (position >= 0),
  CONSTRAINT watch_progress_duration_valid CHECK (duration >= 0),
  CONSTRAINT watch_progress_unique_user_file UNIQUE (user_id, file_id)
);

-- Create indexes for performance optimization
CREATE INDEX IF NOT EXISTS idx_folders_user_id ON folders(user_id);
CREATE INDEX IF NOT EXISTS idx_folders_parent_id ON folders(parent_id);
CREATE INDEX IF NOT EXISTS idx_files_user_id ON files(user_id);
CREATE INDEX IF NOT EXISTS idx_files_folder_id ON files(folder_id);
CREATE INDEX IF NOT EXISTS idx_files_type ON files(type);
CREATE INDEX IF NOT EXISTS idx_watch_progress_user_id ON watch_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_watch_progress_file_id ON watch_progress(file_id);
CREATE INDEX IF NOT EXISTS idx_watch_progress_watched_at ON watch_progress(user_id, watched_at DESC);

-- Enable Row Level Security on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE files ENABLE ROW LEVEL SECURITY;
ALTER TABLE watch_progress ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- RLS Policies for folders table
CREATE POLICY "Users can view own folders"
  ON folders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own folders"
  ON folders FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own folders"
  ON folders FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own folders"
  ON folders FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for files table
CREATE POLICY "Users can view own files"
  ON files FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own files"
  ON files FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own files"
  ON files FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own files"
  ON files FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for watch_progress table
CREATE POLICY "Users can view own watch progress"
  ON watch_progress FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own watch progress"
  ON watch_progress FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own watch progress"
  ON watch_progress FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own watch progress"
  ON watch_progress FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);