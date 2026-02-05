import { useRef } from 'react';
import { FileItemIcon, getFileTypeFromExtension } from './icons';
import { Check, Tag } from 'lucide-react';
import type { GridItem } from '../types/gridItem';

interface GridViewProps {
  items: GridItem[];
  onItemClick?: (item: GridItem, e?: React.MouseEvent) => void;
  onItemDoubleClick?: (item: GridItem) => void;
  onItemLongPress?: (item: GridItem) => void;
  selectedItems?: Set<string>;
  isSelected?: (itemId: string) => boolean;
}

export function GridView({
  items,
  onItemClick,
  onItemDoubleClick,
  onItemLongPress,
  isSelected,
}: GridViewProps) {
  const clickTimerRef = useRef<NodeJS.Timeout | null>(null);
  const clickCountRef = useRef<number>(0);
  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isTouchDevice = useRef(false);

  const handleClick = (item: GridItem, e: React.MouseEvent) => {
    // Игнорируем клики мыши на touch-устройствах
    if (isTouchDevice.current) {
      return;
    }

    clickCountRef.current += 1;

    if (clickTimerRef.current) {
      clearTimeout(clickTimerRef.current);
    }

    clickTimerRef.current = setTimeout(() => {
      if (clickCountRef.current === 1) {
        // Один клик - выделение (ПК)
        if (onItemClick) {
          onItemClick(item, e);
        }
      } else if (clickCountRef.current === 2) {
        // Двойной клик - открытие (ПК)
        if (onItemDoubleClick) {
          onItemDoubleClick(item);
        }
      }
      clickCountRef.current = 0;
      clickTimerRef.current = null;
    }, 250);
  };

  const handleTouchStart = (item: GridItem, e: React.TouchEvent) => {
    isTouchDevice.current = true;
    let isLongPress = false;

    // Долгое нажатие для выделения (мобильные)
    longPressTimerRef.current = setTimeout(() => {
      isLongPress = true;
      if (onItemLongPress) {
        onItemLongPress(item);
      }
    }, 500);

    const handleTouchEnd = () => {
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
      }

      // Если не было долгого нажатия, открываем элемент (мобильные)
      if (!isLongPress && onItemDoubleClick) {
        onItemDoubleClick(item);
      }

      cleanup();
    };

    const handleTouchMove = () => {
      // Отменяем долгое нажатие при движении
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
      }
      cleanup();
    };

    const cleanup = () => {
      e.currentTarget.removeEventListener('touchend', handleTouchEnd as any);
      e.currentTarget.removeEventListener('touchmove', handleTouchMove as any);
    };

    e.currentTarget.addEventListener('touchend', handleTouchEnd as any, { once: true });
    e.currentTarget.addEventListener('touchmove', handleTouchMove as any, { once: true });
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

  const hasWatchProgress = (item: GridItem): boolean => {
    return !!(item.watchProgress && item.watchProgress.progress_seconds > 0 && !item.watchProgress.is_completed);
  };

  const getLabel = (item: GridItem): { label: string; color: string } | null => {
    const label = item.type === 'folder' ? item.folder?.label : item.file?.label;
    const color = item.type === 'folder' ? item.folder?.label_color : item.file?.label_color;

    if (label && color) {
      return { label, color };
    }
    return null;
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
          Нет файлов или папок
        </p>
        <p className="text-sm mt-2 animate-fadeInUp" style={{ color: 'var(--text-tertiary)', animationDelay: '0.3s' }}>
          Создайте папку или загрузите файлы для начала работы
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
      {items.map((item, index) => {
        const selected = isSelected ? isSelected(item.id) : false;
        return (
          <div
            key={item.id}
            onClick={(e) => handleClick(item, e)}
            onTouchStart={(e) => handleTouchStart(item, e)}
            className="flex flex-col items-center gap-3 p-3 md:p-4 rounded-xl transition-all hover:scale-105 active:scale-95 cursor-pointer group relative animate-fadeInUp hover-lift button-press"
            style={{
              backgroundColor: selected ? 'var(--accent)' : 'var(--bg-secondary)',
              boxShadow: selected
                ? `0 4px 12px var(--accent)`
                : `0 2px 8px var(--shadow)`,
              animationDelay: `${Math.min(index * 0.03, 0.5)}s`,
            }}
            title={`${item.type === 'folder' ? 'Папка' : 'Файл'}: ${item.name}`}
          >
            {selected && (
              <div
                className="absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center z-10 animate-scaleIn"
                style={{ backgroundColor: '#FFFFFF' }}
              >
                <Check className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              </div>
            )}

            {!selected && getLabel(item) && (
              <div
                className="absolute top-2 left-2 z-10 px-2 py-1 rounded-md flex items-center gap-1 text-xs font-medium animate-scaleIn shadow-md"
                style={{
                  backgroundColor: getLabel(item)!.color,
                  color: '#FFFFFF',
                }}
                title={getLabel(item)!.label}
              >
                <Tag className="w-3 h-3" />
                <span className="truncate max-w-[80px]">{getLabel(item)!.label}</span>
              </div>
            )}

            <div className="relative w-full aspect-square flex items-center justify-center">
              {item.file?.preview_path ? (
                <img
                  src={item.file.preview_path}
                  alt={item.name}
                  className="w-full h-full object-cover rounded-lg transition-opacity group-hover:opacity-75"
                  loading="lazy"
                />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center rounded-lg transition-colors group-hover:opacity-90"
                  style={{ backgroundColor: selected ? 'rgba(255, 255, 255, 0.2)' : 'var(--bg-tertiary)' }}
                >
                  <FileItemIcon
                    type={getFileType(item)}
                    size={48}
                    className="md:w-16 md:h-16"
                  />
                </div>
              )}

            {hasWatchProgress(item) && item.watchProgress && (
              <div
                className="absolute bottom-0 left-0 right-0 h-1 rounded-full overflow-hidden"
                style={{ backgroundColor: 'rgba(0, 0, 0, 0.2)' }}
              >
                <div
                  className="h-full transition-all"
                  style={{
                    backgroundColor: 'var(--accent)',
                    width: `${(item.watchProgress.progress_seconds / item.watchProgress.duration_seconds) * 100}%`,
                  }}
                />
              </div>
            )}
          </div>

          <div className="w-full space-y-1">
            <p
              className="text-sm font-medium text-center truncate w-full px-1"
              style={{ color: selected ? '#FFFFFF' : 'var(--text-primary)' }}
              title={item.name}
            >
              {item.name}
            </p>

            {hasWatchProgress(item) && item.watchProgress && !selected && (
              <div className="flex items-center justify-center gap-1">
                <div
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: 'var(--accent)' }}
                />
                <span
                  className="text-xs font-medium"
                  style={{ color: 'var(--accent)' }}
                >
                  {formatProgress(
                    item.watchProgress.progress_seconds,
                    item.watchProgress.duration_seconds
                  )}{' '}
                  просмотрено
                </span>
              </div>
            )}

            {item.watchProgress?.is_completed && !selected && (
              <div className="flex items-center justify-center gap-1">
                <div
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: '#10B981' }}
                />
                <span className="text-xs font-medium text-green-600">
                  Завершено
                </span>
              </div>
            )}
          </div>
          </div>
        );
      })}
    </div>
  );
}
