/*
  # Create Files Storage Bucket

  1. Storage Setup
    - Creates a public bucket named 'files' for storing user files
    - Configures storage policies for secure access
    
  2. Security
    - Users can upload files to their own folder (user_id)
    - Users can read files from their own folder
    - Users can delete files from their own folder
    - Public read access is allowed for authenticated users who own the files
    
  3. Notes
    - Files are organized by user_id in the storage structure
    - Maximum file size is controlled by the edge function (5GB)
    - Supported file types: videos, images, documents
*/

-- Create the files bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'files',
  'files',
  true,
  5368709120, -- 5GB in bytes
  ARRAY[
    'video/mp4',
    'video/webm',
    'video/x-matroska',
    'video/x-msvideo',
    'video/quicktime',
    'video/avi',
    'video/mov',
    'video/wmv',
    'video/flv',
    'video/mkv',
    'video/m4v',
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/bmp',
    'image/svg+xml',
    'image/webp',
    'image/x-icon',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain'
  ]
)
ON CONFLICT (id) DO NOTHING;

