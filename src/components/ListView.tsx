import { useRef } from 'react';
import { FileItemIcon, getFileTypeFromExtension } from './icons';
import { Check } from 'lucide-react';
import type { GridItem } from '../types/gridItem';

interface ListViewProps {
  items: GridItem[];
  onItemClick?: (item: GridItem, e?: React.MouseEvent) => void;
  onItemDoubleClick?: (item: GridItem) => void;
  onItemLongPress?: (item: GridItem) => void;
  selectedItems?: Set<string>;
  isSelected?: (itemId: string) => boolean;
}

export function ListView({
  items,
  onItemClick,
  onItemDoubleClick,
  onItemLongPress,
  isSelected,
}: ListViewProps) {
  const clickTimerRef = useRef<NodeJS.Timeout | null>(null);
  const clickCountRef = useRef<number>(0);

  const handleClick = (item: GridItem, e: React.MouseEvent) => {
    clickCountRef.current += 1;

    if (clickTimerRef.current) {
      clearTimeout(clickTimerRef.current);
    }

    clickTimerRef.current = setTimeout(() => {
      if (clickCountRef.current === 1) {
        if (onItemClick) {
          onItemClick(item, e);
        }
      } else if (clickCountRef.current === 2) {
        if (onItemDoubleClick) {
          onItemDoubleClick(item);
        }
      }
      clickCountRef.current = 0;
      clickTimerRef.current = null;
    }, 250);
  };

  const handleTouchStart = (item: GridItem, e: React.TouchEvent) => {
    const timeout = setTimeout(() => {
      if (onItemLongPress) {
        onItemLongPress(item);
      }
    }, 500);

    const cleanup = () => {
      clearTimeout(timeout);
      e.currentTarget.removeEventListener('touchend', cleanup as any);
      e.currentTarget.removeEventListener('touchmove', cleanup as any);
    };

    e.currentTarget.addEventListener('touchend', cleanup as any);
    e.currentTarget.addEventListener('touchmove', cleanup as any);
  };

  const getFileType = (item: GridItem): 'folder' | 'video' | 'image' | 'document' | 'file' => {
    if (item.type === 'folder') {
      return 'folder';
    }

    if (item.file) {
      if (item.file.type === 'video') return 'video';
      if (item.file.type === 'image') return 'image';
      if (item.file.type === 'document') return 'document';
    }

    return getFileTypeFromExtension(item.name);
  };

  const formatProgress = (progressSeconds: number, durationSeconds: number): string => {
    const progress = (progressSeconds / durationSeconds) * 100;
    return `${Math.round(progress)}%`;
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

  const hasWatchProgress = (item: GridItem): boolean => {
    return !!(item.watchProgress && item.watchProgress.progress_seconds > 0 && !item.watchProgress.is_completed);
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 animate-fadeIn">
        <div
          className="w-24 h-24 rounded-full flex items-center justify-center mb-4 animate-bounce"
          style={{ backgroundColor: 'var(--bg-tertiary)' }}
        >
          <FileItemIcon type="folder" size={48} />
        </div>
        <p className="text-lg font-medium animate-fadeInUp" style={{ color: 'var(--text-secondary)', animationDelay: '0.2s' }}>
          No files or folders
        </p>
        <p className="text-sm mt-2 animate-fadeInUp" style={{ color: 'var(--text-tertiary)', animationDelay: '0.3s' }}>
          Create a folder or upload files to get started
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {items.map((item, index) => {
        const selected = isSelected ? isSelected(item.id) : false;
        return (
          <div
            key={item.id}
            onClick={(e) => handleClick(item, e)}
            onTouchStart={(e) => handleTouchStart(item, e)}
            className="flex items-center gap-3 md:gap-4 p-3 md:p-4 rounded-lg transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer group relative animate-fadeInUp hover-lift button-press"
            style={{
              backgroundColor: selected ? 'var(--accent)' : 'var(--bg-secondary)',
              boxShadow: selected
                ? `0 2px 6px var(--accent)`
                : `0 1px 3px var(--shadow)`,
              animationDelay: `${Math.min(index * 0.03, 0.5)}s`,
            }}
            title={`${item.type === 'folder' ? 'Folder' : 'File'}: ${item.name}`}
          >
            <div
              className="flex-shrink-0 w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-lg transition-colors group-hover:opacity-90 relative"
              style={{ backgroundColor: selected ? 'rgba(255, 255, 255, 0.2)' : 'var(--bg-tertiary)' }}
            >
              {selected && (
                <div
                  className="absolute inset-0 flex items-center justify-center animate-scaleIn"
                  style={{ backgroundColor: '#FFFFFF', borderRadius: '0.5rem' }}
                >
                  <Check className="w-5 h-5" style={{ color: 'var(--accent)' }} />
                </div>
              )}
              <FileItemIcon
                type={getFileType(item)}
                size={24}
                className="md:w-7 md:h-7"
              />
            </div>

          <div className="flex-1 min-w-0">
            <p
              className="font-medium truncate"
              style={{ color: selected ? '#FFFFFF' : 'var(--text-primary)' }}
              title={item.name}
            >
              {item.name}
            </p>

            <div className="flex items-center gap-2 mt-1">
              <span
                className="text-xs"
                style={{ color: selected ? 'rgba(255, 255, 255, 0.8)' : 'var(--text-tertiary)' }}
              >
                {item.type === 'folder' ? 'Folder' : item.file?.type || 'File'}
              </span>

              {item.file && (
                <>
                  <span
                    className="w-1 h-1 rounded-full"
                    style={{ backgroundColor: selected ? 'rgba(255, 255, 255, 0.8)' : 'var(--text-tertiary)' }}
                  />
                  <span
                    className="text-xs"
                    style={{ color: selected ? 'rgba(255, 255, 255, 0.8)' : 'var(--text-tertiary)' }}
                  >
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>
                </>
              )}
            </div>
          </div>

          {hasWatchProgress(item) && item.watchProgress && !selected && (
            <div className="flex-shrink-0 flex flex-col items-end gap-1">
              <div className="flex items-center gap-1.5">
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: 'var(--accent)' }}
                />
                <span
                  className="text-xs font-semibold"
                  style={{ color: 'var(--accent)' }}
                >
                  {formatProgress(
                    item.watchProgress.progress_seconds,
                    item.watchProgress.duration_seconds
                  )}
                </span>
              </div>
              <div
                className="w-20 h-1 rounded-full overflow-hidden"
                style={{ backgroundColor: 'var(--bg-tertiary)' }}
              >
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    backgroundColor: 'var(--accent)',
                    width: `${(item.watchProgress.progress_seconds / item.watchProgress.duration_seconds) * 100}%`,
                  }}
                />
              </div>
              <span
                className="text-xs"
                style={{ color: 'var(--text-tertiary)' }}
              >
                {formatTime(item.watchProgress.progress_seconds)} / {formatTime(item.watchProgress.duration_seconds)}
              </span>
            </div>
          )}

          {item.watchProgress?.is_completed && !selected && (
            <div className="flex-shrink-0 flex items-center gap-1.5 px-2 py-1 rounded" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)' }}>
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: '#10B981' }}
              />
              <span className="text-xs font-medium text-green-600">
                Completed
              </span>
            </div>
          )}
          </div>
        );
      })}
    </div>
  );
}
