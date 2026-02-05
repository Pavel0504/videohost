import { useState, FormEvent } from 'react';
import { LogIn, Mail, Lock, AlertCircle, Sun, Moon } from 'lucide-react';
import { signIn, signUp } from '../lib/auth';
import { useTheme } from '../contexts/ThemeContext';

interface LoginPageProps {
  onLoginSuccess: () => void;
}

export function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const { theme, toggleTheme } = useTheme();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateForm = (): boolean => {
    const errors: {
      email?: string;
      password?: string;
      confirmPassword?: string;
    } = {};

    if (!email.trim()) {
      errors.email = 'Email обязателен';
    } else if (!validateEmail(email)) {
      errors.email = 'Введите корректный email';
    }

    if (!password) {
      errors.password = 'Пароль обязателен';
    } else if (password.length < 6) {
      errors.password = 'Пароль должен содержать минимум 6 символов';
    }

    if (isSignUp && password !== confirmPassword) {
      errors.confirmPassword = 'Пароли не совпадают';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const result = isSignUp
        ? await signUp({ email, password })
        : await signIn({ email, password });

      if (result.error) {
        setError(result.error.message);
      } else if (result.user) {
        onLoginSuccess();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setIsSignUp(!isSignUp);
    setError(null);
    setFieldErrors({});
    setConfirmPassword('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <button
        onClick={toggleTheme}
        className="absolute top-4 right-4 p-3 rounded-lg transition-colors"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          color: 'var(--text-primary)',
          boxShadow: `0 2px 8px var(--shadow)`
        }}
        title={theme === 'light' ? 'Переключить на тёмную тему' : 'Переключить на светлую тему'}
      >
        {theme === 'light' ? <Moon className="w-6 h-6" /> : <Sun className="w-6 h-6" />}
      </button>

      <div className="w-full max-w-md">
        <div className="rounded-2xl p-8 space-y-6" style={{ backgroundColor: 'var(--bg-secondary)', boxShadow: `0 8px 24px var(--shadow)` }}>
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-2" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
              <LogIn className="w-8 h-8" style={{ color: 'var(--accent)' }} />
            </div>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {isSignUp ? 'Создать аккаунт' : 'Добро пожаловать'}
            </h1>
            <p style={{ color: 'var(--text-secondary)' }}>
              {isSignUp
                ? 'Зарегистрируйтесь для управления файлами'
                : 'Войдите для доступа к файлам'}
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                Электронная почта
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: 'var(--text-tertiary)' }} />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  className={`w-full pl-11 pr-4 py-3 border rounded-lg focus:ring-2 outline-none transition-all ${
                    fieldErrors.email
                      ? 'border-red-300 bg-red-50'
                      : ''
                  }`}
                  style={
                    fieldErrors.email
                      ? {}
                      : {
                          borderColor: 'var(--border-color)',
                          backgroundColor: 'var(--bg-tertiary)',
                          color: 'var(--text-primary)'
                        }
                  }
                  placeholder="Введите ваш email"
                  disabled={isLoading}
                />
              </div>
              {fieldErrors.email && (
                <p className="mt-1 text-sm text-red-600">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                Пароль
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: 'var(--text-tertiary)' }} />
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, password: undefined }));
                  }}
                  className={`w-full pl-11 pr-4 py-3 border rounded-lg focus:ring-2 outline-none transition-all ${
                    fieldErrors.password
                      ? 'border-red-300 bg-red-50'
                      : ''
                  }`}
                  style={
                    fieldErrors.password
                      ? {}
                      : {
                          borderColor: 'var(--border-color)',
                          backgroundColor: 'var(--bg-tertiary)',
                          color: 'var(--text-primary)'
                        }
                  }
                  placeholder="Введите ваш пароль"
                  disabled={isLoading}
                />
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-sm text-red-600">{fieldErrors.password}</p>
              )}
            </div>

            {isSignUp && (
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-sm font-medium mb-2"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Подтвердите пароль
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: 'var(--text-tertiary)' }} />
                  <input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                    }}
                    className={`w-full pl-11 pr-4 py-3 border rounded-lg focus:ring-2 outline-none transition-all ${
                      fieldErrors.confirmPassword
                        ? 'border-red-300 bg-red-50'
                        : ''
                    }`}
                    style={
                      fieldErrors.confirmPassword
                        ? {}
                        : {
                            borderColor: 'var(--border-color)',
                            backgroundColor: 'var(--bg-tertiary)',
                            color: 'var(--text-primary)'
                          }
                    }
                    placeholder="Подтвердите ваш пароль"
                    disabled={isLoading}
                  />
                </div>
                {fieldErrors.confirmPassword && (
                  <p className="mt-1 text-sm text-red-600">{fieldErrors.confirmPassword}</p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              style={{
                backgroundColor: 'var(--accent)',
              }}
              onMouseEnter={(e) => {
                if (!isLoading) {
                  e.currentTarget.style.backgroundColor = 'var(--accent-hover)';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--accent)';
              }}
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>{isSignUp ? 'Создание аккаунта...' : 'Выполняется вход...'}</span>
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  <span>{isSignUp ? 'Зарегистрироваться' : 'Войти'}</span>
                </>
              )}
            </button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t" style={{ borderColor: 'var(--border-color)' }}></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2" style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-tertiary)' }}>
                {isSignUp ? 'Уже есть аккаунт?' : 'Нет аккаунта?'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleMode}
            disabled={isLoading}
            className="w-full font-medium py-2 transition-colors disabled:opacity-50"
            style={{ color: 'var(--accent)' }}
            onMouseEnter={(e) => {
              if (!isLoading) {
                e.currentTarget.style.color = 'var(--accent-hover)';
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--accent)';
            }}
          >
            {isSignUp ? 'Войти' : 'Создать новый аккаунт'}
          </button>
        </div>

        <p className="text-center text-sm mt-6" style={{ color: 'var(--text-tertiary)' }}>
          Продолжая, вы соглашаетесь с Условиями использования и Политикой конфиденциальности
        </p>
      </div>
    </div>
  );
}
