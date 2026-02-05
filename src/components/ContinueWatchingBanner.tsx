import { useState, useEffect } from 'react';
import { Play, X } from 'lucide-react';
import { useContinueWatching } from '../hooks/useContinueWatching';
import type { GridItem } from '../types/gridItem';

interface ContinueWatchingBannerProps {
  onContinueWatching: (video: GridItem) => void;
}

const DISMISS_KEY = 'continue_watching_dismissed';

export function ContinueWatchingBanner({ onContinueWatching }: ContinueWatchingBannerProps) {
  const { video, loading } = useContinueWatching();
  const [isDismissed, setIsDismissed] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (video && video.watchProgress) {
      const dismissedVideoId = localStorage.getItem(DISMISS_KEY);
      if (dismissedVideoId !== video.id) {
        setTimeout(() => setIsVisible(true), 300);
      } else {
        setIsDismissed(true);
      }
    }
  }, [video]);

  const handleDismiss = () => {
    setIsVisible(false);
    setTimeout(() => {
      if (video) {
        localStorage.setItem(DISMISS_KEY, video.id);
        setIsDismissed(true);
      }
    }, 300);
  };

  const handleContinue = () => {
    if (video) {
      onContinueWatching(video);
    }
  };

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgressPercentage = (): number => {
    if (!video || !video.watchProgress) return 0;
    return (video.watchProgress.progress_seconds / video.watchProgress.duration_seconds) * 100;
  };

  if (loading || !video || !video.watchProgress || isDismissed) {
    return null;
  }

  return (
    <div
      className={`transition-all duration-500 ease-out overflow-hidden ${
        isVisible ? 'max-h-48 opacity-100 mb-6' : 'max-h-0 opacity-0 mb-0'
      }`}
    >
      <div
        className="rounded-xl p-4 md:p-6 shadow-lg relative overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          boxShadow: `0 4px 12px var(--shadow)`,
          border: `2px solid var(--accent)`,
        }}
      >
        <div
          className="absolute bottom-0 left-0 h-1 transition-all"
          style={{
            backgroundColor: 'var(--accent)',
            width: `${getProgressPercentage()}%`,
            opacity: 0.3,
          }}
        />

        <div className="flex items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <div
                className="w-2 h-2 rounded-full animate-pulse"
                style={{ backgroundColor: 'var(--accent)' }}
              />
              <p
                className="text-xs md:text-sm font-semibold uppercase tracking-wide"
                style={{ color: 'var(--accent)' }}
              >
                Продолжить просмотр
              </p>
            </div>

            <h3
              className="text-base md:text-lg font-bold mb-2 truncate"
              style={{ color: 'var(--text-primary)' }}
              title={video.name}
            >
              {video.name}
            </h3>

            <div className="flex items-center gap-3 text-sm">
              <div className="flex items-center gap-2">
                <div
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: 'var(--text-tertiary)' }}
                />
                <span style={{ color: 'var(--text-secondary)' }}>
                  {formatTime(video.watchProgress.progress_seconds)} /{' '}
                  {formatTime(video.watchProgress.duration_seconds)}
                </span>
              </div>

              <div
                className="hidden sm:flex items-center gap-2 px-2 py-1 rounded"
                style={{
                  backgroundColor: 'var(--bg-tertiary)',
                  color: 'var(--text-secondary)',
                }}
              >
                <span className="text-xs font-semibold">
                  {Math.round(getProgressPercentage())}% просмотрено
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleContinue}
              className="flex items-center gap-2 px-4 md:px-6 py-2 md:py-3 rounded-lg font-semibold text-white transition-all hover:scale-105 active:scale-95 shadow-md"
              style={{
                backgroundColor: 'var(--accent)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--accent-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--accent)';
              }}
            >
              <Play className="w-4 h-4 md:w-5 md:h-5" fill="currentColor" />
              <span className="hidden sm:inline">Продолжить</span>
            </button>

            <button
              onClick={handleDismiss}
              className="p-2 rounded-lg transition-all hover:scale-110 active:scale-95"
              style={{
                backgroundColor: 'var(--bg-tertiary)',
                color: 'var(--text-secondary)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--bg-primary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)';
              }}
              title="Скрыть"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
