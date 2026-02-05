export type FileType = 'video' | 'image' | 'document';

export interface File {
  id: string;
  user_id: string;
  folder_id: string | null;
  name: string;
  type: FileType;
  file_path: string;
  preview_path: string | null;
  size: number;
  mime_type: string;
  label?: string | null;
  label_color?: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateFileData {
  name: string;
  type: FileType;
  file_path: string;
  preview_path?: string | null;
  size: number;
  mime_type: string;
  folder_id?: string | null;
}

export interface FileError {
  message: string;
  code?: string;
}

export interface CreateFileResponse {
  file: File | null;
  error: FileError | null;
}

export interface FileUploadProgress {
  id: string;
  file: globalThis.File;
  name: string;
  type: FileType;
  size: number;
  progress: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
}
