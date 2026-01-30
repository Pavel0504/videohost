import { useState, FormEvent, useEffect } from 'react';
import { Edit2, X, AlertCircle } from 'lucide-react';
import type { GridItem } from '../types/gridItem';

interface RenameItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (newName: string) => Promise<void>;
  item: GridItem | null;
}

export function RenameItemModal({
  isOpen,
  onClose,
  onConfirm,
  item,
}: RenameItemModalProps) {
  const [newName, setNewName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isRenaming, setIsRenaming] = useState(false);
  const [progress, setProgress] = useState(0);
  const [fieldError, setFieldError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && item) {
      setNewName(item.name);
      setError(null);
      setFieldError(null);
      setProgress(0);
    }
  }, [isOpen, item]);

  const validateForm = (): boolean => {
    const trimmedName = newName.trim();

    if (!trimmedName) {
      setFieldError('Name cannot be empty');
      return false;
    }

    if (trimmedName.length > 255) {
      setFieldError('Name is too long (max 255 characters)');
      return false;
    }

    if (trimmedName === item?.name) {
      setFieldError('Please enter a different name');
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
      await onConfirm(newName.trim());
      clearInterval(progressInterval);
      setProgress(100);

      setTimeout(() => {
        setIsRenaming(false);
        setProgress(0);
        onClose();
      }, 300);
    } catch (err) {
      clearInterval(progressInterval);
      setError(err instanceof Error ? err.message : 'Failed to rename');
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
              style={{ backgroundColor: 'var(--bg-tertiary)' }}
            >
              <Edit2 className="w-6 h-6" style={{ color: 'var(--accent)' }} />
            </div>
            <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Rename {item.type === 'folder' ? 'Folder' : 'File'}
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
              {item.type === 'folder' ? 'Folder' : 'File'} Name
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
              placeholder="Enter new name"
              disabled={isRenaming}
              autoFocus
            />
            {fieldError && (
              <p className="mt-2 text-sm text-red-600 animate-slideDown">
                {fieldError}
              </p>
            )}
          </div>

          <div
            className="rounded-lg p-3 flex items-center gap-2 text-sm"
            style={{ backgroundColor: 'var(--bg-tertiary)' }}
          >
            <span style={{ color: 'var(--text-tertiary)' }}>Current name:</span>
            <span
              className="font-medium truncate"
              style={{ color: 'var(--text-primary)' }}
            >
              {item.name}
            </span>
          </div>

          {isRenaming && (
            <div className="space-y-2 animate-slideDown">
              <div className="flex items-center justify-between text-sm">
                <span style={{ color: 'var(--text-secondary)' }}>Renaming...</span>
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
              Cancel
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
              {isRenaming ? 'Renaming...' : 'Rename'}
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
