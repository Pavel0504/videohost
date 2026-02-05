import { useState, FormEvent, useEffect } from 'react';
import { Edit2, X, AlertCircle, Tag } from 'lucide-react';
import type { GridItem } from '../types/gridItem';

interface RenameItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (newName: string, label?: string | null, labelColor?: string | null) => Promise<void>;
  item: GridItem | null;
}

const PRESET_COLORS = [
  { name: 'Blue', value: '#3B82F6' },
  { name: 'Green', value: '#10B981' },
  { name: 'Red', value: '#EF4444' },
  { name: 'Yellow', value: '#F59E0B' },
  { name: 'Purple', value: '#8B5CF6' },
  { name: 'Pink', value: '#EC4899' },
  { name: 'Orange', value: '#F97316' },
  { name: 'Teal', value: '#14B8A6' },
];

export function RenameItemModal({
  isOpen,
  onClose,
  onConfirm,
  item,
}: RenameItemModalProps) {
  const [newName, setNewName] = useState('');
  const [label, setLabel] = useState('');
  const [labelColor, setLabelColor] = useState('#3B82F6');
  const [error, setError] = useState<string | null>(null);
  const [isRenaming, setIsRenaming] = useState(false);
  const [progress, setProgress] = useState(0);
  const [fieldError, setFieldError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && item) {
      setNewName(item.name);

      const currentLabel = item.type === 'folder' ? item.folder?.label : item.file?.label;
      const currentLabelColor = item.type === 'folder' ? item.folder?.label_color : item.file?.label_color;

      setLabel(currentLabel || '');
      setLabelColor(currentLabelColor || '#3B82F6');
      setError(null);
      setFieldError(null);
      setProgress(0);
    }
  }, [isOpen, item]);

  const validateForm = (): boolean => {
    const trimmedName = newName.trim();

    if (!trimmedName) {
      setFieldError('Название не может быть пустым');
      return false;
    }

    if (trimmedName.length > 255) {
      setFieldError('Название слишком длинное (максимум 255 символов)');
      return false;
    }

    setFieldError(null);
    return true;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateForm()) {
      return;
    }

    setIsRenaming(true);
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
      const trimmedLabel = label.trim();
      await onConfirm(
        newName.trim(),
        trimmedLabel || null,
        trimmedLabel ? labelColor : null
      );
      clearInterval(progressInterval);
      setProgress(100);

      setTimeout(() => {
        setIsRenaming(false);
        setProgress(0);
        onClose();
      }, 300);
    } catch (err) {
      clearInterval(progressInterval);
      setError(err instanceof Error ? err.message : 'Failed to update');
      setIsRenaming(false);
      setProgress(0);
    }
  };

  const handleClose = () => {
    if (!isRenaming) {
      onClose();
    }
  };

  if (!isOpen || !item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn">
      <div
        className="absolute inset-0 bg-black transition-opacity"
        style={{ opacity: 0.5 }}
        onClick={handleClose}
      />

      <div
        className="relative w-full max-w-md rounded-2xl p-6 shadow-2xl animate-scaleIn max-h-[90vh] overflow-y-auto"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          boxShadow: `0 20px 60px var(--shadow)`,
        }}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--bg-tertiary)' }}
            >
              <Edit2 className="w-6 h-6" style={{ color: 'var(--accent)' }} />
            </div>
            <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Редактировать {item.type === 'folder' ? 'папку' : 'файл'}
            </h2>
          </div>

          <button
            onClick={handleClose}
            disabled={isRenaming}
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

        {error && (
          <div
            className="mb-4 rounded-lg p-4 flex items-start space-x-3 animate-slideDown"
            style={{
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
            }}
          >
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="itemName"
              className="block text-sm font-medium mb-2"
              style={{ color: 'var(--text-secondary)' }}
            >
              Название {item.type === 'folder' ? 'папки' : 'файла'}
            </label>
            <input
              id="itemName"
              type="text"
              value={newName}
              onChange={(e) => {
                setNewName(e.target.value);
                setFieldError(null);
              }}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 outline-none transition-all ${
                fieldError ? 'border-red-300 bg-red-50' : ''
              }`}
              style={
                fieldError
                  ? {}
                  : {
                      borderColor: 'var(--border-color)',
                      backgroundColor: 'var(--bg-tertiary)',
                      color: 'var(--text-primary)',
                    }
              }
              placeholder="Введите новое название"
              disabled={isRenaming}
              autoFocus
            />
            {fieldError && (
              <p className="mt-2 text-sm text-red-600 animate-slideDown">
                {fieldError}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="itemLabel"
              className="block text-sm font-medium mb-2 flex items-center gap-2"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Tag className="w-4 h-4" />
              Метка (необязательно)
            </label>
            <input
              id="itemLabel"
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="w-full px-4 py-3 border rounded-lg focus:ring-2 outline-none transition-all"
              style={{
                borderColor: 'var(--border-color)',
                backgroundColor: 'var(--bg-tertiary)',
                color: 'var(--text-primary)',
              }}
              placeholder="Добавить метку"
              disabled={isRenaming}
              maxLength={50}
            />
            {label && (
              <p className="mt-1 text-xs" style={{ color: 'var(--text-tertiary)' }}>
                {label.length}/50 characters
              </p>
            )}
          </div>

          {label && (
            <div>
              <label
                className="block text-sm font-medium mb-3"
                style={{ color: 'var(--text-secondary)' }}
              >
                Цвет метки
              </label>
              <div className="grid grid-cols-4 gap-2">
                {PRESET_COLORS.map((color) => (
                  <button
                    key={color.value}
                    type="button"
                    onClick={() => setLabelColor(color.value)}
                    disabled={isRenaming}
                    className={`relative p-3 rounded-lg transition-all hover:scale-105 active:scale-95 ${
                      labelColor === color.value ? 'ring-2 ring-offset-2' : ''
                    }`}
                    style={{
                      backgroundColor: color.value,
                      ringColor: 'var(--accent)',
                    }}
                    title={color.name}
                  >
                    {labelColor === color.value && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-2 h-2 bg-white rounded-full" />
                      </div>
                    )}
                  </button>
                ))}
              </div>

              <div className="mt-3">
                <div
                  className="px-3 py-2 rounded-lg inline-flex items-center gap-2 text-sm font-medium"
                  style={{
                    backgroundColor: labelColor,
                    color: '#FFFFFF',
                  }}
                >
                  <Tag className="w-3.5 h-3.5" />
                  {label}
                </div>
              </div>
            </div>
          )}

          {isRenaming && (
            <div className="space-y-2 animate-slideDown">
              <div className="flex items-center justify-between text-sm">
                <span style={{ color: 'var(--text-secondary)' }}>Обновление...</span>
                <span
                  className="font-semibold"
                  style={{ color: 'var(--accent)' }}
                >
                  {progress}%
                </span>
              </div>
              <div
                className="w-full h-2 rounded-full overflow-hidden"
                style={{ backgroundColor: 'var(--bg-tertiary)' }}
              >
                <div
                  className="h-full rounded-full transition-all duration-300 ease-out"
                  style={{
                    backgroundColor: 'var(--accent)',
                    width: `${progress}%`,
                  }}
                />
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              disabled={isRenaming}
              className="flex-1 px-4 py-3 rounded-lg font-medium transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                backgroundColor: 'var(--bg-tertiary)',
                color: 'var(--text-primary)',
              }}
              onMouseEnter={(e) => {
                if (!isRenaming) {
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
              type="submit"
              disabled={isRenaming || !newName.trim()}
              className="flex-1 px-4 py-3 rounded-lg font-medium text-white transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                backgroundColor: 'var(--accent)',
              }}
              onMouseEnter={(e) => {
                if (!isRenaming && newName.trim()) {
                  e.currentTarget.style.backgroundColor = 'var(--accent-hover)';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--accent)';
              }}
            >
              {isRenaming ? 'Обновление...' : 'Сохранить изменения'}
            </button>
          </div>
        </form>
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
