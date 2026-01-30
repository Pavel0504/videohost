import { useState, useEffect } from 'react';
import { getFolders } from '../lib/folders';
import { getFiles } from '../lib/files';
import { getWatchProgress } from '../lib/watchProgress';
import { folderToGridItem, fileToGridItem } from '../types/gridItem';
import type { GridItem } from '../types/gridItem';

export function useGridItems(folderId: string | null = null) {
  const [items, setItems] = useState<GridItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadItems = async () => {
    setLoading(true);
    setError(null);

    try {
      const [foldersResult, filesResult] = await Promise.all([
        getFolders(folderId),
        getFiles(folderId),
      ]);

      if (foldersResult.error) {
        setError(foldersResult.error.message);
        setLoading(false);
        return;
      }

      if (filesResult.error) {
        setError(filesResult.error.message);
        setLoading(false);
        return;
      }

      const videoFiles = filesResult.files.filter((file) => file.type === 'video');
      const videoIds = videoFiles.map((file) => file.id);

      const progressResult = await getWatchProgress(videoIds);

      if (progressResult.error) {
        console.warn('Failed to load watch progress:', progressResult.error.message);
      }

      const folderItems = foldersResult.folders.map(folderToGridItem);
      const fileItems = filesResult.files.map((file) =>
        fileToGridItem(file, progressResult.progress[file.id])
      );

      setItems([...folderItems, ...fileItems]);
      setLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load items');
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, [folderId]);

  return { items, loading, error, reload: loadItems };
}
