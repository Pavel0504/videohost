# Руководство по развертыванию

Полная инструкция по развертыванию приложения с сервером на VPS и фронтендом на Netlify.

## Архитектура

- **Фронтенд**: Netlify (React + Vite)
- **Бэкенд**: VPS сервер (Node.js + Express)
- **База данных**: Supabase (PostgreSQL)
- **Файлы**: Локальное хранилище на VPS
- **Доступ к API**: ngrok или собственный домен

## Часть 1: Настройка сервера на VPS

### Шаг 1: Подключение к VPS

```bash
ssh user@your-vps-ip
```

### Шаг 2: Установка Node.js

```bash
# Обновление системы
sudo apt update
sudo apt upgrade -y

# Установка Node.js 20.x
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Проверка установки
node --version
npm --version
```

### Шаг 3: Копирование файлов сервера

```bash
# На локальной машине
cd path/to/project
scp -r server/ user@your-vps-ip:/home/user/file-storage-server
```

Или через git:

```bash
# На VPS
cd /home/user
git clone your-repo-url
cd your-repo/server
```

### Шаг 4: Установка зависимостей

```bash
cd /home/user/file-storage-server
npm install
```

### Шаг 5: Настройка окружения

```bash
# Создание .env файла
nano .env
```

Содержимое .env:
```env
PORT=3001
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
API_URL=http://localhost:3001
```

Получить SUPABASE_SERVICE_ROLE_KEY можно в Supabase Dashboard:
1. Зайдите в проект
2. Settings > API
3. Скопируйте `service_role` secret key

### Шаг 6: Настройка автозапуска (systemd)

```bash
sudo nano /etc/systemd/system/file-storage.service
```

Содержимое файла:
```ini
[Unit]
Description=File Storage API Server
After=network.target

[Service]
Type=simple
User=your-username
WorkingDirectory=/home/user/file-storage-server
ExecStart=/usr/bin/node index.js
Restart=always
RestartSec=10
StandardOutput=append:/home/user/file-storage-server/logs/output.log
StandardError=append:/home/user/file-storage-server/logs/error.log
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

Создайте папку для логов:
```bash
mkdir -p /home/user/file-storage-server/logs
```

Активация сервиса:
```bash
sudo systemctl daemon-reload
sudo systemctl enable file-storage
sudo systemctl start file-storage
sudo systemctl status file-storage
```

### Шаг 7: Настройка ngrok

#### Вариант A: Временный доступ через ngrok

1. Установка ngrok:
```bash
# Скачайте ngrok
wget https://bin.equinox.io/c/bNyj1mQVY4c/ngrok-v3-stable-linux-amd64.tgz
tar xvzf ngrok-v3-stable-linux-amd64.tgz
sudo mv ngrok /usr/local/bin/
```

2. Регистрация и авторизация:
```bash
# Зарегистрируйтесь на https://ngrok.com
# Скопируйте authtoken

ngrok authtoken YOUR_AUTH_TOKEN
```

3. Запуск ngrok:
```bash
ngrok http 3001
```

4. Скопируйте HTTPS URL (например: https://abc123.ngrok.io)

5. Обновите .env:
```bash
nano .env
```
Измените:
```env
API_URL=https://abc123.ngrok.io
```

6. Перезапустите сервер:
```bash
sudo systemctl restart file-storage
```

#### Вариант B: Production через nginx и домен

1. Установка nginx:
```bash
sudo apt install nginx -y
```

2. Создание конфигурации:
```bash
sudo nano /etc/nginx/sites-available/file-storage
```

Содержимое:
```nginx
server {
    listen 80;
    server_name api.your-domain.com;

    client_max_body_size 5G;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 600s;
        proxy_send_timeout 600s;
    }
}
```

3. Активация конфигурации:
```bash
sudo ln -s /etc/nginx/sites-available/file-storage /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

4. Установка SSL (Let's Encrypt):
```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d api.your-domain.com
```

5. Обновите .env:
```env
API_URL=https://api.your-domain.com
```

6. Перезапустите сервер:
```bash
sudo systemctl restart file-storage
```

### Шаг 8: Настройка файрвола

```bash
# Разрешить HTTP и HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Разрешить SSH
sudo ufw allow 22/tcp

# Включить файрвол
sudo ufw enable
```

## Часть 2: Настройка фронтенда на Netlify

### Шаг 1: Подготовка проекта

1. Обновите .env локально:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_API_URL=https://your-ngrok-url.ngrok.io
# или
VITE_API_URL=https://api.your-domain.com
```

2. Проверьте работу локально:
```bash
npm run dev
```

### Шаг 2: Деплой на Netlify

#### Через Netlify CLI:

1. Установка CLI:
```bash
npm install -g netlify-cli
```

2. Логин:
```bash
netlify login
```

3. Инициализация:
```bash
netlify init
```

4. Настройка переменных окружения:
```bash
netlify env:set VITE_SUPABASE_URL "https://your-project.supabase.co"
netlify env:set VITE_SUPABASE_ANON_KEY "your-anon-key"
netlify env:set VITE_API_URL "https://your-ngrok-url.ngrok.io"
```

5. Деплой:
```bash
netlify deploy --prod
```

#### Через Netlify Dashboard:

1. Зайдите на https://app.netlify.com
2. New site from Git > выберите ваш репозиторий
3. Build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
4. Environment variables:
   - `VITE_SUPABASE_URL`: your-supabase-url
   - `VITE_SUPABASE_ANON_KEY`: your-anon-key
   - `VITE_API_URL`: your-api-url
5. Deploy site

### Шаг 3: Настройка CORS

Убедитесь, что в server/index.js настроен CORS:

```javascript
app.use(cors({
  origin: '*', // Или укажите конкретный домен Netlify
  methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
```

Для production рекомендуется указать конкретные домены:
```javascript
app.use(cors({
  origin: ['https://your-app.netlify.app', 'https://your-custom-domain.com'],
  methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
```

## Часть 3: Проверка работы

### Проверка сервера

```bash
# На VPS
curl http://localhost:3001/health

# Должен вернуть:
# {"status":"ok","timestamp":"2024-01-28T12:00:00.000Z"}
```

### Проверка через ngrok/домен

```bash
curl https://your-url/health
```

### Проверка логов

```bash
# Логи сервера
sudo journalctl -u file-storage -f

# Или прямые логи
tail -f /home/user/file-storage-server/logs/output.log
tail -f /home/user/file-storage-server/logs/error.log
```

### Проверка загрузки файлов

1. Откройте приложение в браузере
2. Войдите в аккаунт
3. Попробуйте загрузить файл
4. Проверьте, что файл появился на сервере:
```bash
ls -la /home/user/file-storage-server/uploads/
```

## Мониторинг и обслуживание

### Просмотр статуса сервиса

```bash
sudo systemctl status file-storage
```

### Перезапуск сервиса

```bash
sudo systemctl restart file-storage
```

### Обновление кода

```bash
cd /home/user/file-storage-server
git pull
npm install
sudo systemctl restart file-storage
```

### Резервное копирование

```bash
# Создание backup
cd /home/user/file-storage-server
tar -czf backup-$(date +%Y%m%d).tar.gz uploads/

# Перенос на другой сервер
scp backup-20240128.tar.gz user@backup-server:/backups/
```

### Мониторинг дискового пространства

```bash
df -h
du -sh /home/user/file-storage-server/uploads/
```

## Troubleshooting

### Сервер не запускается

```bash
# Проверьте логи
sudo journalctl -u file-storage -n 50

# Проверьте права
ls -la /home/user/file-storage-server

# Проверьте .env файл
cat /home/user/file-storage-server/.env
```

### Ошибка CORS

Убедитесь, что в CORS настройках сервера указан правильный origin фронтенда.

### Файлы не загружаются

1. Проверьте права на папку uploads:
```bash
chmod -R 755 /home/user/file-storage-server/uploads
```

2. Проверьте размер файла (макс 5GB)

3. Проверьте логи сервера

### ngrok session expired

Бесплатная версия ngrok имеет ограничения. Рекомендации:
- Используйте платную версию ngrok
- Или настройте nginx с доменом (более стабильное решение)

## Оптимизация производительности

### Использование PM2 (альтернатива systemd)

```bash
npm install -g pm2
cd /home/user/file-storage-server
pm2 start index.js --name file-storage
pm2 save
pm2 startup
```

Команды PM2:
```bash
pm2 list
pm2 logs file-storage
pm2 restart file-storage
pm2 stop file-storage
```

### Настройка логротate

```bash
sudo nano /etc/logrotate.d/file-storage
```

Содержимое:
```
/home/user/file-storage-server/logs/*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    create 0644 your-username your-username
    sharedscripts
}
```

## Безопасность

1. Регулярно обновляйте систему:
```bash
sudo apt update && sudo apt upgrade -y
```

2. Используйте только HTTPS
3. Не храните секретные ключи в публичном репозитории
4. Регулярно делайте backup
5. Мониторьте логи на предмет подозрительной активности
6. Используйте fail2ban для защиты от брутфорса SSH

## Контакты и поддержка

При возникновении проблем проверьте:
1. Логи сервера
2. Логи nginx (если используется)
3. Настройки CORS
4. Переменные окружения

Удачного деплоя!
