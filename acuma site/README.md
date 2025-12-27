# 🎄 Acuma Client - Официальный сайт

Современный веб-сайт для чит-клиента Minecraft с новогодним дизайном, системой оплаты и админ-панелью.

## ✨ Особенности

- 🎨 **Новогодний дизайн** с анимациями снежинок и шейдерными эффектами
- 💳 **Система оплаты** с поддержкой российских платежных систем
- 👑 **Админ-панель** для управления пользователями и платежами
- 🔐 **Защита отботов** с помощью Cloudflare Turnstile
- 📱 **Адаптивный дизайн** для всех устройств
- ⚡ **Быстрая загрузка** и оптимизированная производительность

## 🚀 Быстрый старт

### Локальный запуск

1. **Скачайте проект**
   ```bash
   # Если у вас есть git
   git clone https://github.com/acuma-client/website.git
   cd website
   
   # Или просто скачайте и распакуйте архив
   ```

2. **Запустите сервер**
   ```bash
   # С помощью Node.js (рекомендуется)
   node server.js
   
   # Или с помощью Python (альтернатива)
   python -m http.server 3000
   
   # Или с помощью PHP (альтернатива)
   php -S localhost:3000
   ```

3. **Откройте браузер**
   - Основной сайт: http://localhost:3000
   - Админ-панель: http://localhost:3000/admin.html

### Данные администратора

- **Логин:** `adminAC`
- **Пароль:** `acumaclient123321`

## 🌐 Развертывание на хостинге

### Обычный веб-хостинг

1. Загрузите все файлы на ваш хостинг
2. Убедитесь, что `index.html` находится в корневой папке
3. Настройте домен для указания на папку с файлами

### VPS/Dedicated сервер

1. **Установите Node.js**
   ```bash
   # Ubuntu/Debian
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   
   # CentOS/RHEL
   curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
   sudo yum install -y nodejs
   ```

2. **Загрузите файлы**
   ```bash
   git clone https://github.com/acuma-client/website.git
   cd website
   ```

3. **Запустите сервер**
   ```bash
   # Обычный запуск
   node server.js
   
   # Запуск в фоне с PM2 (рекомендуется)
   npm install -g pm2
   pm2 start server.js --name "acuma-website"
   pm2 startup
   pm2 save
   ```

4. **Настройте Nginx (опционально)**
   ```nginx
   server {
       listen 80;
       server_name yourdomain.com;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

### Heroku

1. **Создайте приложение**
   ```bash
   heroku create acuma-client-website
   ```

2. **Деплой**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push heroku main
   ```

### Vercel

1. **Установите Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Деплой**
   ```bash
   vercel --prod
   ```

## 💰 Настройка платежей

### Реквизиты получателя

В файле `payment.html` и `js/payment.js` указан номер карты получателя:
- **Номер карты:** `2202206214785987`
- **Банк:** Сбербанк России

### Интеграция с реальными платежными системами

Для подключения реальных платежных API замените функцию `processRealPayment()` в `js/payment.js`:

```javascript
// Пример для ЮMoney
async function processRealPayment(paymentData) {
    const response = await fetch('https://yoomoney.ru/api/request-payment', {
        method: 'POST',
        headers: {
            'Authorization': 'Bearer YOUR_TOKEN',
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
            receiver: 'YOUR_WALLET',
            'quickpay-form': 'shop',
            targets: `Acuma Client - ${paymentData.plan.name}`,
            'sum': paymentData.amount,
            'need-fio': false,
            'need-email': true,
            'need-phone': false,
            'need-address': false
        })
    });
    
    return await response.json();
}
```

## 🎯 Тарифные планы

- **Месяц:** 110₽
- **3 месяца:** 240₽ (скидка 27%)
- **Полгода:** 360₽ (скидка 45%)
- **Навсегда:** 420₽ (скидка 68%)

Цены можно изменить в админ-панели или в коде.

## 🔧 Структура проекта

```
acuma-client-website/
├── index.html              # Главная страница
├── payment.html            # Страница оплаты
├── admin.html              # Админ-панель
├── server.js               # HTTP сервер
├── package.json            # Настройки Node.js
├── css/
│   ├── style.css           # Основные стили
│   ├── effects.css         # Новогодние эффекты
│   ├── payment.css         # Стили оплаты
│   └── admin.css           # Стили админки
├── js/
│   ├── main.js             # Основная логика
│   ├── payment.js          # Логика оплаты
│   └── admin.js            # Логика админки
├── images/
│   └── placeholder.txt     # Инструкции по изображениям
└── README.md               # Документация
```

## 🛡️ Безопасность

- Защита от XSS атак
- Валидация всех пользовательских данных
- Cloudflare Turnstile для защиты отботов
- Безопасное хранение данных в localStorage
- HTTPS рекомендуется для продакшена

## 🎨 Кастомизация

### Изменение цветов

В файле `css/style.css` измените CSS переменные:

```css
:root {
    --primary-color: #ff6b6b;
    --secondary-color: #4ecdc4;
    --christmas-red: #c41e3a;
    --christmas-green: #228b22;
    --christmas-gold: #ffd700;
}
```

### Добавление новых функций

1. Добавьте HTML разметку
2. Создайте CSS стили
3. Добавьте JavaScript логику
4. Обновите админ-панель при необходимости

## 📞 Поддержка

- **Email:** support@acumaclient.ru
- **Telegram:** @acumaclient
- **Discord:** AcumaClient#1234

## 📄 Лицензия

MIT License - используйте свободно для коммерческих и некоммерческих проектов.

## 🎁 Дополнительные возможности

- Система рефералов
- Многоязычность
- Интеграция с Discord
- API для мобильного приложения
- Система отзывов
- Блог/новости
- Форум сообщества

---

**Создано с ❤️ для сообщества Minecraft**