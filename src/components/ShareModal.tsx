import { useState, useEffect } from 'react';
import { Share2, X, Copy, Check, Link as LinkIcon } from 'lucide-react';
import { createShareLink, getShareUrl } from '../lib/shareLinks';
import type { GridItem } from '../types/gridItem';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: GridItem | null;
}

export function ShareModal({ isOpen, onClose, item }: ShareModalProps) {
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && item && item.file) {
      generateShareLink();
    } else {
      setShareUrl(null);
      setIsCopied(false);
      setError(null);
    }
  }, [isOpen, item]);

  const generateShareLink = async () => {
    if (!item || !item.file) return;

    setIsGenerating(true);
    setError(null);

    try {
      const result = await createShareLink({ file_id: item.file.id });

      if (result.error) {
        setError(result.error.message);
      } else if (result.link) {
        const url = getShareUrl(result.link.share_token);
        setShareUrl(url);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate share link');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyLink = async () => {
    if (!shareUrl) return;

    try {
      await navigator.clipboard.writeText(shareUrl);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      setError('Не удалось скопировать ссылку');
    }
  };

  const handleClose = () => {
    if (!isGenerating) {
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
              <Share2 className="w-6 h-6" style={{ color: 'var(--accent)' }} />
            </div>
            <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Поделиться файлом
            </h2>
          </div>

          <button
            onClick={handleClose}
            disabled={isGenerating}
            className="p-2 rounded-lg transition-all hover:scale-110 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-secondary)',
            }}
            title="Закрыть"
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
            <X className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <div className="space-y-5">
          <div
            className="rounded-lg p-4"
            style={{ backgroundColor: 'var(--bg-tertiary)' }}
          >
            <div className="flex items-start gap-3">
              <LinkIcon
                className="w-5 h-5 mt-0.5 flex-shrink-0"
                style={{ color: 'var(--text-secondary)' }}
              />
              <div className="flex-1 min-w-0">
                <p
                  className="text-sm font-medium mb-1"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Файл для публикации:
                </p>
                <p
                  className="font-semibold truncate"
                  style={{ color: 'var(--text-primary)' }}
                  title={item.name}
                >
                  {item.name}
                </p>
              </div>
            </div>
          </div>

          {isGenerating ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-center space-y-4">
                <div
                  className="w-12 h-12 border-4 border-t-transparent rounded-full animate-spin mx-auto"
                  style={{ borderColor: 'var(--accent)', borderTopColor: 'transparent' }}
                />
                <p style={{ color: 'var(--text-secondary)' }}>Создание ссылки...</p>
              </div>
            </div>
          ) : shareUrl ? (
            <div className="space-y-4">
              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Публичная ссылка
                </label>
                <div
                  className="flex items-center gap-2 p-3 rounded-lg border"
                  style={{
                    backgroundColor: 'var(--bg-tertiary)',
                    borderColor: 'var(--border-color)',
                  }}
                >
                  <input
                    type="text"
                    value={shareUrl}
                    readOnly
                    className="flex-1 bg-transparent outline-none text-sm"
                    style={{ color: 'var(--text-primary)' }}
                  />
                  <button
                    onClick={handleCopyLink}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-white transition-all hover:scale-105 active:scale-95"
                    style={{
                      backgroundColor: isCopied ? '#10B981' : 'var(--accent)',
                    }}
                    onMouseEnter={(e) => {
                      if (!isCopied) {
                        e.currentTarget.style.backgroundColor = 'var(--accent-hover)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isCopied) {
                        e.currentTarget.style.backgroundColor = 'var(--accent)';
                      }
                    }}
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span className="hidden sm:inline">Скопировано</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span className="hidden sm:inline">Копировать</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div
                className="rounded-lg p-4 text-sm"
                style={{
                  backgroundColor: 'rgba(59, 130, 246, 0.1)',
                  border: '1px solid rgba(59, 130, 246, 0.3)',
                }}
              >
                <p className="text-blue-600">
                  Любой, у кого есть эта ссылка, может просматривать и скачивать этот файл. Ссылка остается активной до тех пор, пока вы её не отзовёте.
                </p>
              </div>
            </div>
          ) : null}

          <button
            onClick={handleClose}
            disabled={isGenerating}
            className="w-full px-4 py-3 rounded-lg font-medium transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-primary)',
            }}
            onMouseEnter={(e) => {
              if (!isGenerating) {
                e.currentTarget.style.backgroundColor = 'var(--bg-primary)';
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)';
            }}
          >
            Закрыть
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
