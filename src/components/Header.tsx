import { useState, useEffect } from 'react';
import { ArrowLeft, Sun, Moon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface HeaderProps {
  showBackButton?: boolean;
  onBackClick?: () => void;
}

export function Header({ showBackButton = false, onBackClick }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const [moscowTime, setMoscowTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const moscowOffset = 3 * 60;
      const localOffset = now.getTimezoneOffset();
      const moscowTime = new Date(now.getTime() + (moscowOffset + localOffset) * 60000);

      const hours = moscowTime.getHours().toString().padStart(2, '0');
      const minutes = moscowTime.getMinutes().toString().padStart(2, '0');
      const seconds = moscowTime.getSeconds().toString().padStart(2, '0');

      setMoscowTime(`${hours}:${minutes}:${seconds}`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <header
      className="sticky top-0 z-50 border-b transition-colors"
      style={{
        backgroundColor: 'var(--bg-secondary)',
        borderColor: 'var(--border-color)',
        boxShadow: `0 2px 8px var(--shadow)`,
      }}
    >
      <div className="flex items-center justify-between px-4 py-3 md:px-6 md:py-4">
        <div className="flex items-center gap-2 md:gap-4">
          {showBackButton && (
            <button
              onClick={onBackClick}
              className="p-2 rounded-lg transition-colors hover:scale-105 active:scale-95"
              style={{
                backgroundColor: 'var(--bg-tertiary)',
                color: 'var(--text-primary)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--bg-primary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)';
              }}
              title="Назад"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}

          <div className="flex items-center gap-2">
            <h1
              className="text-lg md:text-xl font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              Файловое хранилище
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          <div
            className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-lg"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-secondary)',
            }}
          >
            <span className="text-xs md:text-sm font-medium">MSK</span>
            <span
              className="text-sm md:text-base font-mono font-semibold tabular-nums"
              style={{ color: 'var(--text-primary)' }}
            >
              {moscowTime}
            </span>
          </div>

          <div
            className="flex sm:hidden items-center px-2 py-1 rounded-lg"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-primary)',
            }}
          >
            <span className="text-xs font-mono font-semibold tabular-nums">
              {moscowTime}
            </span>
          </div>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg transition-all hover:scale-105 active:scale-95"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-primary)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--bg-primary)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)';
            }}
            title={theme === 'light' ? 'Переключить на тёмную тему' : 'Переключить на светлую тему'}
          >
            {theme === 'light' ? (
              <Moon className="w-5 h-5" />
            ) : (
              <Sun className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
