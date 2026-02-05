import { LayoutGrid, List } from 'lucide-react';
import type { ViewMode } from '../types/view';

interface ViewModeToggleProps {
  viewMode: ViewMode;
  onToggle: () => void;
}

export function ViewModeToggle({ viewMode, onToggle }: ViewModeToggleProps) {
  return (
    <div
      className="inline-flex rounded-lg p-1"
      style={{
        backgroundColor: 'var(--bg-tertiary)',
      }}
    >
      <button
        onClick={onToggle}
        className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all duration-300 ${
          viewMode === 'grid' ? 'shadow-sm' : ''
        }`}
        style={{
          backgroundColor: viewMode === 'grid' ? 'var(--accent)' : 'transparent',
          color: viewMode === 'grid' ? '#FFFFFF' : 'var(--text-primary)',
        }}
        title="Вид сеткой"
      >
        <LayoutGrid className="w-4 h-4" />
        <span className="text-sm font-medium hidden sm:inline">Сетка</span>
      </button>

      <button
        onClick={onToggle}
        className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all duration-300 ${
          viewMode === 'list' ? 'shadow-sm' : ''
        }`}
        style={{
          backgroundColor: viewMode === 'list' ? 'var(--accent)' : 'transparent',
          color: viewMode === 'list' ? '#FFFFFF' : 'var(--text-primary)',
        }}
        title="Вид списком"
      >
        <List className="w-4 h-4" />
        <span className="text-sm font-medium hidden sm:inline">Список</span>
      </button>
    </div>
  );
}
