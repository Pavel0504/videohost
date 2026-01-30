import { supabase } from './supabase';
import type { CreateFolderData, CreateFolderResponse, Folder } from '../types/folder';

export async function createFolder(
  data: CreateFolderData
): Promise<CreateFolderResponse> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        folder: null,
        error: { message: 'You must be logged in to create folders' },
      };
    }

    const folderName = data.name.trim();

    if (!folderName) {
      return {
        folder: null,
        error: { message: 'Folder name cannot be empty' },
      };
    }

    const { data: folder, error } = await supabase
      .from('folders')
      .insert({
        user_id: user.id,
        parent_id: data.parent_id || null,
        name: folderName,
      })
      .select()
      .maybeSingle();

    if (error) {
      return {
        folder: null,
        error: { message: error.message, code: error.code },
      };
    }

    if (!folder) {
      return {
        folder: null,
        error: { message: 'Failed to create folder' },
      };
    }

    return { folder, error: null };
  } catch (err) {
    return {
      folder: null,
      error: {
        message: err instanceof Error ? err.message : 'Unknown error occurred',
      },
    };
  }
}

export async function getFolders(
  parentId: string | null = null
): Promise<{ folders: Folder[]; error: { message: string } | null }> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        folders: [],
        error: { message: 'You must be logged in to view folders' },
      };
    }

    const query = supabase
      .from('folders')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (parentId === null) {
      query.is('parent_id', null);
    } else {
      query.eq('parent_id', parentId);
    }

    const { data: folders, error } = await query;

    if (error) {
      return {
        folders: [],
        error: { message: error.message },
      };
    }

    return { folders: folders || [], error: null };
  } catch (err) {
    return {
      folders: [],
      error: {
        message: err instanceof Error ? err.message : 'Unknown error occurred',
      },
    };
  }
}
