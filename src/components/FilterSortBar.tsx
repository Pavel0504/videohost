import { Calendar, ArrowUpDown, ArrowUpAZ, ArrowDownAZ } from 'lucide-react';
import { SortState, SortField, SortOrder } from '../types/filter';

interface FilterSortBarProps {
  sortState: SortState;
  onSortChange: (field: SortField, order: SortOrder) => void;
}

export function FilterSortBar({ sortState, onSortChange }: FilterSortBarProps) {
  const handleSortClick = (field: SortField) => {
    if (sortState.field === field) {
      if (sortState.order === 'asc') {
        onSortChange(field, 'desc');
      } else {
        onSortChange(null, 'asc');
      }
    } else {
      onSortChange(field, 'asc');
    }
  };

  const getSortIcon = (field: SortField) => {
    if (sortState.field !== field) {
      return <ArrowUpDown className="w-4 h-4" />;
    }

    if (field === 'name') {
      return sortState.order === 'asc' ? (
        <ArrowUpAZ className="w-4 h-4" />
      ) : (
        <ArrowDownAZ className="w-4 h-4" />
      );
    }

    return sortState.order === 'asc' ? (
      <ArrowUpDown className="w-4 h-4" />
    ) : (
      <ArrowUpDown className="w-4 h-4" />
    );
  };

  const isActive = (field: SortField) => sortState.field === field;

  return (
    <div
      className="flex items-center gap-2 md:gap-3 p-3 md:p-4 rounded-lg"
      style={{
        backgroundColor: 'var(--bg-secondary)',
        boxShadow: `0 2px 8px var(--shadow)`,
      }}
    >
      <span
        className="text-sm font-medium hidden sm:block"
        style={{ color: 'var(--text-secondary)' }}
      >
        Sort by:
      </span>

      <button
        onClick={() => handleSortClick('date')}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all hover:scale-105 active:scale-95 ${
          isActive('date') ? 'shadow-md' : ''
        }`}
        style={{
          backgroundColor: isActive('date')
            ? 'var(--accent)'
            : 'var(--bg-tertiary)',
          color: isActive('date') ? '#FFFFFF' : 'var(--text-primary)',
        }}
        onMouseEnter={(e) => {
          if (!isActive('date')) {
            e.currentTarget.style.backgroundColor = 'var(--bg-primary)';
          }
        }}
        onMouseLeave={(e) => {
          if (!isActive('date')) {
            e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)';
          }
        }}
        title={
          isActive('date')
            ? sortState.order === 'asc'
              ? 'Sorted by date (oldest first)'
              : 'Sorted by date (newest first)'
            : 'Sort by date'
        }
      >
        <Calendar className="w-4 h-4" />
        <span className="text-sm font-medium">Date</span>
        {isActive('date') && (
          <span className="text-xs opacity-80">
            {sortState.order === 'asc' ? '↑' : '↓'}
          </span>
        )}
      </button>

      <button
        onClick={() => handleSortClick('name')}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all hover:scale-105 active:scale-95 ${
          isActive('name') ? 'shadow-md' : ''
        }`}
        style={{
          backgroundColor: isActive('name')
            ? 'var(--accent)'
            : 'var(--bg-tertiary)',
          color: isActive('name') ? '#FFFFFF' : 'var(--text-primary)',
        }}
        onMouseEnter={(e) => {
          if (!isActive('name')) {
            e.currentTarget.style.backgroundColor = 'var(--bg-primary)';
          }
        }}
        onMouseLeave={(e) => {
          if (!isActive('name')) {
            e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)';
          }
        }}
        title={
          isActive('name')
            ? sortState.order === 'asc'
              ? 'Sorted by name (A-Z)'
              : 'Sorted by name (Z-A)'
            : 'Sort by name'
        }
      >
        {getSortIcon('name')}
        <span className="text-sm font-medium">Name</span>
        {isActive('name') && (
          <span className="text-xs opacity-80">
            {sortState.order === 'asc' ? '↑' : '↓'}
          </span>
        )}
      </button>

      {sortState.field && (
        <div
          className="ml-auto text-xs px-2 py-1 rounded"
          style={{
            backgroundColor: 'var(--bg-tertiary)',
            color: 'var(--text-tertiary)',
          }}
        >
          {sortState.field === 'date'
            ? sortState.order === 'asc'
              ? 'Oldest first'
              : 'Newest first'
            : sortState.order === 'asc'
            ? 'A-Z'
            : 'Z-A'}
        </div>
      )}
    </div>
  );
}
