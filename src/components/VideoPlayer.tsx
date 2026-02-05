import { useEffect, useRef, useState } from 'react';
import videojs from 'video.js';
import 'video.js/dist/video-js.css';
import { X, Loader2, Minimize2, Maximize2 } from 'lucide-react';
import { updateWatchProgress } from '../lib/watchProgress';
import { useTheme } from '../contexts/ThemeContext';
import type Player from 'video.js/dist/types/player';

interface VideoPlayerProps {
  videoId: string;
  videoUrl: string;
  videoTitle: string;
  initialProgress?: number;
  onClose: () => void;
}

export function VideoPlayer({
  videoId,
  videoUrl,
  videoTitle,
  initialProgress = 0,
  onClose,
}: VideoPlayerProps) {
  const { theme } = useTheme();
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerRef = useRef<Player | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isMinimized, setIsMinimized] = useState(false);
  const saveIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!videoRef.current) return;

    const player = videojs(videoRef.current, {
      controls: true,
      responsive: true,
      fluid: true,
      preload: 'auto',
      playbackRates: [0.5, 0.75, 1, 1.25, 1.5, 2],
      controlBar: {
        volumePanel: {
          inline: false,
        },
        pictureInPictureToggle: true,
      },
    });

    playerRef.current = player;

    player.src({
      src: videoUrl,
      type: 'video/mp4',
    });

    player.on('loadedmetadata', () => {
      const duration = player.duration();
      if (duration && !isNaN(duration) && initialProgress > 0 && initialProgress < duration - 5) {
        player.currentTime(initialProgress);
      }
      setIsLoading(false);
    });

    player.on('error', () => {
      setError('Не удалось загрузить видео. Попробуйте еще раз.');
      setIsLoading(false);
    });

    player.on('ended', () => {
      const duration = player.duration();
      if (duration && !isNaN(duration)) {
        updateWatchProgress(videoId, duration, duration, true);
      }
    });

    saveIntervalRef.current = setInterval(() => {
      if (!player.paused()) {
        const currentTime = player.currentTime();
        const duration = player.duration();
        if (currentTime && duration && !isNaN(currentTime) && !isNaN(duration)) {
          const isCompleted = duration - currentTime < 30;
          updateWatchProgress(videoId, currentTime, duration, isCompleted);
        }
      }
    }, 5000);

    return () => {
      if (saveIntervalRef.current) {
        clearInterval(saveIntervalRef.current);
      }

      if (playerRef.current) {
        const currentTime = playerRef.current.currentTime();
        const duration = playerRef.current.duration();
        if (currentTime && duration && !isNaN(currentTime) && !isNaN(duration)) {
          const isCompleted = duration - currentTime < 30;
          updateWatchProgress(videoId, currentTime, duration, isCompleted);
        }
        playerRef.current.dispose();
        playerRef.current = null;
      }
    };
  }, [videoId, videoUrl, initialProgress]);

  const handleClose = () => {
    if (playerRef.current) {
      const currentTime = playerRef.current.currentTime();
      const duration = playerRef.current.duration();
      if (currentTime && duration && !isNaN(currentTime) && !isNaN(duration)) {
        const isCompleted = duration - currentTime < 30;
        updateWatchProgress(videoId, currentTime, duration, isCompleted);
      }
    }
    onClose();
  };

  const toggleMinimize = () => {
    setIsMinimized(!isMinimized);
  };

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isMinimized) {
        handleClose();
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isMinimized]);

  if (isMinimized) {
    return (
      <div
        className="fixed bottom-6 right-6 z-50 w-80 md:w-96 animate-slideUp shadow-2xl rounded-xl overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          border: `2px solid var(--accent)`,
        }}
      >
        <div
          className="flex items-center justify-between px-3 py-2 cursor-move"
          style={{
            backgroundColor: 'var(--bg-tertiary)',
            borderBottom: `1px solid var(--border-color)`,
          }}
        >
          <div className="flex-1 min-w-0 mr-2">
            <h3
              className="text-sm font-semibold truncate"
              style={{ color: 'var(--text-primary)' }}
              title={videoTitle}
            >
              {videoTitle}
            </h3>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={toggleMinimize}
              className="p-1.5 rounded-lg transition-all hover:scale-110 active:scale-95"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
              }}
              title="Развернуть"
            >
              <Maximize2 className="w-4 h-4" />
            </button>

            <button
              onClick={handleClose}
              className="p-1.5 rounded-lg transition-all hover:scale-110 active:scale-95"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
              }}
              title="Закрыть"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="relative aspect-video">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center z-10">
              <Loader2
                className="w-8 h-8 animate-spin"
                style={{ color: 'var(--accent)' }}
              />
            </div>
          )}

          <div
            data-vjs-player
            className={`${theme === 'dark' ? 'vjs-theme-dark' : 'vjs-theme-light'}`}
          >
            <video
              ref={videoRef}
              className="video-js vjs-big-play-centered"
              playsInline
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col animate-fadeIn"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.95)' }}
    >
      <div
        className="flex items-center justify-between px-4 py-3 md:px-6 md:py-4"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          borderBottom: `1px solid var(--border-color)`,
        }}
      >
        <div className="flex-1 min-w-0 mr-4">
          <h2
            className="text-lg md:text-xl font-bold truncate"
            style={{ color: 'var(--text-primary)' }}
          >
            {videoTitle}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleMinimize}
            className="p-2 rounded-lg transition-all hover:scale-110 active:scale-95 flex-shrink-0"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-primary)',
            }}
            title="Свернуть"
          >
            <Minimize2 className="w-5 h-5" />
          </button>

          <button
            onClick={handleClose}
            className="p-2 rounded-lg transition-all hover:scale-110 active:scale-95 flex-shrink-0"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-primary)',
            }}
            title="Закрыть (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-6xl relative">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center z-10">
              <div className="text-center space-y-4">
                <Loader2
                  className="w-12 h-12 animate-spin mx-auto"
                  style={{ color: 'var(--accent)' }}
                />
                <p className="text-white text-lg">Загрузка видео...</p>
              </div>
            </div>
          )}

          {error && (
            <div className="absolute inset-0 flex items-center justify-center z-10">
              <div
                className="text-center space-y-4 p-6 rounded-xl max-w-md"
                style={{ backgroundColor: 'var(--bg-secondary)' }}
              >
                <div
                  className="w-16 h-16 rounded-full mx-auto flex items-center justify-center"
                  style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)' }}
                >
                  <X className="w-8 h-8 text-red-600" />
                </div>
                <p className="text-red-600 text-lg font-semibold">{error}</p>
                <button
                  onClick={handleClose}
                  className="px-6 py-3 rounded-lg font-medium text-white transition-all hover:scale-105 active:scale-95"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  Закрыть
                </button>
              </div>
            </div>
          )}

          <div
            data-vjs-player
            className={`${theme === 'dark' ? 'vjs-theme-dark' : 'vjs-theme-light'}`}
          >
            <video
              ref={videoRef}
              className="video-js vjs-big-play-centered"
              playsInline
            />
          </div>
        </div>
      </div>

      <style>{`
        .video-js {
          width: 100%;
          height: 100%;
        }

        .vjs-theme-dark .video-js {
          background-color: #000000;
        }

        .vjs-theme-dark .vjs-control-bar {
          background-color: rgba(13, 25, 41, 0.9);
        }

        .vjs-theme-dark .vjs-big-play-button {
          background-color: var(--accent);
          border: none;
          border-radius: 50%;
          width: 80px;
          height: 80px;
          font-size: 3.5rem;
          line-height: 80px;
        }

        .vjs-theme-dark .vjs-big-play-button:hover {
          background-color: var(--accent-hover);
        }

        .vjs-theme-dark .vjs-play-progress {
          background-color: var(--accent);
        }

        .vjs-theme-dark .vjs-volume-level {
          background-color: var(--accent);
        }

        .vjs-theme-light .video-js {
          background-color: #f5f5f5;
        }

        .vjs-theme-light .vjs-control-bar {
          background-color: rgba(255, 245, 240, 0.95);
        }

        .vjs-theme-light .vjs-control-bar .vjs-icon-placeholder::before {
          color: #2D2D2D;
        }

        .vjs-theme-light .vjs-big-play-button {
          background-color: var(--accent);
          border: none;
          border-radius: 50%;
          width: 80px;
          height: 80px;
          font-size: 3.5rem;
          line-height: 80px;
        }

        .vjs-theme-light .vjs-big-play-button .vjs-icon-placeholder::before {
          color: #ffffff;
        }

        .vjs-theme-light .vjs-big-play-button:hover {
          background-color: var(--accent-hover);
        }

        .vjs-theme-light .vjs-play-progress {
          background-color: var(--accent);
        }

        .vjs-theme-light .vjs-volume-level {
          background-color: var(--accent);
        }

        .vjs-theme-light .vjs-slider {
          background-color: rgba(0, 0, 0, 0.2);
        }

        .video-js .vjs-time-control {
          display: block;
        }

        .video-js .vjs-remaining-time {
          display: none;
        }

        @media (max-width: 768px) {
          .vjs-theme-dark .vjs-big-play-button,
          .vjs-theme-light .vjs-big-play-button {
            width: 60px;
            height: 60px;
            font-size: 2.5rem;
            line-height: 60px;
          }
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(100%);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }

        .animate-slideUp {
          animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .vjs-picture-in-picture-control {
          display: block !important;
        }
      `}</style>
    </div>
  );
}
