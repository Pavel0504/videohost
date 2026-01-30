import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { GridItem } from '../types/gridItem';
import { fileToGridItem } from '../types/gridItem';
import type { File } from '../types/file';
import type { WatchProgress } from '../types/gridItem';

interface ContinueWatchingData {
  video: GridItem | null;
  loading: boolean;
  error: string | null;
}

export function useContinueWatching(): ContinueWatchingData {
  const [video, setVideo] = useState<GridItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLastWatchedVideo = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          setLoading(false);
          return;
        }

        const { data: watchProgressData, error: progressError } = await supabase
          .from('watch_progress')
          .select('video_id, progress_seconds, duration_seconds, is_completed, updated_at')
          .eq('user_id', user.id)
          .eq('is_completed', false)
          .gt('progress_seconds', 0)
          .order('updated_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (progressError) {
          setError(progressError.message);
          setLoading(false);
          return;
        }

        if (!watchProgressData) {
          setLoading(false);
          return;
        }

        const { data: fileData, error: fileError } = await supabase
          .from('files')
          .select('*')
          .eq('id', watchProgressData.video_id)
          .eq('type', 'video')
          .maybeSingle<File>();

        if (fileError) {
          setError(fileError.message);
          setLoading(false);
          return;
        }

        if (!fileData) {
          setLoading(false);
          return;
        }

        const watchProgress: WatchProgress = {
          video_id: watchProgressData.video_id,
          progress_seconds: watchProgressData.progress_seconds,
          duration_seconds: watchProgressData.duration_seconds,
          is_completed: watchProgressData.is_completed,
        };

        const gridItem = fileToGridItem(fileData, watchProgress);
        setVideo(gridItem);
        setLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load continue watching data');
        setLoading(false);
      }
    };

    fetchLastWatchedVideo();
  }, []);

  return { video, loading, error };
}
