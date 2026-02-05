import { supabase } from './supabase';
import type { CreateFileData, CreateFileResponse, File, FileType } from '../types/file';

export function getFileTypeFromMimeType(mimeType: string): FileType {
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType.startsWith('image/')) return 'image';
  return 'document';
}

export async function createFile(
  data: CreateFileData
): Promise<CreateFileResponse> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        file: null,
        error: { message: 'You must be logged in to upload files' },
      };
    }

    const fileName = data.name.trim();

    if (!fileName) {
      return {
        file: null,
        error: { message: 'File name cannot be empty' },
      };
    }

    const { data: file, error } = await supabase
      .from('files')
      .insert({
        user_id: user.id,
        folder_id: data.folder_id || null,
        name: fileName,
        type: data.type,
        file_path: data.file_path,
        preview_path: data.preview_path || null,
        size: data.size,
        mime_type: data.mime_type,
      })
      .select()
      .maybeSingle();

    if (error) {
      return {
        file: null,
        error: { message: error.message, code: error.code },
      };
    }

    if (!file) {
      return {
        file: null,
        error: { message: 'Failed to create file record' },
      };
    }

    return { file, error: null };
  } catch (err) {
    return {
      file: null,
      error: {
        message: err instanceof Error ? err.message : 'Unknown error occurred',
      },
    };
  }
}

export async function getFiles(
  folderId: string | null = null
): Promise<{ files: File[]; error: { message: string } | null }> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        files: [],
        error: { message: 'You must be logged in to view files' },
      };
    }

    const query = supabase
      .from('files')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (folderId === null) {
      query.is('folder_id', null);
    } else {
      query.eq('folder_id', folderId);
    }

    const { data: files, error } = await query;

    if (error) {
      return {
        files: [],
        error: { message: error.message },
      };
    }

    return { files: files || [], error: null };
  } catch (err) {
    return {
      files: [],
      error: {
        message: err instanceof Error ? err.message : 'Unknown error occurred',
      },
    };
  }
}

export async function uploadFile(
  file: globalThis.File,
  onProgress: (progress: number) => void
): Promise<{ success: boolean; filePath: string; previewPath?: string | null; error?: string }> {
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      return {
        success: false,
        filePath: '',
        error: 'You must be logged in to upload files',
      };
    }

    const formData = new FormData();
    formData.append('file', file);

    const xhr = new XMLHttpRequest();

    return new Promise((resolve) => {
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const progress = (e.loaded / e.total) * 100;
          onProgress(Math.min(progress, 95));
        }
      });

      xhr.addEventListener('load', () => {
        onProgress(100);

        if (xhr.status === 200) {
          try {
            const response = JSON.parse(xhr.responseText);
            resolve({
              success: true,
              filePath: response.filePath,
              previewPath: response.previewPath,
            });
          } catch (err) {
            resolve({
              success: false,
              filePath: '',
              error: 'Failed to parse server response',
            });
          }
        } else {
          try {
            const errorResponse = JSON.parse(xhr.responseText);
            resolve({
              success: false,
              filePath: '',
              error: errorResponse.error || 'Upload failed',
            });
          } catch {
            resolve({
              success: false,
              filePath: '',
              error: `Upload failed with status ${xhr.status}`,
            });
          }
        }
      });

      xhr.addEventListener('error', () => {
        resolve({
          success: false,
          filePath: '',
          error: 'Network error occurred during upload',
        });
      });

      xhr.addEventListener('abort', () => {
        resolve({
          success: false,
          filePath: '',
          error: 'Upload was cancelled',
        });
      });

      const apiUrl = `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/upload`;

      xhr.open('POST', apiUrl);
      xhr.setRequestHeader('Authorization', `Bearer ${session.access_token}`);
      xhr.send(formData);
    });
  } catch (err) {
    return {
      success: false,
      filePath: '',
      error: err instanceof Error ? err.message : 'Unknown error occurred',
    };
  }
}

export async function deleteFileFromStorage(
  filePath: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      return {
        success: false,
        error: 'You must be logged in to delete files',
      };
    }

    const urlParts = filePath.split('/').filter(part => part.length > 0);
    const fileName = urlParts[urlParts.length - 1];
    const userId = urlParts[urlParts.length - 2];

    if (!userId || !fileName) {
      return {
        success: false,
        error: 'Invalid file path',
      };
    }

    const apiUrl = `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/files/${userId}/${fileName}`;

    const response = await fetch(apiUrl, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${session.access_token}`,
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      return { success: true };
    } else {
      const errorData = await response.json();
      return {
        success: false,
        error: errorData.error || 'Failed to delete file',
      };
    }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Unknown error occurred',
    };
  }
}
