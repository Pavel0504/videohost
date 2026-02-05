# File Video Storage

Веб-приложение для хранения и просмотра файлов (видео, изображения, документы) с прогрессом просмотра.

## Архитектура

- **Фронтенд**: React + TypeScript + Vite + Tailwind CSS (деплой на Netlify)
- **Бэкенд**: Node.js + Express (VPS сервер)
- **База данных**: Supabase (PostgreSQL)
- **Хранилище**: Локальные файлы на сервере
- **Доступ к API**: ngrok или собственный домен

## Возможности

### Управление файлами
- Создание папок и навигация по ним
- Загрузка видео, изображений и документов
- Автоматическое создание превью для видео и изображений
- Удаление и переименование файлов/папок
- Сортировка по имени и дате
- Два режима просмотра: сетка и список с превью
- Множественное выделение для групповых операций

### Просмотр медиа
- Видеоплеер с Video.js
  - Управление скоростью воспроизведения
  - Автосохранение прогресса просмотра
  - Возобновление с места остановки
- Просмотр изображений с зумом и панорамированием
- Просмотр PDF документов

### Интерфейс
- Темная и светлая тема
- Адаптивный дизайн для мобильных и десктопа
- Навигация хлебными крошками
- Баннер "Продолжить просмотр"
- Плавные анимации и переходы

### Безопасность
- Аутентификация через Supabase
- Row Level Security (RLS) на уровне БД
- JWT токены для API
- Валидация типов и размеров файлов

## Быстрый старт

### Требования

- Node.js 18+
- npm или yarn
- Аккаунт Supabase
- VPS сервер (для бэкенда)

### 1. Клонирование репозитория

```bash
git clone <repository-url>
cd file-video-storage
```

### 2. Настройка базы данных

1. Создайте проект на [Supabase](https://supabase.com)
2. Примените миграции из папки `supabase/migrations/`
3. Скопируйте URL и ключи проекта

### 3. Настройка фронтенда

```bash
# Установка зависимостей
npm install

# Создание .env
cp .env.example .env

# Заполните .env:
# VITE_SUPABASE_URL=your-supabase-url
# VITE_SUPABASE_ANON_KEY=your-anon-key
# VITE_API_URL=your-server-url

# Запуск в режиме разработки
npm run dev
```

### 4. Настройка бэкенда

```bash
cd server

# Установка зависимостей
npm install

# Создание .env
cp .env.example .env

# Заполните .env:
# PORT=3001
# SUPABASE_URL=your-supabase-url
# SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
# API_URL=http://localhost:3001

# Запуск сервера
npm start
```

## Деплой

Подробная инструкция по развертыванию: [DEPLOYMENT.md](./DEPLOYMENT.md)

### Кратко:

1. **Сервер на VPS**:
   - Установите Node.js
   - Скопируйте папку `server/`
   - Настройте systemd или PM2
   - Настройте ngrok или nginx

2. **Фронтенд на Netlify**:
   - Подключите GitHub репозиторий
   - Настройте переменные окружения
   - Build command: `npm run build`
   - Publish directory: `dist`

## Структура проекта

```
.
├── server/                 # Бэкенд сервер
│   ├── index.js           # Главный файл сервера
│   ├── package.json       # Зависимости
│   ├── uploads/           # Хранилище файлов
│   └── README.md          # Документация сервера
├── src/                   # Фронтенд исходники
│   ├── components/        # React компоненты
│   ├── contexts/          # Context провайдеры
│   ├── hooks/             # Кастомные хуки
│   ├── lib/               # Утилиты и API
│   └── types/             # TypeScript типы
├── supabase/              # Supabase конфигурация
│   └── migrations/        # SQL миграции
├── DEPLOYMENT.md          # Инструкция по деплою
└── TRACKER.md            # План разработки
```

## API Endpoints

### POST /api/upload
Загрузка файла

**Request**: FormData с файлом
**Response**:
```json
{
  "success": true,
  "filePath": "url-to-file",
  "fileName": "original-name.mp4",
  "fileSize": 1024000,
  "mimeType": "video/mp4"
}
```

### DELETE /api/files/:userId/:fileName
Удаление файла

**Response**:
```json
{
  "success": true
}
```

### GET /api/stream/:userId/:fileName
Стриминг файла с поддержкой Range requests

### GET /health
Проверка здоровья сервера

## База данных

### Таблицы

- `users` - Пользователи
- `folders` - Папки
- `files` - Файлы
- `watch_progress` - Прогресс просмотра видео

Все таблицы защищены RLS политиками.

## Технологии

### Фронтенд
- React 18
- TypeScript
- Vite
- Tailwind CSS
- Video.js
- Lucide React (иконки)

### Бэкенд
- Node.js
- Express
- Multer (загрузка файлов)
- CORS

### База данных
- Supabase (PostgreSQL)
- Row Level Security

## Разработка

### Команды

```bash
# Фронтенд
npm run dev        # Запуск dev сервера
npm run build      # Сборка для production
npm run preview    # Предпросмотр production сборки
npm run lint       # Проверка кода
npm run typecheck  # Проверка типов

# Бэкенд
cd server
npm start          # Запуск сервера
npm run dev        # Запуск с auto-reload
```

### Добавление новых функций

1. Обновите базу данных (создайте миграцию)
2. Обновите типы в `src/types/`
3. Добавьте API endpoints в `server/index.js`
4. Создайте компоненты в `src/components/`
5. Добавьте хуки если нужно в `src/hooks/`

## Поддерживаемые форматы

### Видео
- MP4, WebM, MKV, AVI, MOV

### Изображения
- JPG, PNG, GIF, WebP

### Документы
- PDF, DOC, DOCX, TXT

### Ограничения
- Максимальный размер файла: 5GB

## Безопасность

- Все API запросы требуют аутентификации
- Пользователи видят только свои файлы
- RLS на уровне базы данных
- Валидация типов и размеров файлов
- Санитизация имен файлов

## Лицензия

MIT

## Контакты

Для вопросов и поддержки создайте Issue в репозитории.
