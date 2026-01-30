import { ChevronRight, Home } from 'lucide-react';
import type { BreadcrumbItem } from '../types/navigation';

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  onNavigate: (folderId: string | null) => void;
}

export function Breadcrumbs({ items, onNavigate }: BreadcrumbsProps) {
  return (
    <nav
      className="flex items-center gap-2 px-4 py-3 rounded-lg overflow-x-auto scrollbar-hide"
      style={{
        backgroundColor: 'var(--bg-secondary)',
        boxShadow: `0 2px 8px var(--shadow)`,
      }}
    >
      {items.map((item, index) => (
        <div key={item.id ?? 'home'} className="flex items-center gap-2 flex-shrink-0">
          {index > 0 && (
            <ChevronRight
              className="w-4 h-4 flex-shrink-0"
              style={{ color: 'var(--text-tertiary)' }}
            />
          )}

          <button
            onClick={() => onNavigate(item.id)}
            disabled={index === items.length - 1}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all ${
              index === items.length - 1
                ? 'cursor-default'
                : 'hover:scale-105 active:scale-95'
            }`}
            style={{
              backgroundColor:
                index === items.length - 1 ? 'var(--accent)' : 'var(--bg-tertiary)',
              color: index === items.length - 1 ? '#FFFFFF' : 'var(--text-primary)',
            }}
            onMouseEnter={(e) => {
              if (index !== items.length - 1) {
                e.currentTarget.style.backgroundColor = 'var(--bg-primary)';
              }
            }}
            onMouseLeave={(e) => {
              if (index !== items.length - 1) {
                e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)';
              }
            }}
            title={item.name}
          >
            {index === 0 && <Home className="w-4 h-4" />}
            <span className="text-sm font-medium max-w-[150px] sm:max-w-[200px] truncate">
              {item.name}
            </span>
          </button>
        </div>
      ))}

      <style>{`
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </nav>
  );
}
