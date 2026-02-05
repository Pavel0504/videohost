import { useEffect, useState, useRef } from 'react';
import { X, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

interface ImageViewerProps {
  imageUrl: string;
  imageTitle: string;
  onClose: () => void;
}

export function ImageViewer({
  imageUrl,
  imageTitle,
  onClose,
}: ImageViewerProps) {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartDistance = useRef<number>(0);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  const handleZoomIn = () => {
    setScale((prev) => Math.min(prev + 0.25, 5));
  };

  const handleZoomOut = () => {
    setScale((prev) => Math.max(prev - 0.25, 0.5));
  };

  const handleReset = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    if (e.deltaY < 0) {
      handleZoomIn();
    } else {
      handleZoomOut();
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (scale > 1) {
      setIsDragging(true);
      setDragStart({
        x: e.clientX - position.x,
        y: e.clientY - position.y,
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && scale > 1) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const getTouchDistance = (touches: React.TouchList): number => {
    const touch1 = touches[0];
    const touch2 = touches[1];
    const dx = touch1.clientX - touch2.clientX;
    const dy = touch1.clientY - touch2.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      touchStartDistance.current = getTouchDistance(e.touches);
    } else if (e.touches.length === 1 && scale > 1) {
      setIsDragging(true);
      setDragStart({
        x: e.touches[0].clientX - position.x,
        y: e.touches[0].clientY - position.y,
      });
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const currentDistance = getTouchDistance(e.touches);
      const delta = currentDistance - touchStartDistance.current;

      if (Math.abs(delta) > 10) {
        const scaleChange = delta > 0 ? 0.1 : -0.1;
        setScale((prev) => Math.max(0.5, Math.min(5, prev + scaleChange)));
        touchStartDistance.current = currentDistance;
      }
    } else if (e.touches.length === 1 && isDragging && scale > 1) {
      setPosition({
        x: e.touches[0].clientX - dragStart.x,
        y: e.touches[0].clientY - dragStart.y,
      });
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    touchStartDistance.current = 0;
  };

  const handleImageLoad = () => {
    setIsLoading(false);
  };

  const handleImageError = () => {
    setError('Не удалось загрузить изображение. Попробуйте еще раз.');
    setIsLoading(false);
  };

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
            {imageTitle}
          </h2>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={handleZoomOut}
            disabled={scale <= 0.5}
            className="p-2 rounded-lg transition-all hover:scale-110 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-primary)',
            }}
            title="Уменьшить"
          >
            <ZoomOut className="w-5 h-5" />
          </button>

          <div
            className="px-3 py-2 rounded-lg min-w-[60px] text-center"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-primary)',
            }}
          >
            <span className="text-sm font-semibold">{Math.round(scale * 100)}%</span>
          </div>

          <button
            onClick={handleZoomIn}
            disabled={scale >= 5}
            className="p-2 rounded-lg transition-all hover:scale-110 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-primary)',
            }}
            title="Увеличить"
          >
            <ZoomIn className="w-5 h-5" />
          </button>

          <button
            onClick={handleReset}
            className="p-2 rounded-lg transition-all hover:scale-110 active:scale-95"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-primary)',
            }}
            title="Сбросить масштаб"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <div
            className="w-px h-8 mx-1"
            style={{ backgroundColor: 'var(--border-color)' }}
          />

          <button
            onClick={onClose}
            className="p-2 rounded-lg transition-all hover:scale-110 active:scale-95"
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

      <div
        ref={containerRef}
        className="flex-1 flex items-center justify-center overflow-hidden"
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          cursor: scale > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default',
        }}
      >
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <div className="text-center space-y-4">
              <div
                className="w-12 h-12 border-4 border-t-transparent rounded-full animate-spin mx-auto"
                style={{ borderColor: 'var(--accent)', borderTopColor: 'transparent' }}
              />
              <p className="text-white text-lg">Загрузка изображения...</p>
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
                onClick={onClose}
                className="px-6 py-3 rounded-lg font-medium text-white transition-all hover:scale-105 active:scale-95"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                Закрыть
              </button>
            </div>
          </div>
        )}

        <img
          ref={imageRef}
          src={imageUrl}
          alt={imageTitle}
          className="max-w-none select-none transition-transform duration-200"
          style={{
            transform: `scale(${scale}) translate(${position.x / scale}px, ${position.y / scale}px)`,
            maxHeight: '100%',
            maxWidth: scale === 1 ? '100%' : 'none',
          }}
          onLoad={handleImageLoad}
          onError={handleImageError}
          draggable={false}
        />
      </div>

      <div
        className="px-4 py-3 text-center text-sm"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          borderTop: `1px solid var(--border-color)`,
          color: 'var(--text-secondary)',
        }}
      >
        <p className="hidden sm:block">
          Используйте колесико мыши или жесты для масштабирования. Перетаскивайте для перемещения. Нажмите Esc для закрытия.
        </p>
        <p className="sm:hidden">
          Сведите пальцы для масштабирования. Перетаскивайте для перемещения. Нажмите X для закрытия.
        </p>
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
