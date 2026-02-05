# File Storage API Server

Node.js сервер для хранения и стриминга файлов (видео, изображения, документы).

## Возможности

- Загрузка файлов с отслеживанием прогресса
- Удаление файлов
- Автоматическое создание превью для видео и изображений
- Стриминг видео с поддержкой Range requests
- Аутентификация через Supabase JWT
- Локальное хранилище файлов
- Логирование всех операций
- CORS поддержка

## Требования

- Node.js 18 или выше
- npm или yarn
- Supabase проект (для аутентификации)
- ffmpeg (для генерации превью видео)
  ```bash
  # Linux (Ubuntu/Debian)
  sudo apt-get install ffmpeg

  # macOS
  brew install ffmpeg

  # Windows
  # Скачайте с https://ffmpeg.org/download.html
  ```
- ngrok (для доступа через интернет)

## Установка

1. Перейдите в папку server:
```bash
cd server
```

2. Установите системные зависимости:
```bash
# Linux (Ubuntu/Debian)
sudo apt-get install ffmpeg

# macOS
brew install ffmpeg
```

3. Установите Node.js зависимости:
```bash
npm install
```

4. Создайте файл .env на основе .env.example:
```bash
cp .env.example .env
```

5. Заполните переменные окружения в .env:
```env
PORT=3001
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
API_URL=http://localhost:3001
```

6. Убедитесь, что миграция БД применена (таблица files должна иметь колонку preview_path):
```bash
# Миграция должна быть применена автоматически
# Если нет, примените вручную из supabase/migrations/
```

## Запуск

### Локальный запуск

```bash
npm start
```

### Режим разработки (с автоперезагрузкой)

```bash
npm run dev
```

Сервер запустится на порту 3001 (или другом, указанном в .env).

## Настройка ngrok

1. Установите ngrok:
```bash
# Linux/Mac
brew install ngrok

# Windows
# Скачайте с https://ngrok.com/download
```

2. Зарегистрируйтесь на ngrok.com и получите authtoken

3. Авторизуйтесь:
```bash
ngrok authtoken YOUR_AUTH_TOKEN
```

4. Запустите ngrok для вашего порта:
```bash
ngrok http 3001
```

5. Скопируйте HTTPS URL (например: https://abc123.ngrok.io)

6. Обновите .env:
```env
API_URL=https://abc123.ngrok.io
```

7. Перезапустите сервер

## API Endpoints

### POST /api/upload

Загрузка файла на сервер с автоматическим созданием превью.

**Аутентификация**: Требуется (Bearer token)

**Request**:
- Content-Type: multipart/form-data
- Body: FormData с полем file

**Response**:
```json
{
  "success": true,
  "filePath": "https://your-url.ngrok.io/api/stream/user-id/filename.mp4",
  "previewPath": "https://your-url.ngrok.io/api/preview/user-id/filename_thumb.webp",
  "fileName": "video.mp4",
  "fileSize": 1024000,
  "mimeType": "video/mp4"
}
```

**Примечание**: `previewPath` содержится только для видео и изображений. Для документов это поле может быть null.

### DELETE /api/files/:userId/:fileName

Удаление файла с сервера (удаляет и файл, и его превью).

**Аутентификация**: Требуется (Bearer token)

**Response**:
```json
{
  "success": true
}
```

### GET /api/preview/:userId/:fileName

Получение превью файла.

**Аутентификация**: Не требуется

**Response**:
- Status: 200 (если превью найдено) или 404
- Content-Type: image/webp
- Cache-Control: max-age=31536000 (кэширование на 1 год)

Превью кэшируются на длительное время, так как они не меняются.

### GET /api/stream/:userId/:fileName

Стриминг файла (для видео, изображений, документов).

**Аутентификация**: Не требуется

**Headers**:
- Range (опционально): для частичной загрузки (например, "bytes=0-1023")

**Response**:
- Status: 200 (полный контент) или 206 (частичный контент)
- Content-Type: определяется по расширению файла
- Accept-Ranges: bytes

### GET /health

Проверка здоровья сервера.

**Response**:
```json
{
  "status": "ok",
  "timestamp": "2024-01-28T12:00:00.000Z"
}
```

## Поддерживаемые типы файлов

### Видео
- mp4, webm, mkv, avi, mov

### Изображения
- jpg, jpeg, png, gif, webp

### Документы
- pdf, doc, docx, txt

## Структура хранилища

Файлы хранятся в папке `uploads/`:

```
uploads/
  {user_id}/
    {timestamp}_{filename}
  .thumbnails/
    {user_id}/
      {filename}_thumb.webp
```

Пример:
```
uploads/
  abc123-def456/
    1706439600000_video.mp4
    1706439700000_photo.jpg
  .thumbnails/
    abc123-def456/
      video.mp4_thumb.webp
      photo.jpg_thumb.webp
```

### Генерация превью

- **Видео**: Первый кадр в 5% видео, размер 320x240 (WebP)
- **Изображения**: Центральная часть изображения, размер 320x240 (WebP)
- **Документы**: Превью не генерируется (null)

## Безопасность

- Все операции загрузки и удаления требуют JWT аутентификации
- Пользователи могут удалять только свои файлы
- Максимальный размер файла: 5GB
- Валидация типов файлов
- Санитизация имен файлов

## Логирование

Все операции логируются в JSON формате:

```json
{
  "timestamp": "2024-01-28T12:00:00.000Z",
  "operation": "upload",
  "userId": "user-uuid",
  "details": "File uploaded successfully: video.mp4",
  "success": true
}
```

## Настройка на VPS

1. Установите Node.js на сервер:
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

2. Скопируйте папку server на VPS:
```bash
scp -r server/ user@your-vps:/path/to/server
```

3. На VPS:
```bash
cd /path/to/server
npm install
```

4. Создайте systemd service для автозапуска:
```bash
sudo nano /etc/systemd/system/file-storage.service
```

Содержимое:
```ini
[Unit]
Description=File Storage API Server
After=network.target

[Service]
Type=simple
User=your-user
WorkingDirectory=/path/to/server
ExecStart=/usr/bin/node index.js
Restart=always
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

5. Активируйте и запустите:
```bash
sudo systemctl enable file-storage
sudo systemctl start file-storage
sudo systemctl status file-storage
```

## Мониторинг

Просмотр логов:
```bash
# Systemd
sudo journalctl -u file-storage -f

# Или напрямую
npm start > logs/server.log 2>&1
```

## Резервное копирование

Регулярно делайте backup папки uploads/:
```bash
tar -czf backup-$(date +%Y%m%d).tar.gz uploads/
```

## Производительность

- Используйте nginx как reverse proxy для лучшей производительности
- Настройте gzip compression
- Используйте pm2 для управления процессами:

```bash
npm install -g pm2
pm2 start index.js --name file-storage
pm2 save
pm2 startup
```

## Troubleshooting

### Ошибка "ENOSPC: System limit for number of file watchers reached"

Увеличьте лимит:
```bash
echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf
sudo sysctl -p
```

### Ошибка "Permission denied"

Проверьте права на папку uploads:
```bash
chmod 755 uploads/
```

### Ngrok session expired

Бесплатная версия ngrok имеет ограничения. Рассмотрите платный план или используйте собственный домен с nginx.

## Альтернатива ngrok

Для production рекомендуется:
1. Настроить nginx на VPS
2. Получить SSL сертификат через Let's Encrypt
3. Настроить домен

Пример nginx конфигурации:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```
