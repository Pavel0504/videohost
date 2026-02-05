import { supabase } from './supabase';
import { deleteFileFromStorage } from './files';
import type { GridItem } from '../types/gridItem';

export async function deleteFolder(
  folderId: string
): Promise<{ error: { message: string } | null }> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        error: { message: 'You must be logged in to delete folders' },
      };
    }

    const { error } = await supabase
      .from('folders')
      .delete()
      .eq('id', folderId)
      .eq('user_id', user.id);

    if (error) {
      return { error: { message: error.message } };
    }

    return { error: null };
  } catch (err) {
    return {
      error: {
        message: err instanceof Error ? err.message : 'Unknown error occurred',
      },
    };
  }
}

export async function deleteFile(
  fileId: string
): Promise<{ error: { message: string } | null }> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        error: { message: 'You must be logged in to delete files' },
      };
    }

    const { data: file } = await supabase
      .from('files')
      .select('file_path')
      .eq('id', fileId)
      .eq('user_id', user.id)
      .maybeSingle();

    if (file && file.file_path) {
      await deleteFileFromStorage(file.file_path);
    }

    const { error } = await supabase
      .from('files')
      .delete()
      .eq('id', fileId)
      .eq('user_id', user.id);

    if (error) {
      return { error: { message: error.message } };
    }

    return { error: null };
  } catch (err) {
    return {
      error: {
        message: err instanceof Error ? err.message : 'Unknown error occurred',
      },
    };
  }
}

export async function deleteItems(
  items: GridItem[]
): Promise<{ error: { message: string } | null }> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        error: { message: 'You must be logged in to delete items' },
      };
    }

    const folders = items.filter((item) => item.type === 'folder');
    const files = items.filter((item) => item.type === 'file');

    if (files.length > 0) {
      await Promise.all(
        files
          .filter((item) => item.file?.file_path)
          .map((item) => deleteFileFromStorage(item.file!.file_path))
      );
    }

    if (folders.length > 0) {
      const { error: folderError } = await supabase
        .from('folders')
        .delete()
        .in(
          'id',
          folders.map((f) => f.id)
        )
        .eq('user_id', user.id);

      if (folderError) {
        return { error: { message: folderError.message } };
      }
    }

    if (files.length > 0) {
      const { error: fileError } = await supabase
        .from('files')
        .delete()
        .in(
          'id',
          files.map((f) => f.id)
        )
        .eq('user_id', user.id);

      if (fileError) {
        return { error: { message: fileError.message } };
      }
    }

    return { error: null };
  } catch (err) {
    return {
      error: {
        message: err instanceof Error ? err.message : 'Unknown error occurred',
      },
    };
  }
}

export async function renameFolder(
  folderId: string,
  newName: string,
  label?: string | null,
  labelColor?: string | null
): Promise<{ error: { message: string } | null }> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        error: { message: 'You must be logged in to rename folders' },
      };
    }

    const trimmedName = newName.trim();

    if (!trimmedName) {
      return {
        error: { message: 'Folder name cannot be empty' },
      };
    }

    const updateData: {
      name: string;
      label?: string | null;
      label_color?: string | null;
    } = { name: trimmedName };

    if (label !== undefined) {
      updateData.label = label;
      updateData.label_color = labelColor;
    }

    const { error } = await supabase
      .from('folders')
      .update(updateData)
      .eq('id', folderId)
      .eq('user_id', user.id);

    if (error) {
      return { error: { message: error.message } };
    }

    return { error: null };
  } catch (err) {
    return {
      error: {
        message: err instanceof Error ? err.message : 'Unknown error occurred',
      },
    };
  }
}

export async function renameFile(
  fileId: string,
  newName: string,
  label?: string | null,
  labelColor?: string | null
): Promise<{ error: { message: string } | null }> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        error: { message: 'You must be logged in to rename files' },
      };
    }

    const trimmedName = newName.trim();

    if (!trimmedName) {
      return {
        error: { message: 'File name cannot be empty' },
      };
    }

    const updateData: {
      name: string;
      label?: string | null;
      label_color?: string | null;
    } = { name: trimmedName };

    if (label !== undefined) {
      updateData.label = label;
      updateData.label_color = labelColor;
    }

    const { error } = await supabase
      .from('files')
      .update(updateData)
      .eq('id', fileId)
      .eq('user_id', user.id);

    if (error) {
      return { error: { message: error.message } };
    }

    return { error: null };
  } catch (err) {
    return {
      error: {
        message: err instanceof Error ? err.message : 'Unknown error occurred',
      },
    };
  }
}

export async function moveFolder(
  folderId: string,
  targetFolderId: string | null
): Promise<{ error: { message: string } | null }> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        error: { message: 'You must be logged in to move folders' },
      };
    }

    const { error } = await supabase
      .from('folders')
      .update({ parent_id: targetFolderId })
      .eq('id', folderId)
      .eq('user_id', user.id);

    if (error) {
      return { error: { message: error.message } };
    }

    return { error: null };
  } catch (err) {
    return {
      error: {
        message: err instanceof Error ? err.message : 'Unknown error occurred',
      },
    };
  }
}

export async function moveFile(
  fileId: string,
  targetFolderId: string | null
): Promise<{ error: { message: string } | null }> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        error: { message: 'You must be logged in to move files' },
      };
    }

    const { error } = await supabase
      .from('files')
      .update({ folder_id: targetFolderId })
      .eq('id', fileId)
      .eq('user_id', user.id);

    if (error) {
      return { error: { message: error.message } };
    }

    return { error: null };
  } catch (err) {
    return {
      error: {
        message: err instanceof Error ? err.message : 'Unknown error occurred',
      },
    };
  }
}
