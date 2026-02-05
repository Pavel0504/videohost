/*
  # Add File Sharing System

  1. New Tables
    - `shared_links`
      - `id` (uuid, primary key) - Unique identifier for the share link
      - `file_id` (uuid, foreign key) - Reference to the file being shared
      - `user_id` (uuid, foreign key) - Owner of the file
      - `share_token` (text, unique) - Unique token for public access
      - `is_active` (boolean) - Whether the link is active
      - `created_at` (timestamptz) - When the link was created
      - `updated_at` (timestamptz) - Last update timestamp

  2. Security
    - Enable RLS on `shared_links` table
    - Add policies:
      - Users can create share links for their own files
      - Users can view their own share links
      - Users can delete/deactivate their own share links
      - Public can access file info via valid share token

  3. Indexes
    - Index on share_token for fast lookup
    - Index on file_id for finding existing shares
*/

-- Create shared_links table
CREATE TABLE IF NOT EXISTS shared_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  file_id uuid NOT NULL REFERENCES files(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  share_token text UNIQUE NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_shared_links_token ON shared_links(share_token);
CREATE INDEX IF NOT EXISTS idx_shared_links_file_id ON shared_links(file_id);
CREATE INDEX IF NOT EXISTS idx_shared_links_user_id ON shared_links(user_id);

-- Enable RLS
ALTER TABLE shared_links ENABLE ROW LEVEL SECURITY;

-- Policy: Users can create share links for their own files
CREATE POLICY "Users can create share links for own files"
  ON shared_links
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM files
      WHERE files.id = file_id
      AND files.user_id = auth.uid()
    )
  );

-- Policy: Users can view their own share links
CREATE POLICY "Users can view own share links"
  ON shared_links
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Policy: Users can update their own share links
CREATE POLICY "Users can update own share links"
  ON shared_links
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Policy: Users can delete their own share links
CREATE POLICY "Users can delete own share links"
  ON shared_links
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Policy: Public can view active share links (for validation)
CREATE POLICY "Public can view active share links"
  ON shared_links
  FOR SELECT
  TO anon
  USING (is_active = true);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_shared_links_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at
DROP TRIGGER IF EXISTS update_shared_links_updated_at ON shared_links;
CREATE TRIGGER update_shared_links_updated_at
  BEFORE UPDATE ON shared_links
  FOR EACH ROW
  EXECUTE FUNCTION update_shared_links_updated_at();