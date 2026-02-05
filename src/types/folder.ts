export interface Folder {
  id: string;
  user_id: string;
  parent_id: string | null;
  name: string;
  label?: string | null;
  label_color?: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateFolderData {
  name: string;
  parent_id?: string | null;
}

export interface FolderError {
  message: string;
  code?: string;
}

export interface CreateFolderResponse {
  folder: Folder | null;
  error: FolderError | null;
}
