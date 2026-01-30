import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { BreadcrumbItem } from '../types/navigation';

export function useFolderNavigation() {
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [breadcrumbs, setBreadcrumbs] = useState<BreadcrumbItem[]>([
    { id: null, name: 'Home' },
  ]);
  const [loading, setLoading] = useState(false);

  const buildBreadcrumbs = async (folderId: string | null): Promise<BreadcrumbItem[]> => {
    if (folderId === null) {
      return [{ id: null, name: 'Home' }];
    }

    const path: BreadcrumbItem[] = [];
    let currentId: string | null = folderId;

    while (currentId !== null) {
      const { data, error } = await supabase
        .from('folders')
        .select('id, name, parent_id')
        .eq('id', currentId)
        .maybeSingle<{ id: string; name: string; parent_id: string | null }>();

      if (error || !data) {
        break;
      }

      const folder: { id: string; name: string; parent_id: string | null } = data;
      path.unshift({ id: folder.id, name: folder.name });
      currentId = folder.parent_id;
    }

    return [{ id: null, name: 'Home' }, ...path];
  };

  const navigateToFolder = async (folderId: string | null) => {
    setLoading(true);
    const newBreadcrumbs = await buildBreadcrumbs(folderId);
    setBreadcrumbs(newBreadcrumbs);
    setCurrentFolderId(folderId);
    setLoading(false);
  };

  const goBack = () => {
    if (breadcrumbs.length > 1) {
      const parentBreadcrumb = breadcrumbs[breadcrumbs.length - 2];
      navigateToFolder(parentBreadcrumb.id);
    }
  };

  useEffect(() => {
    buildBreadcrumbs(currentFolderId).then(setBreadcrumbs);
  }, []);

  return {
    currentFolderId,
    breadcrumbs,
    loading,
    navigateToFolder,
    goBack,
    canGoBack: breadcrumbs.length > 1,
  };
}
