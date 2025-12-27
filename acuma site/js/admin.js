// JavaScript для админ панели

// Проверка доступа администратора
document.addEventListener('DOMContentLoaded', function() {
    checkAdminAccess();
    initializeAdminPanel();
});

// Проверка прав администратора
function checkAdminAccess() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    if (!currentUser || currentUser.role !== 'admin') {
        alert('Доступ запрещен! Только для администраторов.');
        window.location.href = 'index.html';
        return;
    }
    
    // Обновляем имя администратора
    document.getElementById('adminUsername').textContent = currentUser.username;
}

// Инициализация админ панели
function initializeAdminPanel() {
    loadDashboardStats();
    loadRecentActivity();
    loadUsers();
    loadPayments();
    
    // Устанавливаем обработчики поиска
    setupSearchHandlers();
}

// Переключение между секциями
function showSection(sectionId) {
    // Скрываем все секции
    document.querySelectorAll('.admin-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Убираем активный класс с пунктов меню
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Показываем выбранную секцию
    document.getElementById(sectionId).classList.add('active');
    
    // Активируем пункт меню
    document.querySelector(`[onclick="showSection('${sectionId}')"]`).classList.add('active');
    
    // Загружаем данные для секции
    switch(sectionId) {
        case 'dashboard':
            loadDashboardStats();
            loadRecentActivity();
            break;
        case 'users':
            loadUsers();
            break;
        case 'payments':
            loadPayments();
            break;
    }
}

// Загрузка статистики для дашборда
function loadDashboardStats() {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const payments = JSON.parse(localStorage.getItem('payments') || '[]');
    
    // Общее количество пользователей
    document.getElementById('totalUsers').textContent = users.length;
    
    // Общий доход
    const totalRevenue = payments
        .filter(p => p.status === 'completed')
        .reduce((sum, p) => sum + p.amount, 0);
    document.getElementById('totalRevenue').textContent = totalRevenue + '₽';
    
    // Активные подписки
    const activeSubscriptions = users.filter(u => u.subscription && u.subscriptionActive).length;
    document.getElementById('activeSubscriptions').textContent = activeSubscriptions;
    
    // Платежи сегодня
    const today = new Date().toDateString();
    const todayPayments = payments.filter(p => 
        new Date(p.timestamp).toDateString() === today
    ).length;
    document.getElementById('todayPayments').textContent = todayPayments;
}

// Загрузка последней активности
function loadRecentActivity() {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const payments = JSON.parse(localStorage.getItem('payments') || '[]');
    const activityList = document.getElementById('activityList');
    
    const activities = [];
    
    // Добавляем регистрации пользователей
    users.slice(-5).forEach(user => {
        activities.push({
            type: 'registration',
            icon: '👤',
            title: 'Новая регистрация',
            description: `Пользователь ${user.username} зарегистрировался`,
            time: new Date(user.createdAt)
        });
    });
    
    // Добавляем платежи
    payments.slice(-5).forEach(payment => {
        const user = users.find(u => u.id === payment.userId);
        activities.push({
            type: 'payment',
            icon: '💰',
            title: 'Новый платеж',
            description: `${user ? user.username : 'Пользователь'} оплатил ${payment.plan.name} - ${payment.amount}₽`,
            time: new Date(payment.timestamp)
        });
    });
    
    // Сортируем по времени
    activities.sort((a, b) => b.time - a.time);
    
    // Отображаем активность
    activityList.innerHTML = activities.slice(0, 10).map(activity => `
        <div class="activity-item">
            <div class="activity-icon">${activity.icon}</div>
            <div class="activity-info">
                <h4>${activity.title}</h4>
                <p>${activity.description}</p>
            </div>
            <div class="activity-time">${formatTime(activity.time)}</div>
        </div>
    `).join('');
}

// Загрузка пользователей
function loadUsers() {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const tbody = document.getElementById('usersTableBody');
    
    tbody.innerHTML = users.map(user => `
        <tr>
            <td>${user.id}</td>
            <td>${user.username}</td>
            <td>${user.email}</td>
            <td>${user.subscription || 'Нет'}</td>
            <td>
                <span class="status-badge ${user.subscriptionActive ? 'status-active' : 'status-inactive'}">
                    ${user.subscriptionActive ? 'Активна' : 'Неактивна'}
                </span>
            </td>
            <td>${formatDate(user.createdAt)}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-action btn-edit" onclick="editUser(${user.id})">✏️</button>
                    <button class="btn-action btn-delete" onclick="deleteUser(${user.id})">🗑️</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Загрузка платежей
function loadPayments() {
    const payments = JSON.parse(localStorage.getItem('payments') || '[]');
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const tbody = document.getElementById('paymentsTableBody');
    
    tbody.innerHTML = payments.map(payment => {
        const user = users.find(u => u.id === payment.userId);
        return `
            <tr>
                <td>${payment.id}</td>
                <td>${user ? user.username : 'Неизвестен'}</td>
                <td>${payment.plan.name}</td>
                <td>${payment.amount}₽</td>
                <td>${getPaymentMethodName(payment.paymentMethod)}</td>
                <td>
                    <span class="status-badge status-${payment.status}">
                        ${getStatusName(payment.status)}
                    </span>
                </td>
                <td>${formatDate(payment.timestamp)}</td>
            </tr>
        `;
    }).join('');
}

// Настройка обработчиков поиска
function setupSearchHandlers() {
    const userSearch = document.getElementById('userSearch');
    if (userSearch) {
        userSearch.addEventListener('input', function() {
            filterUsers(this.value);
        });
    }
}

// Фильтрация пользователей
function filterUsers(searchTerm) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const filteredUsers = users.filter(user => 
        user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    const tbody = document.getElementById('usersTableBody');
    tbody.innerHTML = filteredUsers.map(user => `
        <tr>
            <td>${user.id}</td>
            <td>${user.username}</td>
            <td>${user.email}</td>
            <td>${user.subscription || 'Нет'}</td>
            <td>
                <span class="status-badge ${user.subscriptionActive ? 'status-active' : 'status-inactive'}">
                    ${user.subscriptionActive ? 'Активна' : 'Неактивна'}
                </span>
            </td>
            <td>${formatDate(user.createdAt)}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-action btn-edit" onclick="editUser(${user.id})">✏️</button>
                    <button class="btn-action btn-delete" onclick="deleteUser(${user.id})">🗑️</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Фильтрация платежей
function filterPayments() {
    const dateFrom = document.getElementById('dateFrom').value;
    const dateTo = document.getElementById('dateTo').value;
    const status = document.getElementById('paymentStatus').value;
    
    let payments = JSON.parse(localStorage.getItem('payments') || '[]');
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Фильтрация по дате
    if (dateFrom) {
        payments = payments.filter(p => new Date(p.timestamp) >= new Date(dateFrom));
    }
    if (dateTo) {
        payments = payments.filter(p => new Date(p.timestamp) <= new Date(dateTo));
    }
    
    // Фильтрация по статусу
    if (status) {
        payments = payments.filter(p => p.status === status);
    }
    
    const tbody = document.getElementById('paymentsTableBody');
    tbody.innerHTML = payments.map(payment => {
        const user = users.find(u => u.id === payment.userId);
        return `
            <tr>
                <td>${payment.id}</td>
                <td>${user ? user.username : 'Неизвестен'}</td>
                <td>${payment.plan.name}</td>
                <td>${payment.amount}₽</td>
                <td>${getPaymentMethodName(payment.paymentMethod)}</td>
                <td>
                    <span class="status-badge status-${payment.status}">
                        ${getStatusName(payment.status)}
                    </span>
                </td>
                <td>${formatDate(payment.timestamp)}</td>
            </tr>
        `;
    }).join('');
}

// Редактирование пользователя
function editUser(userId) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.id === userId);
    
    if (!user) return;
    
    const newSubscription = prompt('Введите новую подписку (month/3months/6months/lifetime):', user.subscription || '');
    if (newSubscription !== null) {
        user.subscription = newSubscription;
        user.subscriptionActive = newSubscription !== '';
        
        // Сохраняем изменения
        localStorage.setItem('users', JSON.stringify(users));
        
        // Обновляем текущего пользователя если это он
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        if (currentUser && currentUser.id === userId) {
            currentUser.subscription = newSubscription;
            currentUser.subscriptionActive = newSubscription !== '';
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
        }
        
        loadUsers();
        loadDashboardStats();
        showNotification('Пользователь обновлен', 'success');
    }
}

// Удаление пользователя
function deleteUser(userId) {
    if (!confirm('Вы уверены, что хотите удалить этого пользователя?')) {
        return;
    }
    
    let users = JSON.parse(localStorage.getItem('users') || '[]');
    users = users.filter(u => u.id !== userId);
    localStorage.setItem('users', JSON.stringify(users));
    
    loadUsers();
    loadDashboardStats();
    showNotification('Пользователь удален', 'success');
}

// Обновление пользователей
function refreshUsers() {
    loadUsers();
    showNotification('Список пользователей обновлен', 'info');
}

// Обновление цен
function updatePrices() {
    const prices = {
        month: parseInt(document.getElementById('priceMonth').value),
        '3months': parseInt(document.getElementById('price3Months').value),
        '6months': parseInt(document.getElementById('price6Months').value),
        lifetime: parseInt(document.getElementById('priceLifetime').value)
    };
    
    localStorage.setItem('pricing', JSON.stringify(prices));
    showNotification('Цены обновлены', 'success');
}

// Обновление системных настроек
function updateSystemSettings() {
    const settings = {
        clientVersion: document.getElementById('clientVersion').value,
        downloadUrl: document.getElementById('downloadUrl').value
    };
    
    localStorage.setItem('systemSettings', JSON.stringify(settings));
    showNotification('Настройки сохранены', 'success');
}

// Выход из админ панели
function adminLogout() {
    if (confirm('Вы уверены, что хотите выйти из админ панели?')) {
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }
}

// Вспомогательные функции
function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('ru-RU', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatTime(date) {
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days} дн. назад`;
    if (hours > 0) return `${hours} ч. назад`;
    if (minutes > 0) return `${minutes} мин. назад`;
    return 'Только что';
}

function getPaymentMethodName(method) {
    const names = {
        'sberbank': 'Сбербанк',
        'tinkoff': 'Тинькофф',
        'alfabank': 'Альфа-Банк',
        'yoomoney': 'ЮMoney',
        'qiwi': 'QIWI',
        'card': 'Банковская карта'
    };
    return names[method] || method;
}

function getStatusName(status) {
    const names = {
        'completed': 'Завершен',
        'pending': 'В обработке',
        'failed': 'Ошибка'
    };
    return names[status] || status;
}

// Функция для отображения уведомлений (если не загружена из main.js)
if (typeof showNotification === 'undefined') {
    function showNotification(message, type = 'info') {
        console.log(`${type.toUpperCase()}: ${message}`);
        
        // Создаем простое уведомление
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#228b22' : type === 'error' ? '#c41e3a' : '#45b7d1'};
            color: white;
            padding: 1rem 2rem;
            border-radius: 10px;
            z-index: 9999;
            animation: slideIn 0.3s ease-out;
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

console.log('Admin.js загружен успешно!');