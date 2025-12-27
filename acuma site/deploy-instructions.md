# 🚀 Инструкции по развертыванию Acuma Client

## 🌐 Быстрое развертывание (1 клик)

### 1. Vercel (Рекомендуется - БЕСПЛАТНО)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/acuma-client)

**Шаги:**
1. Нажмите кнопку "Deploy with Vercel"
2. Подключите GitHub аккаунт
3. Загрузите код в новый репозиторий
4. Vercel автоматически развернет сайт
5. Получите ссылку типа: `https://acuma-client-xxx.vercel.app`

### 2. Netlify (БЕСПЛАТНО)
[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/yourusername/acuma-client)

**Шаги:**
1. Нажмите "Deploy to Netlify"
2. Подключите GitHub
3. Сайт развернется автоматически
4. Получите ссылку типа: `https://acuma-client-xxx.netlify.app`

### 3. Heroku (БЕСПЛАТНО с ограничениями)
[![Deploy to Heroku](https://www.herokucdn.com/deploy/button.svg)](https://heroku.com/deploy?template=https://github.com/yourusername/acuma-client)

**Шаги:**
1. Нажмите "Deploy to Heroku"
2. Создайте аккаунт Heroku
3. Введите название приложения
4. Нажмите "Deploy app"
5. Получите ссылку типа: `https://your-app-name.herokuapp.com`

### 4. Railway (БЕСПЛАТНО)
[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/new/template/acuma-client)

**Шаги:**
1. Нажмите "Deploy on Railway"
2. Подключите GitHub
3. Выберите репозиторий
4. Railway развернет автоматически
5. Получите ссылку типа: `https://acuma-client-production.up.railway.app`

### 5. Render (БЕСПЛАТНО)
[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/yourusername/acuma-client)

## 🐳 Docker развертывание

### Быстрый запуск с Docker
```bash
# Клонируйте репозиторий
git clone https://github.com/yourusername/acuma-client.git
cd acuma-client

# Запустите с Docker Compose
docker-compose up -d

# Сайт будет доступен на http://localhost:3000
```

### Ручная сборка Docker
```bash
# Соберите образ
docker build -t acuma-client .

# Запустите контейнер
docker run -d -p 3000:3000 --name acuma-site acuma-client

# Проверьте статус
docker ps
```

## 🔧 Ручное развертывание на VPS

### Ubuntu/Debian
```bash
# Обновите систему
sudo apt update && sudo apt upgrade -y

# Установите Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Клонируйте проект
git clone https://github.com/yourusername/acuma-client.git
cd acuma-client

# Установите PM2 для управления процессами
sudo npm install -g pm2

# Запустите сайт
pm2 start server.js --name "acuma-client"

# Настройте автозапуск
pm2 startup
pm2 save

# Установите Nginx (опционально)
sudo apt install nginx

# Настройте Nginx
sudo nano /etc/nginx/sites-available/acuma-client
```

### Конфигурация Nginx
```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Активируйте конфигурацию
sudo ln -s /etc/nginx/sites-available/acuma-client /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# Установите SSL с Let's Encrypt
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

## 🌍 Настройка домена

### Cloudflare (Рекомендуется)
1. Зарегистрируйтесь на Cloudflare
2. Добавьте ваш домен
3. Измените DNS серверы у регистратора
4. Добавьте A-запись: `@` → IP вашего сервера
5. Добавьте CNAME: `www` → `yourdomain.com`
6. Включите SSL/TLS

### Обычные DNS настройки
```
Тип    Имя    Значение
A      @      IP_АДРЕС_СЕРВЕРА
A      www    IP_АДРЕС_СЕРВЕРА
```

## 📊 Мониторинг и аналитика

### Google Analytics
Добавьте в `index.html` перед `</head>`:
```html
<!-- Google Analytics -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

### Yandex.Metrica
```html
<!-- Yandex.Metrica -->
<script type="text/javascript">
   (function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
   m[i].l=1*new Date();k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})
   (window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");

   ym(COUNTER_ID, "init", {
        clickmap:true,
        trackLinks:true,
        accurateTrackBounce:true
   });
</script>
```

## 🔒 Безопасность

### SSL сертификат
- **Let's Encrypt** (бесплатно)
- **Cloudflare SSL** (бесплатно)
- **Платные сертификаты**

### Firewall настройки
```bash
# UFW (Ubuntu)
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable

# Fail2ban для защиты от брутфорса
sudo apt install fail2ban
```

## 📈 Оптимизация производительности

### Сжатие файлов
```nginx
# В конфигурации Nginx
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;
```

### Кэширование
```nginx
# Статические файлы
location ~* \.(jpg|jpeg|png|gif|ico|css|js)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

## 🎯 После развертывания

1. **Проверьте работу сайта**
2. **Войдите в админ-панель:** `/admin.html`
   - Логин: `adminAC`
   - Пароль: `acumaclient123321`
3. **Настройте реальные платежи**
4. **Добавьте изображения в папку `/images/`**
5. **Настройте мониторинг**

## 🆘 Поддержка

Если возникли проблемы:
1. Проверьте логи: `pm2 logs acuma-client`
2. Перезапустите: `pm2 restart acuma-client`
3. Проверьте порты: `netstat -tlnp | grep :3000`

---

**🎄 Ваш сайт Acuma Client готов к работе!**