import type { Folder } from './folder';
import type { File } from './file';

export interface WatchProgress {
  video_id: string;
  progress_seconds: number;
  duration_seconds: number;
  is_completed: boolean;
}

export type GridItemType = 'folder' | 'file';

export interface GridItem {
  id: string;
  type: GridItemType;
  name: string;
  created_at: string;
  folder?: Folder;
  file?: File;
  watchProgress?: WatchProgress;
}

export function folderToGridItem(folder: Folder): GridItem {
  return {
    id: folder.id,
    type: 'folder',
    name: folder.name,
    created_at: folder.created_at,
    folder,
  };
}

export function fileToGridItem(file: File, watchProgress?: WatchProgress): GridItem {
  return {
    id: file.id,
    type: 'file',
    name: file.name,
    created_at: file.created_at,
    file,
    watchProgress,
  };
}
