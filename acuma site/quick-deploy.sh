#!/bin/bash

# 🎄 Скрипт быстрого развертывания Acuma Client
# Автор: Acuma Client Development Team

echo "🎄 Добро пожаловать в установщик Acuma Client!"
echo "================================================"

# Проверка операционной системы
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    OS="linux"
elif [[ "$OSTYPE" == "darwin"* ]]; then
    OS="macos"
elif [[ "$OSTYPE" == "msys" || "$OSTYPE" == "cygwin" ]]; then
    OS="windows"
else
    echo "❌ Неподдерживаемая операционная система: $OSTYPE"
    exit 1
fi

echo "🖥️  Обнаружена ОС: $OS"

# Функция проверки команды
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Проверка и установка Node.js
check_nodejs() {
    if command_exists node; then
        NODE_VERSION=$(node --version)
        echo "✅ Node.js уже установлен: $NODE_VERSION"
    else
        echo "📦 Устанавливаем Node.js..."
        
        if [[ "$OS" == "linux" ]]; then
            # Ubuntu/Debian
            if command_exists apt; then
                curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
                sudo apt-get install -y nodejs
            # CentOS/RHEL
            elif command_exists yum; then
                curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
                sudo yum install -y nodejs
            else
                echo "❌ Не удалось определить пакетный менеджер"
                exit 1
            fi
        elif [[ "$OS" == "macos" ]]; then
            if command_exists brew; then
                brew install node
            else
                echo "❌ Установите Homebrew: https://brew.sh/"
                exit 1
            fi
        fi
    fi
}

# Проверка и установка Git
check_git() {
    if command_exists git; then
        echo "✅ Git уже установлен"
    else
        echo "📦 Устанавливаем Git..."
        
        if [[ "$OS" == "linux" ]]; then
            if command_exists apt; then
                sudo apt update && sudo apt install -y git
            elif command_exists yum; then
                sudo yum install -y git
            fi
        elif [[ "$OS" == "macos" ]]; then
            if command_exists brew; then
                brew install git
            else
                xcode-select --install
            fi
        fi
    fi
}

# Установка PM2
install_pm2() {
    if command_exists pm2; then
        echo "✅ PM2 уже установлен"
    else
        echo "📦 Устанавливаем PM2..."
        sudo npm install -g pm2
    fi
}

# Клонирование репозитория
clone_repository() {
    echo "📥 Скачиваем Acuma Client..."
    
    if [ -d "acuma-client" ]; then
        echo "📁 Папка acuma-client уже существует"
        read -p "Удалить и скачать заново? (y/n): " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            rm -rf acuma-client
        else
            cd acuma-client
            return
        fi
    fi
    
    # Здесь должна быть ссылка на ваш реальный репозиторий
    git clone https://github.com/yourusername/acuma-client.git
    cd acuma-client
}

# Установка зависимостей
install_dependencies() {
    echo "📦 Устанавливаем зависимости..."
    npm install
}

# Запуск сервера
start_server() {
    echo "🚀 Запускаем сервер..."
    
    # Останавливаем предыдущий процесс если есть
    pm2 delete acuma-client 2>/dev/null || true
    
    # Запускаем новый процесс
    pm2 start server.js --name "acuma-client"
    
    # Настраиваем автозапуск
    pm2 startup
    pm2 save
    
    echo "✅ Сервер запущен!"
    echo "🌐 Сайт доступен по адресу: http://localhost:3000"
    echo "👑 Админ-панель: http://localhost:3000/admin.html"
    echo "🔑 Логин админа: adminAC"
    echo "🔑 Пароль админа: acumaclient123321"
}

# Настройка Nginx (опционально)
setup_nginx() {
    read -p "🔧 Настроить Nginx? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        if command_exists nginx; then
            echo "✅ Nginx уже установлен"
        else
            echo "📦 Устанавливаем Nginx..."
            if [[ "$OS" == "linux" ]]; then
                if command_exists apt; then
                    sudo apt install -y nginx
                elif command_exists yum; then
                    sudo yum install -y nginx
                fi
            fi
        fi
        
        read -p "🌐 Введите ваш домен (например: acumaclient.ru): " DOMAIN
        
        # Создаем конфигурацию Nginx
        sudo tee /etc/nginx/sites-available/acuma-client > /dev/null <<EOF
server {
    listen 80;
    server_name $DOMAIN www.$DOMAIN;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }
}
EOF
        
        # Активируем конфигурацию
        sudo ln -sf /etc/nginx/sites-available/acuma-client /etc/nginx/sites-enabled/
        sudo nginx -t && sudo systemctl restart nginx
        
        echo "✅ Nginx настроен для домена: $DOMAIN"
        
        # Предлагаем установить SSL
        read -p "🔒 Установить SSL сертификат? (y/n): " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            if command_exists certbot; then
                echo "✅ Certbot уже установлен"
            else
                echo "📦 Устанавливаем Certbot..."
                if command_exists apt; then
                    sudo apt install -y certbot python3-certbot-nginx
                elif command_exists yum; then
                    sudo yum install -y certbot python3-certbot-nginx
                fi
            fi
            
            sudo certbot --nginx -d $DOMAIN -d www.$DOMAIN
            echo "✅ SSL сертификат установлен!"
        fi
    fi
}

# Настройка файрвола
setup_firewall() {
    read -p "🛡️  Настроить файрвол? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        if command_exists ufw; then
            sudo ufw allow ssh
            sudo ufw allow 80
            sudo ufw allow 443
            sudo ufw --force enable
            echo "✅ Файрвол настроен"
        else
            echo "⚠️  UFW не найден, пропускаем настройку файрвола"
        fi
    fi
}

# Показать статус
show_status() {
    echo ""
    echo "🎉 Установка завершена!"
    echo "========================"
    echo "📊 Статус сервера:"
    pm2 status
    echo ""
    echo "🌐 Ваш сайт доступен по адресам:"
    echo "   • http://localhost:3000"
    if [ ! -z "$DOMAIN" ]; then
        echo "   • http://$DOMAIN"
        echo "   • https://$DOMAIN (если SSL установлен)"
    fi
    echo ""
    echo "👑 Админ-панель:"
    echo "   • Адрес: /admin.html"
    echo "   • Логин: adminAC"
    echo "   • Пароль: acumaclient123321"
    echo ""
    echo "🔧 Полезные команды:"
    echo "   • pm2 status          - статус сервера"
    echo "   • pm2 restart acuma-client - перезапуск"
    echo "   • pm2 logs acuma-client    - логи"
    echo "   • pm2 stop acuma-client    - остановка"
    echo ""
    echo "🎄 Удачи с Acuma Client!"
}

# Основная функция
main() {
    echo "🔍 Проверяем систему..."
    
    # Проверяем права root для некоторых операций
    if [[ $EUID -eq 0 ]]; then
        echo "⚠️  Не запускайте скрипт от root!"
        echo "   Используйте обычного пользователя с sudo правами"
        exit 1
    fi
    
    # Проверяем sudo
    if ! sudo -n true 2>/dev/null; then
        echo "🔐 Для установки потребуются sudo права"
        sudo -v
    fi
    
    # Выполняем установку
    check_nodejs
    check_git
    install_pm2
    clone_repository
    install_dependencies
    start_server
    setup_nginx
    setup_firewall
    show_status
}

# Обработка ошибок
set -e
trap 'echo "❌ Произошла ошибка на строке $LINENO"' ERR

# Запуск
main "$@"