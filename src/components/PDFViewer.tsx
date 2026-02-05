import { useEffect, useState } from 'react';
import { X, Download, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

interface PDFViewerProps {
  pdfUrl: string;
  pdfTitle: string;
  onClose: () => void;
}

export function PDFViewer({ pdfUrl, pdfTitle, onClose }: PDFViewerProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [scale, setScale] = useState(100);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  const handleLoad = () => {
    setIsLoading(false);
    setError(null);
  };

  const handleError = () => {
    setError('Не удалось загрузить PDF. Попробуйте еще раз.');
    setIsLoading(false);
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = pdfUrl;
    link.download = pdfTitle;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleZoomIn = () => {
    setScale((prev) => Math.min(prev + 25, 200));
  };

  const handleZoomOut = () => {
    setScale((prev) => Math.max(prev - 25, 50));
  };

  const handleResetZoom = () => {
    setScale(100);
  };

  const pdfUrlWithScale = `${pdfUrl}#zoom=${scale}`;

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
            {pdfTitle}
          </h2>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={handleZoomOut}
            disabled={scale <= 50}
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
            className="px-3 py-2 rounded-lg min-w-[70px] text-center"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-primary)',
            }}
          >
            <span className="text-sm font-semibold">{scale}%</span>
          </div>

          <button
            onClick={handleZoomIn}
            disabled={scale >= 200}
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
            onClick={handleResetZoom}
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
            onClick={handleDownload}
            className="p-2 rounded-lg transition-all hover:scale-110 active:scale-95"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-primary)',
            }}
            title="Скачать PDF"
          >
            <Download className="w-5 h-5" />
          </button>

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

      <div className="flex-1 flex items-center justify-center overflow-hidden p-4">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <div className="text-center space-y-4">
              <div
                className="w-12 h-12 border-4 border-t-transparent rounded-full animate-spin mx-auto"
                style={{ borderColor: 'var(--accent)', borderTopColor: 'transparent' }}
              />
              <p className="text-white text-lg">Загрузка PDF...</p>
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

        <div className="w-full h-full max-w-7xl">
          <iframe
            src={pdfUrlWithScale}
            className="w-full h-full rounded-lg"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              border: `1px solid var(--border-color)`,
            }}
            onLoad={handleLoad}
            onError={handleError}
            title={pdfTitle}
          />
        </div>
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
          Используйте встроенные элементы управления браузера для навигации по страницам. Нажмите Esc для закрытия.
        </p>
        <p className="sm:hidden">
          Используйте встроенные элементы управления для навигации. Нажмите X для закрытия.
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
