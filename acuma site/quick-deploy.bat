@echo off
chcp 65001 >nul
title Acuma Client - Быстрая установка

echo.
echo 🎄 Добро пожаловать в установщик Acuma Client!
echo ================================================
echo.

:: Проверка прав администратора
net session >nul 2>&1
if %errorLevel% == 0 (
    echo ✅ Права администратора подтверждены
) else (
    echo ❌ Требуются права администратора!
    echo    Запустите командную строку от имени администратора
    pause
    exit /b 1
)

:: Проверка Node.js
echo 🔍 Проверяем Node.js...
node --version >nul 2>&1
if %errorLevel% == 0 (
    for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
    echo ✅ Node.js уже установлен: %NODE_VERSION%
) else (
    echo 📦 Node.js не найден!
    echo    Скачайте и установите Node.js с https://nodejs.org/
    echo    Выберите LTS версию для Windows
    pause
    start https://nodejs.org/
    exit /b 1
)

:: Проверка Git
echo 🔍 Проверяем Git...
git --version >nul 2>&1
if %errorLevel% == 0 (
    echo ✅ Git уже установлен
) else (
    echo 📦 Git не найден!
    echo    Скачайте и установите Git с https://git-scm.com/
    pause
    start https://git-scm.com/download/win
    exit /b 1
)

:: Установка PM2
echo 📦 Устанавливаем PM2...
npm list -g pm2 >nul 2>&1
if %errorLevel% == 0 (
    echo ✅ PM2 уже установлен
) else (
    npm install -g pm2
    if %errorLevel% == 0 (
        echo ✅ PM2 установлен успешно
    ) else (
        echo ❌ Ошибка установки PM2
        pause
        exit /b 1
    )
)

:: Клонирование репозитория
echo 📥 Скачиваем Acuma Client...
if exist "acuma-client" (
    echo 📁 Папка acuma-client уже существует
    set /p "choice=Удалить и скачать заново? (y/n): "
    if /i "%choice%"=="y" (
        rmdir /s /q acuma-client
    ) else (
        cd acuma-client
        goto :install_deps
    )
)

:: Здесь должна быть ссылка на ваш реальный репозиторий
git clone https://github.com/yourusername/acuma-client.git
if %errorLevel% == 0 (
    echo ✅ Репозиторий скачан успешно
    cd acuma-client
) else (
    echo ❌ Ошибка скачивания репозитория
    echo    Проверьте подключение к интернету
    pause
    exit /b 1
)

:install_deps
:: Установка зависимостей
echo 📦 Устанавливаем зависимости...
npm install
if %errorLevel% == 0 (
    echo ✅ Зависимости установлены
) else (
    echo ❌ Ошибка установки зависимостей
    pause
    exit /b 1
)

:: Запуск сервера
echo 🚀 Запускаем сервер...

:: Останавливаем предыдущий процесс если есть
pm2 delete acuma-client >nul 2>&1

:: Запускаем новый процесс
pm2 start server.js --name "acuma-client"
if %errorLevel% == 0 (
    echo ✅ Сервер запущен успешно!
) else (
    echo ❌ Ошибка запуска сервера
    pause
    exit /b 1
)

:: Настройка автозапуска
pm2 startup
pm2 save

:: Открытие браузера
echo 🌐 Открываем сайт в браузере...
timeout /t 3 /nobreak >nul
start http://localhost:3000

:: Показать информацию
echo.
echo 🎉 Установка завершена!
echo ========================
echo.
echo 🌐 Ваш сайт доступен по адресу:
echo    http://localhost:3000
echo.
echo 👑 Админ-панель:
echo    http://localhost:3000/admin.html
echo    Логин: adminAC
echo    Пароль: acumaclient123321
echo.
echo 🔧 Полезные команды:
echo    pm2 status          - статус сервера
echo    pm2 restart acuma-client - перезапуск
echo    pm2 logs acuma-client    - логи
echo    pm2 stop acuma-client    - остановка
echo.
echo 📊 Текущий статус:
pm2 status

echo.
echo 🎄 Удачи с Acuma Client!
echo.

:: Предложение настроить файрвол Windows
set /p "firewall=Настроить Windows Firewall? (y/n): "
if /i "%firewall%"=="y" (
    echo 🛡️ Настраиваем Windows Firewall...
    netsh advfirewall firewall add rule name="Acuma Client HTTP" dir=in action=allow protocol=TCP localport=3000
    netsh advfirewall firewall add rule name="Acuma Client HTTP" dir=out action=allow protocol=TCP localport=3000
    echo ✅ Правила файрвола добавлены
)

echo.
echo Нажмите любую клавишу для выхода...
pause >nul