import { useState } from 'react';
import { Trash2, X, AlertCircle } from 'lucide-react';
import type { GridItem } from '../types/gridItem';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  items: GridItem[];
}

export function DeleteConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  items,
}: DeleteConfirmModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleConfirm = async () => {
    setIsDeleting(true);
    setProgress(0);

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 10;
      });
    }, 100);

    try {
      await onConfirm();
      clearInterval(progressInterval);
      setProgress(100);

      setTimeout(() => {
        setIsDeleting(false);
        setProgress(0);
        onClose();
      }, 300);
    } catch (err) {
      clearInterval(progressInterval);
      setIsDeleting(false);
      setProgress(0);
    }
  };

  const handleClose = () => {
    if (!isDeleting) {
      onClose();
    }
  };

  if (!isOpen) return null;

  const folderCount = items.filter((item) => item.type === 'folder').length;
  const fileCount = items.filter((item) => item.type === 'file').length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn">
      <div
        className="absolute inset-0 bg-black transition-opacity"
        style={{ opacity: 0.5 }}
        onClick={handleClose}
      />

      <div
        className="relative w-full max-w-md rounded-2xl p-6 shadow-2xl animate-scaleIn"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          boxShadow: `0 20px 60px var(--shadow)`,
        }}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)' }}
            >
              <Trash2 className="w-6 h-6 text-red-600" />
            </div>
            <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Удалить элементы
            </h2>
          </div>

          <button
            onClick={handleClose}
            disabled={isDeleting}
            className="p-2 rounded-lg transition-all hover:scale-110 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-secondary)',
            }}
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div
          className="mb-6 rounded-lg p-4 flex items-start space-x-3"
          style={{
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
          }}
        >
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-red-600 mb-1">
              Это действие нельзя отменить
            </p>
            <p className="text-sm text-red-600">
              Вы собираетесь удалить{' '}
              {folderCount > 0 && `${folderCount} ${folderCount === 1 ? 'папку' : folderCount < 5 ? 'папки' : 'папок'}`}
              {folderCount > 0 && fileCount > 0 && ' и '}
              {fileCount > 0 && `${fileCount} ${fileCount === 1 ? 'файл' : fileCount < 5 ? 'файла' : 'файлов'}`}.
            </p>
          </div>
        </div>

        <div className="mb-6">
          <p className="text-sm font-medium mb-3" style={{ color: 'var(--text-secondary)' }}>
            Элементы для удаления:
          </p>
          <div
            className="max-h-48 overflow-y-auto rounded-lg p-3 space-y-2"
            style={{ backgroundColor: 'var(--bg-tertiary)' }}
          >
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-2 text-sm"
                style={{ color: 'var(--text-primary)' }}
              >
                <div
                  className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: 'var(--accent)' }}
                />
                <span className="truncate">{item.name}</span>
                <span
                  className="text-xs px-1.5 py-0.5 rounded flex-shrink-0"
                  style={{
                    backgroundColor: 'var(--bg-secondary)',
                    color: 'var(--text-tertiary)',
                  }}
                >
                  {item.type}
                </span>
              </div>
            ))}
          </div>
        </div>

        {isDeleting && (
          <div className="mb-6 space-y-2 animate-slideDown">
            <div className="flex items-center justify-between text-sm">
              <span style={{ color: 'var(--text-secondary)' }}>Удаление...</span>
              <span className="font-semibold text-red-600">{progress}%</span>
            </div>
            <div
              className="w-full h-2 rounded-full overflow-hidden"
              style={{ backgroundColor: 'var(--bg-tertiary)' }}
            >
              <div
                className="h-full rounded-full transition-all duration-300 ease-out bg-red-600"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleClose}
            disabled={isDeleting}
            className="flex-1 px-4 py-3 rounded-lg font-medium transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-primary)',
            }}
            onMouseEnter={(e) => {
              if (!isDeleting) {
                e.currentTarget.style.backgroundColor = 'var(--bg-primary)';
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)';
            }}
          >
            Отмена
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            disabled={isDeleting}
            className="flex-1 px-4 py-3 rounded-lg font-medium text-white transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed bg-red-600 hover:bg-red-700"
          >
            {isDeleting ? 'Удаление...' : 'Удалить'}
          </button>
        </div>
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

        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }

        .animate-scaleIn {
          animation: scaleIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .animate-slideDown {
          animation: slideDown 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
