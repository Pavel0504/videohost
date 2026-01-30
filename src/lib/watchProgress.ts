import { supabase } from './supabase';
import type { WatchProgress } from '../types/gridItem';

export async function getWatchProgress(
  videoIds: string[]
): Promise<{ progress: Record<string, WatchProgress>; error: { message: string } | null }> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        progress: {},
        error: null,
      };
    }

    if (videoIds.length === 0) {
      return {
        progress: {},
        error: null,
      };
    }

    const { data, error } = await supabase
      .from('watch_progress')
      .select('video_id, progress_seconds, duration_seconds, is_completed')
      .eq('user_id', user.id)
      .in('video_id', videoIds);

    if (error) {
      return {
        progress: {},
        error: { message: error.message },
      };
    }

    const progressMap: Record<string, WatchProgress> = {};
    if (data) {
      data.forEach((item) => {
        progressMap[item.video_id] = {
          video_id: item.video_id,
          progress_seconds: item.progress_seconds,
          duration_seconds: item.duration_seconds,
          is_completed: item.is_completed,
        };
      });
    }

    return { progress: progressMap, error: null };
  } catch (err) {
    return {
      progress: {},
      error: {
        message: err instanceof Error ? err.message : 'Unknown error occurred',
      },
    };
  }
}

export async function updateWatchProgress(
  videoId: string,
  progressSeconds: number,
  durationSeconds: number,
  isCompleted: boolean = false
): Promise<{ error: { message: string } | null }> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        error: { message: 'You must be logged in to save progress' },
      };
    }

    const { error } = await supabase.from('watch_progress').upsert({
      user_id: user.id,
      video_id: videoId,
      progress_seconds: progressSeconds,
      duration_seconds: durationSeconds,
      is_completed: isCompleted,
    });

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
