import { Trash2, Edit2, X, Share2, FolderInput } from 'lucide-react';

interface SelectionActionBarProps {
  selectionCount: number;
  onDelete: () => void;
  onRename: () => void;
  onShare: () => void;
  onMove: () => void;
  onClearSelection: () => void;
  canRename: boolean;
  canShare: boolean;
  canMove: boolean;
}

export function SelectionActionBar({
  selectionCount,
  onDelete,
  onRename,
  onShare,
  onMove,
  onClearSelection,
  canRename,
  canShare,
  canMove,
}: SelectionActionBarProps) {
  if (selectionCount === 0) return null;

  return (
    <div
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 animate-slideUp"
      style={{ maxWidth: 'calc(100vw - 2rem)' }}
    >
      <div
        className="flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          boxShadow: `0 10px 40px var(--shadow)`,
          border: `2px solid var(--accent)`,
        }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm"
            style={{
              backgroundColor: 'var(--accent)',
              color: '#FFFFFF',
            }}
          >
            {selectionCount}
          </div>
          <span
            className="text-sm font-medium whitespace-nowrap"
            style={{ color: 'var(--text-primary)' }}
          >
            {selectionCount} выбрано
          </span>
        </div>

        <div
          className="w-px h-8"
          style={{ backgroundColor: 'var(--border-color)' }}
        />

        {canShare && (
          <button
            onClick={onShare}
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all hover:scale-105 active:scale-95"
            style={{
              backgroundColor: 'var(--accent)',
              color: '#FFFFFF',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--accent-hover)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--accent)';
            }}
            title="Поделиться"
          >
            <Share2 className="w-4 h-4" />
            <span className="hidden sm:inline">Поделиться</span>
          </button>
        )}

        {canMove && (
          <button
            onClick={onMove}
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all hover:scale-105 active:scale-95"
            style={{
              backgroundColor: 'var(--accent)',
              color: '#FFFFFF',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--accent-hover)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--accent)';
            }}
            title="Переместить"
          >
            <FolderInput className="w-4 h-4" />
            <span className="hidden sm:inline">Переместить</span>
          </button>
        )}

        {canRename && (
          <button
            onClick={onRename}
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all hover:scale-105 active:scale-95"
            style={{
              backgroundColor: 'var(--accent)',
              color: '#FFFFFF',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--accent-hover)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--accent)';
            }}
            title="Переименовать"
          >
            <Edit2 className="w-4 h-4" />
            <span className="hidden sm:inline">Переименовать</span>
          </button>
        )}

        <button
          onClick={onDelete}
          className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-white transition-all hover:scale-105 active:scale-95 bg-red-600 hover:bg-red-700"
          title="Удалить"
        >
          <Trash2 className="w-4 h-4" />
          <span className="hidden sm:inline">Удалить</span>
        </button>

        <button
          onClick={onClearSelection}
          className="p-2 rounded-lg transition-all hover:scale-110 active:scale-95"
          style={{
            backgroundColor: 'var(--bg-tertiary)',
            color: 'var(--text-secondary)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--bg-primary)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)';
          }}
          title="Снять выделение"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <style>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translate(-50%, 20px);
          }
          to {
            opacity: 1;
            transform: translate(-50%, 0);
          }
        }

        .animate-slideUp {
          animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
      `}</style>
    </div>
  );
}
