import { useState, useEffect } from 'react';
import { FolderInput, X, AlertCircle, Folder, ChevronRight, ChevronDown } from 'lucide-react';
import { getFolders } from '../lib/folders';
import type { GridItem } from '../types/gridItem';
import type { Folder as FolderType } from '../types/folder';

interface MoveItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (targetFolderId: string | null) => Promise<void>;
  item: GridItem | null;
  currentFolderId: string | null;
}

interface FolderNode extends FolderType {
  children: FolderNode[];
  level: number;
}

export function MoveItemModal({
  isOpen,
  onClose,
  onConfirm,
  item,
  currentFolderId,
}: MoveItemModalProps) {
  const [folders, setFolders] = useState<FolderNode[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const [isMoving, setIsMoving] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      loadFolders();
      setSelectedFolderId(null);
      setError(null);
      setProgress(0);
    }
  }, [isOpen]);

  const loadFolders = async () => {
    setLoading(true);
    try {
      const { folders: allFolders, error } = await getFolders(null);

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      // Fetch all subfolders recursively
      const folderMap = new Map<string, FolderType>();
      const fetchAllFolders = async (parentId: string | null) => {
        const { folders: subfolders } = await getFolders(parentId);
        for (const folder of subfolders) {
          folderMap.set(folder.id, folder);
          await fetchAllFolders(folder.id);
        }
      };

      for (const folder of allFolders) {
        folderMap.set(folder.id, folder);
      }

      for (const folder of allFolders) {
        await fetchAllFolders(folder.id);
      }

      // Build tree structure
      const tree = buildFolderTree(Array.from(folderMap.values()));
      setFolders(tree);
      setLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load folders');
      setLoading(false);
    }
  };

  const buildFolderTree = (allFolders: FolderType[]): FolderNode[] => {
    const folderMap = new Map<string, FolderNode>();
    const rootFolders: FolderNode[] = [];

    // Create nodes
    allFolders.forEach((folder) => {
      folderMap.set(folder.id, {
        ...folder,
        children: [],
        level: 0,
      });
    });

    // Build tree
    allFolders.forEach((folder) => {
      const node = folderMap.get(folder.id)!;
      if (folder.parent_id === null) {
        rootFolders.push(node);
      } else {
        const parent = folderMap.get(folder.parent_id);
        if (parent) {
          node.level = parent.level + 1;
          parent.children.push(node);
        }
      }
    });

    return rootFolders;
  };

  const toggleFolder = (folderId: string) => {
    setExpandedFolders((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(folderId)) {
        newSet.delete(folderId);
      } else {
        newSet.add(folderId);
      }
      return newSet;
    });
  };

  const handleSubmit = async () => {
    if (selectedFolderId === currentFolderId) {
      setError('Нельзя переместить в ту же папку');
      return;
    }

    setIsMoving(true);
    setProgress(0);
    setError(null);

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
      await onConfirm(selectedFolderId);
      clearInterval(progressInterval);
      setProgress(100);

      setTimeout(() => {
        setIsMoving(false);
        setProgress(0);
        onClose();
      }, 300);
    } catch (err) {
      clearInterval(progressInterval);
      setError(err instanceof Error ? err.message : 'Failed to move item');
      setIsMoving(false);
      setProgress(0);
    }
  };

  const handleClose = () => {
    if (!isMoving) {
      onClose();
    }
  };

  const renderFolderNode = (node: FolderNode): JSX.Element => {
    const isExpanded = expandedFolders.has(node.id);
    const hasChildren = node.children.length > 0;
    const isSelected = selectedFolderId === node.id;
    const isCurrentFolder = currentFolderId === node.id;

    return (
      <div key={node.id} className="animate-fadeInUp" style={{ animationDelay: `${node.level * 0.05}s` }}>
        <button
          onClick={() => {
            if (!isCurrentFolder) {
              setSelectedFolderId(node.id);
            }
          }}
          disabled={isCurrentFolder || isMoving}
          className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${
            isCurrentFolder ? 'opacity-50 cursor-not-allowed' : 'hover:scale-[1.02] active:scale-[0.98]'
          }`}
          style={{
            paddingLeft: `${node.level * 1.5 + 0.75}rem`,
            backgroundColor: isSelected
              ? 'var(--accent)'
              : isCurrentFolder
              ? 'var(--bg-tertiary)'
              : 'transparent',
            color: isSelected ? '#FFFFFF' : 'var(--text-primary)',
          }}
        >
          {hasChildren && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleFolder(node.id);
              }}
              className="p-0.5 hover:opacity-70 transition-opacity"
              disabled={isMoving}
            >
              {isExpanded ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </button>
          )}
          {!hasChildren && <div className="w-5" />}

          <Folder className="w-4 h-4 flex-shrink-0" />

          <span className="text-sm font-medium truncate flex-1 text-left">
            {node.name}
            {isCurrentFolder && (
              <span className="ml-2 text-xs opacity-70">(текущая папка)</span>
            )}
          </span>
        </button>

        {isExpanded && hasChildren && (
          <div className="mt-1">
            {node.children.map((child) => renderFolderNode(child))}
          </div>
        )}
      </div>
    );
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
        className="relative w-full max-w-md rounded-2xl p-6 shadow-2xl animate-scaleIn max-h-[90vh] flex flex-col"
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
              <FolderInput className="w-6 h-6" style={{ color: 'var(--accent)' }} />
            </div>
            <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Переместить {item.type === 'folder' ? 'папку' : 'файл'}
            </h2>
          </div>

          <button
            onClick={handleClose}
            disabled={isMoving}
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
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <div className="mb-4">
          <div
            className="rounded-lg p-3 flex items-center gap-2"
            style={{ backgroundColor: 'var(--bg-tertiary)' }}
          >
            <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
              Перемещаемый элемент:
            </span>
            <span className="text-sm font-bold truncate" style={{ color: 'var(--text-primary)' }}>
              {item.name}
            </span>
          </div>
        </div>

        <div className="mb-4">
          <label
            className="block text-sm font-medium mb-2"
            style={{ color: 'var(--text-secondary)' }}
          >
            Выберите папку назначения:
          </label>

          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-center space-y-4">
                <div
                  className="w-10 h-10 border-4 border-t-transparent rounded-full animate-spin mx-auto"
                  style={{ borderColor: 'var(--accent)', borderTopColor: 'transparent' }}
                />
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  Загрузка папок...
                </p>
              </div>
            </div>
          ) : (
            <>
              <div
                className="rounded-lg p-3 mb-2 max-h-64 overflow-y-auto"
                style={{
                  backgroundColor: 'var(--bg-tertiary)',
                  border: `1px solid var(--border-color)`,
                }}
              >
                <button
                  onClick={() => setSelectedFolderId(null)}
                  disabled={currentFolderId === null || isMoving}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg transition-all mb-2 ${
                    currentFolderId === null ? 'opacity-50 cursor-not-allowed' : 'hover:scale-[1.02] active:scale-[0.98]'
                  }`}
                  style={{
                    backgroundColor:
                      selectedFolderId === null
                        ? 'var(--accent)'
                        : 'transparent',
                    color: selectedFolderId === null ? '#FFFFFF' : 'var(--text-primary)',
                  }}
                >
                  <Folder className="w-4 h-4" />
                  <span className="text-sm font-medium">
                    Корневая папка (Home)
                    {currentFolderId === null && (
                      <span className="ml-2 text-xs opacity-70">(текущая папка)</span>
                    )}
                  </span>
                </button>

                {folders.length === 0 ? (
                  <p className="text-sm text-center py-4" style={{ color: 'var(--text-tertiary)' }}>
                    Нет доступных папок
                  </p>
                ) : (
                  folders.map((folder) => renderFolderNode(folder))
                )}
              </div>

              {selectedFolderId !== null && selectedFolderId !== currentFolderId && (
                <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                  Выбрана папка для перемещения
                </p>
              )}
            </>
          )}
        </div>

        {isMoving && (
          <div className="mb-4 space-y-2 animate-slideDown">
            <div className="flex items-center justify-between text-sm">
              <span style={{ color: 'var(--text-secondary)' }}>Перемещение...</span>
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
            disabled={isMoving}
            className="flex-1 px-4 py-3 rounded-lg font-medium transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-primary)',
            }}
            onMouseEnter={(e) => {
              if (!isMoving) {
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
            onClick={handleSubmit}
            disabled={isMoving || selectedFolderId === currentFolderId || loading}
            className="flex-1 px-4 py-3 rounded-lg font-medium text-white transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              backgroundColor: 'var(--accent)',
            }}
            onMouseEnter={(e) => {
              if (!isMoving && selectedFolderId !== currentFolderId) {
                e.currentTarget.style.backgroundColor = 'var(--accent-hover)';
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--accent)';
            }}
          >
            {isMoving ? 'Перемещение...' : 'Переместить'}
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

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(10px);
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

        .animate-fadeInUp {
          animation: fadeInUp 0.3s ease-out;
          animation-fill-mode: both;
        }
      `}</style>
    </div>
  );
}
