// Простой HTTP сервер для Acuma Client
const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 3000;

// MIME типы для различных файлов
const mimeTypes = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
    '.eot': 'application/vnd.ms-fontobject'
};

// Создание HTTP сервера
const server = http.createServer((req, res) => {
    // Парсим URL
    const parsedUrl = url.parse(req.url, true);
    let pathname = parsedUrl.pathname;
    
    // Если запрос к корню, отдаем index.html
    if (pathname === '/') {
        pathname = '/index.html';
    }
    
    // Определяем путь к файлу
    const filePath = path.join(__dirname, pathname);
    
    // Получаем расширение файла
    const ext = path.extname(filePath).toLowerCase();
    const contentType = mimeTypes[ext] || 'application/octet-stream';
    
    // Проверяем существование файла
    fs.access(filePath, fs.constants.F_OK, (err) => {
        if (err) {
            // Файл не найден
            res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>404 - Страница не найдена</title>
                    <style>
                        body { 
                            font-family: Arial, sans-serif; 
                            text-align: center; 
                            padding: 50px;
                            background: #0a0a0a;
                            color: white;
                        }
                        h1 { color: #ff6b6b; }
                        a { color: #4ecdc4; text-decoration: none; }
                        a:hover { text-decoration: underline; }
                    </style>
                </head>
                <body>
                    <h1>404 - Страница не найдена</h1>
                    <p>Запрашиваемая страница не существует.</p>
                    <a href="/">Вернуться на главную</a>
                </body>
                </html>
            `);
            return;
        }
        
        // Читаем и отдаем файл
        fs.readFile(filePath, (err, data) => {
            if (err) {
                res.writeHead(500, { 'Content-Type': 'text/html; charset=utf-8' });
                res.end(`
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <title>500 - Внутренняя ошибка сервера</title>
                        <style>
                            body { 
                                font-family: Arial, sans-serif; 
                                text-align: center; 
                                padding: 50px;
                                background: #0a0a0a;
                                color: white;
                            }
                            h1 { color: #ff6b6b; }
                            a { color: #4ecdc4; text-decoration: none; }
                            a:hover { text-decoration: underline; }
                        </style>
                    </head>
                    <body>
                        <h1>500 - Внутренняя ошибка сервера</h1>
                        <p>Произошла ошибка при загрузке файла.</p>
                        <a href="/">Вернуться на главную</a>
                    </body>
                    </html>
                `);
                return;
            }
            
            // Устанавливаем заголовки
            res.writeHead(200, { 
                'Content-Type': contentType + '; charset=utf-8',
                'Cache-Control': 'public, max-age=3600' // Кэширование на 1 час
            });
            
            // Отправляем файл
            res.end(data);
        });
    });
});

// Запуск сервера
server.listen(PORT, () => {
    console.log(`🎄 Acuma Client сервер запущен на порту ${PORT}`);
    console.log(`🌐 Откройте браузер и перейдите по адресу: http://localhost:${PORT}`);
    console.log(`👑 Админ панель доступна по адресу: http://localhost:${PORT}/admin.html`);
    console.log(`🔑 Данные администратора: adminAC / acumaclient123321`);
});

// Обработка ошибок сервера
server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`❌ Порт ${PORT} уже используется. Попробуйте другой порт:`);
        console.error(`   PORT=3001 node server.js`);
    } else {
        console.error('❌ Ошибка сервера:', err);
    }
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Остановка сервера...');
    server.close(() => {
        console.log('✅ Сервер остановлен');
        process.exit(0);
    });
});

process.on('SIGTERM', () => {
    console.log('\n🛑 Получен сигнал завершения...');
    server.close(() => {
        console.log('✅ Сервер остановлен');
        process.exit(0);
    });
});