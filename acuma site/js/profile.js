// JavaScript для страницы профиля

let currentUser = null;

// Инициализация страницы профиля
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM загружен, начинаем инициализацию профиля...');
    try {
        initializeProfilePage();
    } catch (error) {
        console.error('Ошибка при инициализации профиля:', error);
        showNotification('Ошибка загрузки профиля: ' + error.message, 'error');
    }
});

// Инициализация страницы профиля
function initializeProfilePage() {
    console.log('Инициализация страницы профиля...');
    
    // Проверяем авторизацию
    if (!checkProfileAuth()) {
        return; // Если не авторизован, функция сама перенаправит
    }
    
    // Загружаем данные профиля
    loadProfileData();
    
    // Инициализируем обработчики событий
    initializeProfileEventListeners();
    
    // Загружаем админские данные если нужно
    if (currentUser && currentUser.role === 'admin') {
        loadAdminData();
    }
    
    console.log('Инициализация профиля завершена успешно');
}

// Проверка авторизации
function checkProfileAuth() {
    const savedUser = localStorage.getItem('currentUser');
    if (!savedUser) {
        console.log('Пользователь не авторизован, перенаправление на главную');
        showNotification('Необходимо войти в систему', 'error');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
        return false;
    }
    
    try {
        currentUser = JSON.parse(savedUser);
        console.log('Пользователь загружен:', currentUser.username, 'Роль:', currentUser.role);
        return true;
    } catch (error) {
        console.error('Ошибка парсинга данных пользователя:', error);
        localStorage.removeItem('currentUser');
        showNotification('Ошибка данных пользователя, необходимо войти заново', 'error');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
        return false;
    }
}

// Загрузка данных профиля
function loadProfileData() {
    if (!currentUser) {
        console.error('Нет данных пользователя для загрузки профиля');
        return;
    }
    
    console.log('Загрузка данных профиля для:', currentUser.username);
    console.log('Данные пользователя:', currentUser);
    
    // Заголовок профиля
    const initials = currentUser.username.substring(0, 2).toUpperCase();
    const avatarElement = document.getElementById('avatarInitials');
    const usernameElement = document.getElementById('profilePageUsername');
    
    if (avatarElement) avatarElement.textContent = initials;
    if (usernameElement) usernameElement.textContent = currentUser.username;
    // Роль пользователя
    const roleElement = document.getElementById('profilePageRole');
    if (roleElement) {
        if (currentUser.role === 'admin') {
            roleElement.textContent = '👑 Администратор';
            roleElement.style.color = 'var(--red-accent)';
            
            // Показываем админскую вкладку
            const adminTab = document.getElementById('adminTab');
            if (adminTab) adminTab.style.display = 'block';
        } else {
            roleElement.textContent = '👤 Пользователь';
        }
    }
    
    // Статус
    const statusElement = document.getElementById('profilePageStatus');
    console.log('Элемент статуса найден:', !!statusElement);
    
    if (statusElement) {
        const statusText = statusElement.querySelector('.status-text');
        const statusIndicator = statusElement.querySelector('.status-indicator');
        
        console.log('Элементы статуса найдены:', {
            statusText: !!statusText,
            statusIndicator: !!statusIndicator,
            subscriptionActive: currentUser.subscriptionActive
        });
        
        if (statusText && statusIndicator) {
            if (currentUser.subscriptionActive) {
                statusText.textContent = 'Подписка активна';
                statusIndicator.style.background = '#4caf50';
                console.log('Статус установлен: Подписка активна');
            } else {
                statusText.textContent = 'Нет активной подписки';
                statusIndicator.style.background = '#f44336';
                console.log('Статус установлен: Нет активной подписки');
            }
        } else {
            console.error('Не найдены элементы статуса:', {
                statusText: statusText,
                statusIndicator: statusIndicator
            });
        }
    } else {
        console.error('Элемент profilePageStatus не найден');
    }
    
    // Боковая панель
    const sidebarUsername = document.getElementById('sidebarUsername');
    const sidebarHwid = document.getElementById('sidebarHwid');
    
    if (sidebarUsername) sidebarUsername.textContent = currentUser.username;
    if (sidebarHwid) sidebarHwid.textContent = currentUser.hwid || 'Не установлен';
    
    // Дата подписки
    const sidebarSubscription = document.getElementById('sidebarSubscription');
    if (sidebarSubscription) {
        if (currentUser.subscriptionExpiry) {
            const expiryDate = new Date(currentUser.subscriptionExpiry);
            sidebarSubscription.textContent = expiryDate.toLocaleDateString('ru-RU');
        } else {
            sidebarSubscription.textContent = 'Нет подписки';
        }
    }
    
    // Дата регистрации
    const sidebarRegistration = document.getElementById('sidebarRegistration');
    if (sidebarRegistration) {
        if (currentUser.createdAt) {
            const regDate = new Date(currentUser.createdAt);
            sidebarRegistration.textContent = regDate.toLocaleDateString('ru-RU');
        }
    }
    
    // Карточка подписки
    loadSubscriptionCard();
    
    // Настройки
    loadUserSettings();
    
    // Безопасность
    const securityHwid = document.getElementById('securityHwid');
    if (securityHwid) {
        securityHwid.textContent = currentUser.hwid || 'Не установлен';
    }
    
    console.log('Данные профиля загружены успешно');
    
    // Принудительно обновляем статус через небольшую задержку
    setTimeout(() => {
        updateProfileStatus();
    }, 100);
}

// Функция для обновления статуса профиля
function updateProfileStatus() {
    if (!currentUser) return;
    
    console.log('Принудительное обновление статуса...');
    
    const statusElement = document.getElementById('profilePageStatus');
    if (statusElement) {
        const statusText = statusElement.querySelector('.status-text');
        const statusIndicator = statusElement.querySelector('.status-indicator');
        
        if (statusText && statusIndicator) {
            if (currentUser.subscriptionActive) {
                statusText.textContent = 'Подписка активна';
                statusIndicator.style.background = '#4caf50';
                statusIndicator.classList.add('active');
            } else {
                statusText.textContent = 'Нет активной подписки';
                statusIndicator.style.background = '#f44336';
                statusIndicator.classList.remove('active');
            }
            console.log('Статус обновлен успешно');
        }
    }
}

// Загрузка карточки подписки
function loadSubscriptionCard() {
    const subscriptionType = document.getElementById('subscriptionType');
    const subscriptionExpires = document.getElementById('subscriptionExpires');
    const progressFill = document.getElementById('subscriptionProgress');
    const progressText = document.getElementById('progressText');
    
    // Проверяем наличие элементов
    if (!subscriptionType || !subscriptionExpires || !progressFill || !progressText) {
        console.warn('Некоторые элементы карточки подписки не найдены');
        return;
    }
    
    if (currentUser.subscription && currentUser.subscriptionActive) {
        const planName = getPlanName(currentUser.subscription);
        subscriptionType.textContent = planName;
        
        if (currentUser.subscriptionExpiry) {
            const expiryDate = new Date(currentUser.subscriptionExpiry);
            const now = new Date();
            const daysLeft = Math.ceil((expiryDate - now) / (1000 * 60 * 60 * 24));
            
            if (currentUser.subscription === 'lifetime') {
                subscriptionExpires.textContent = 'Навсегда';
                progressFill.style.width = '100%';
                progressText.textContent = '∞';
            } else {
                subscriptionExpires.textContent = `Осталось ${daysLeft} дней`;
                
                // Вычисляем прогресс (примерно)
                let totalDays = 30; // По умолчанию месяц
                if (currentUser.subscription === '3months') totalDays = 90;
                if (currentUser.subscription === '6months') totalDays = 180;
                
                const progress = Math.max(0, Math.min(100, (daysLeft / totalDays) * 100));
                progressFill.style.width = progress + '%';
                progressText.textContent = Math.round(progress) + '%';
            }
        }
    } else {
        subscriptionType.textContent = 'Нет подписки';
        subscriptionExpires.textContent = 'Приобретите подписку';
        progressFill.style.width = '0%';
        progressText.textContent = '0%';
    }
}

// Загрузка настроек пользователя
function loadUserSettings() {
    // Загружаем сохраненные настройки
    const settings = JSON.parse(localStorage.getItem('userSettings_' + currentUser.id) || '{}');
    
    const displayNameInput = document.getElementById('displayName');
    const emailInput = document.getElementById('notificationEmail');
    const autoUpdatesInput = document.getElementById('autoUpdates');
    const notificationsInput = document.getElementById('notifications');
    
    if (displayNameInput && settings.displayName) {
        displayNameInput.value = settings.displayName;
    }
    
    if (emailInput && settings.notificationEmail) {
        emailInput.value = settings.notificationEmail;
    }
    
    if (autoUpdatesInput) {
        autoUpdatesInput.checked = settings.autoUpdates !== false;
    }
    
    if (notificationsInput) {
        notificationsInput.checked = settings.notifications !== false;
    }
}

// Инициализация обработчиков событий
function initializeProfileEventListeners() {
    // Форма смены пароля
    const changePasswordForm = document.getElementById('changePasswordForm');
    if (changePasswordForm) {
        changePasswordForm.addEventListener('submit', handleChangePassword);
    }
    
    // Проверка силы пароля
    const newPasswordInput = document.getElementById('newPassword');
    if (newPasswordInput) {
        newPasswordInput.addEventListener('input', checkPasswordStrength);
    }
    
    // Сохранение настроек при изменении
    document.getElementById('autoUpdates').addEventListener('change', saveUserSettings);
    document.getElementById('notifications').addEventListener('change', saveUserSettings);
}

// Переключение вкладок
function switchTab(tabName) {
    // Убираем активный класс со всех вкладок и кнопок
    document.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    // Активируем выбранную вкладку
    document.querySelector(`[onclick="switchTab('${tabName}')"]`).classList.add('active');
    
    let tabContentId = tabName + 'Tab';
    if (tabName === 'admin') {
        tabContentId = 'adminTabContent';
    }
    
    document.getElementById(tabContentId).classList.add('active');
}

// Смена пароля
function handleChangePassword(e) {
    e.preventDefault();
    
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    // Проверяем текущий пароль
    if (currentPassword !== currentUser.password) {
        showNotification('Неверный текущий пароль', 'error');
        return;
    }
    
    // Проверяем совпадение новых паролей
    if (newPassword !== confirmPassword) {
        showNotification('Новые пароли не совпадают', 'error');
        return;
    }
    
    // Проверяем длину пароля
    if (newPassword.length < 6) {
        showNotification('Пароль должен содержать минимум 6 символов', 'error');
        return;
    }
    
    // Обновляем пароль
    currentUser.password = newPassword;
    
    // Сохраняем изменения
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    // Обновляем в общем списке пользователей
    if (currentUser.role === 'admin') {
        localStorage.setItem('admin_account', JSON.stringify(currentUser));
    } else {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const userIndex = users.findIndex(u => u.id === currentUser.id);
        if (userIndex !== -1) {
            users[userIndex] = currentUser;
            localStorage.setItem('users', JSON.stringify(users));
        }
    }
    
    // Очищаем форму
    document.getElementById('changePasswordForm').reset();
    
    showNotification('Пароль успешно изменен', 'success');
}

// Проверка силы пароля
function checkPasswordStrength() {
    const password = document.getElementById('newPassword').value;
    const strengthElement = document.getElementById('passwordStrength');
    
    let strength = 0;
    
    if (password.length >= 6) strength++;
    if (password.match(/[a-z]/)) strength++;
    if (password.match(/[A-Z]/)) strength++;
    if (password.match(/[0-9]/)) strength++;
    if (password.match(/[^a-zA-Z0-9]/)) strength++;
    
    strengthElement.className = 'password-strength';
    
    if (strength < 3) {
        strengthElement.classList.add('weak');
    } else if (strength < 5) {
        strengthElement.classList.add('medium');
    } else {
        strengthElement.classList.add('strong');
    }
}

// Сохранение отображаемого имени
function saveDisplayName() {
    const displayName = document.getElementById('displayName').value;
    if (!displayName.trim()) {
        showNotification('Введите отображаемое имя', 'error');
        return;
    }
    
    saveUserSettings();
    showNotification('Отображаемое имя сохранено', 'success');
}

// Сохранение email
function saveEmail() {
    const email = document.getElementById('notificationEmail').value;
    if (email && !isValidEmail(email)) {
        showNotification('Введите корректный email', 'error');
        return;
    }
    
    saveUserSettings();
    showNotification('Email сохранен', 'success');
}

// Сохранение настроек пользователя
function saveUserSettings() {
    const settings = {
        displayName: document.getElementById('displayName').value,
        notificationEmail: document.getElementById('notificationEmail').value,
        autoUpdates: document.getElementById('autoUpdates').checked,
        notifications: document.getElementById('notifications').checked
    };
    
    localStorage.setItem('userSettings_' + currentUser.id, JSON.stringify(settings));
}

// Обновление HWID
function regenerateHwid() {
    if (!confirm('Вы уверены, что хотите обновить HWID? Это может потребовать повторной активации клиента.')) {
        return;
    }
    
    const newHwid = 'acuma-' + (currentUser.role === 'admin' ? 'admin' : 'user') + '-' + 
                    Math.random().toString(36).substring(2, 10).toUpperCase();
    
    currentUser.hwid = newHwid;
    
    // Сохраняем изменения
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    if (currentUser.role === 'admin') {
        localStorage.setItem('admin_account', JSON.stringify(currentUser));
    } else {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const userIndex = users.findIndex(u => u.id === currentUser.id);
        if (userIndex !== -1) {
            users[userIndex] = currentUser;
            localStorage.setItem('users', JSON.stringify(users));
        }
    }
    
    // Обновляем отображение
    document.getElementById('sidebarHwid').textContent = newHwid;
    document.getElementById('securityHwid').textContent = newHwid;
    
    showNotification('HWID успешно обновлен', 'success');
}

// Админские функции
function loadAdminData() {
    loadUsersList();
    loadAdminStats();
}

// Загрузка списка пользователей
function loadUsersList() {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const usersList = document.getElementById('adminUsersList');
    
    if (users.length === 0) {
        usersList.innerHTML = '<p style="text-align: center; color: var(--text-muted); padding: 2rem;">Пользователи не найдены</p>';
        return;
    }
    
    usersList.innerHTML = users.map(user => `
        <div class="user-item">
            <div class="user-info">
                <h4>${user.username}</h4>
                <p>Email: ${user.email} | Подписка: ${user.subscription || 'Нет'} | 
                   Статус: ${user.subscriptionActive ? 'Активна' : 'Неактивна'}</p>
            </div>
            <div class="user-actions">
                <button class="btn-admin" onclick="adminGiveSubscription('${user.username}')">Выдать</button>
                <button class="btn-admin-danger" onclick="adminRemoveSubscription('${user.username}')">Забрать</button>
            </div>
        </div>
    `).join('');
}

// Загрузка статистики
function loadAdminStats() {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const payments = JSON.parse(localStorage.getItem('payments') || '[]');
    
    document.getElementById('totalUsersCount').textContent = users.length;
    
    const activeSubscriptions = users.filter(u => u.subscriptionActive).length;
    document.getElementById('activeSubscriptionsCount').textContent = activeSubscriptions;
    
    const totalRevenue = payments
        .filter(p => p.status === 'completed')
        .reduce((sum, p) => sum + p.amount, 0);
    document.getElementById('totalRevenueCount').textContent = totalRevenue + '₽';
}

// Поиск пользователей
function searchUsers() {
    const searchTerm = document.getElementById('adminUserSearch').value.toLowerCase();
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    const filteredUsers = users.filter(user => 
        user.username.toLowerCase().includes(searchTerm) ||
        user.email.toLowerCase().includes(searchTerm)
    );
    
    const usersList = document.getElementById('adminUsersList');
    
    if (filteredUsers.length === 0) {
        usersList.innerHTML = '<p style="text-align: center; color: var(--text-muted); padding: 2rem;">Пользователи не найдены</p>';
        return;
    }
    
    usersList.innerHTML = filteredUsers.map(user => `
        <div class="user-item">
            <div class="user-info">
                <h4>${user.username}</h4>
                <p>Email: ${user.email} | Подписка: ${user.subscription || 'Нет'} | 
                   Статус: ${user.subscriptionActive ? 'Активна' : 'Неактивна'}</p>
            </div>
            <div class="user-actions">
                <button class="btn-admin" onclick="adminGiveSubscription('${user.username}')">Выдать</button>
                <button class="btn-admin-danger" onclick="adminRemoveSubscription('${user.username}')">Забрать</button>
            </div>
        </div>
    `).join('');
}

// Быстрая выдача подписки
function quickGiveSubscription() {
    const username = document.getElementById('quickUsername').value;
    const subscriptionType = document.getElementById('quickSubscriptionType').value;
    
    if (!username || !subscriptionType) {
        showNotification('Заполните все поля', 'error');
        return;
    }
    
    giveSubscriptionToUser(username, subscriptionType);
    
    // Очищаем форму
    document.getElementById('quickUsername').value = '';
    document.getElementById('quickSubscriptionType').value = '';
}

// Быстрое удаление подписки
function quickRemoveSubscription() {
    const username = document.getElementById('removeUsername').value;
    
    if (!username) {
        showNotification('Введите логин пользователя', 'error');
        return;
    }
    
    removeSubscriptionFromUser(username);
    
    // Очищаем форму
    document.getElementById('removeUsername').value = '';
}

// Выдача подписки пользователю (из списка)
function adminGiveSubscription(username) {
    const subscriptionType = prompt('Выберите тип подписки:\n1 - Месяц\n2 - 3 месяца\n3 - Полгода\n4 - Навсегда', '1');
    
    if (!subscriptionType) return;
    
    const types = {
        '1': 'month',
        '2': '3months',
        '3': '6months',
        '4': 'lifetime'
    };
    
    const type = types[subscriptionType];
    if (!type) {
        showNotification('Неверный выбор', 'error');
        return;
    }
    
    giveSubscriptionToUser(username, type);
}

// Удаление подписки пользователя (из списка)
function adminRemoveSubscription(username) {
    if (!confirm(`Вы уверены, что хотите забрать подписку у пользователя ${username}?`)) {
        return;
    }
    
    removeSubscriptionFromUser(username);
}

// Выдача подписки (общая функция)
function giveSubscriptionToUser(username, subscriptionType) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userIndex = users.findIndex(u => u.username === username);
    
    if (userIndex === -1) {
        showNotification('Пользователь не найден', 'error');
        return;
    }
    
    // Вычисляем дату окончания подписки
    const now = new Date();
    let expiryDate;
    
    switch (subscriptionType) {
        case 'month':
            expiryDate = new Date(now.setMonth(now.getMonth() + 1));
            break;
        case '3months':
            expiryDate = new Date(now.setMonth(now.getMonth() + 3));
            break;
        case '6months':
            expiryDate = new Date(now.setMonth(now.getMonth() + 6));
            break;
        case 'lifetime':
            expiryDate = new Date(2099, 11, 31);
            break;
        default:
            showNotification('Неверный тип подписки', 'error');
            return;
    }
    
    // Обновляем пользователя
    users[userIndex].subscription = subscriptionType;
    users[userIndex].subscriptionExpiry = expiryDate.toISOString();
    users[userIndex].subscriptionActive = true;
    
    // Сохраняем изменения
    localStorage.setItem('users', JSON.stringify(users));
    
    showNotification(`Подписка "${getPlanName(subscriptionType)}" выдана пользователю ${username}`, 'success');
    
    // Обновляем отображение
    loadUsersList();
    loadAdminStats();
}

// Удаление подписки (общая функция)
function removeSubscriptionFromUser(username) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userIndex = users.findIndex(u => u.username === username);
    
    if (userIndex === -1) {
        showNotification('Пользователь не найден', 'error');
        return;
    }
    
    // Убираем подписку
    users[userIndex].subscription = null;
    users[userIndex].subscriptionExpiry = null;
    users[userIndex].subscriptionActive = false;
    
    // Сохраняем изменения
    localStorage.setItem('users', JSON.stringify(users));
    
    showNotification(`Подписка у пользователя ${username} отозвана`, 'success');
    
    // Обновляем отображение
    loadUsersList();
    loadAdminStats();
}

// Вспомогательные функции
function getPlanName(planType) {
    const names = {
        'month': 'Месяц',
        '3months': '3 месяца',
        '6months': 'Полгода',
        'lifetime': 'Навсегда'
    };
    return names[planType] || planType;
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Функция для отображения уведомлений (если не загружена из main.js)
if (typeof showNotification === 'undefined') {
    function showNotification(message, type = 'info') {
        console.log(`${type.toUpperCase()}: ${message}`);
        
        // Создаем простое уведомление
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: ${type === 'success' ? '#4caf50' : type === 'error' ? '#f44336' : '#2196f3'};
            color: white;
            padding: 1rem 2rem;
            border-radius: 10px;
            z-index: 9999;
            animation: slideIn 0.3s ease-out;
            max-width: 400px;
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 4000);
    }
}

console.log('Profile.js загружен успешно!');

// Функция отладки статуса
function debugStatus() {
    console.log('=== ОТЛАДКА СТАТУСА ===');
    console.log('currentUser:', currentUser);
    
    if (currentUser) {
        console.log('subscriptionActive:', currentUser.subscriptionActive);
        console.log('subscription:', currentUser.subscription);
        console.log('subscriptionExpiry:', currentUser.subscriptionExpiry);
        
        updateProfileStatus();
        showNotification('Статус принудительно обновлен. Проверьте консоль для деталей.', 'info');
    } else {
        console.log('currentUser не найден!');
        showNotification('Ошибка: пользователь не найден', 'error');
    }
}