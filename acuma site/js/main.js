// Основной JavaScript файл для Acuma Client

// Глобальные переменные
let currentUser = null;
let selectedPlan = null;

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    checkAuthStatus();
    initializeAnimations();
    
    // Принудительно создаем админский аккаунт
    createAdminAccount();
    
    // Генерируем HWID для существующих пользователей
    generateHwidForExistingUsers();
});

// Инициализация приложения
function initializeApp() {
    console.log('Acuma Client - Инициализация...');
    
    // Принудительно создаем админский аккаунт при каждом запуске
    createAdminAccount();
    
    // Инициализируем обработчики событий
    initializeEventListeners();
}

// Создание админского аккаунта
function createAdminAccount() {
    const adminAccount = {
        username: 'adminAC',
        password: 'acumaclient123321',
        email: 'admin@acumaclient.ru',
        role: 'admin',
        subscription: 'lifetime',
        subscriptionExpiry: new Date(2099, 11, 31).toISOString(),
        subscriptionActive: true,
        hwid: 'acuma-admin-' + Math.random().toString(36).substring(2, 10).toUpperCase(),
        createdAt: new Date().toISOString()
    };
    
    // Всегда перезаписываем админский аккаунт для обеспечения актуальности
    localStorage.setItem('admin_account', JSON.stringify(adminAccount));
    localStorage.setItem('adminCreated', 'true');
    console.log('Админский аккаунт создан/обновлен:', adminAccount);
}

// Инициализация обработчиков событий
function initializeEventListeners() {
    // Обработчики форм
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
    
    // Обработчики навигации
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', handleNavigation);
    });
    
    // Обработчики кнопок
    document.querySelectorAll('.btn-primary, .btn-secondary').forEach(btn => {
        btn.addEventListener('click', function(e) {
            if (this.onclick) return;
            e.preventDefault();
            const target = this.getAttribute('onclick');
            if (target && target.includes('scrollTo')) {
                const section = target.match(/'([^']+)'/)[1];
                scrollToSection(section);
            }
        });
    });
}

// Обработка входа
function handleLogin(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const username = formData.get('username') || e.target.querySelector('input[type="text"]').value;
    const password = formData.get('password') || e.target.querySelector('input[type="password"]').value;
    
    console.log('Попытка входа:', username);
    
    // Проверка админского аккаунта
    const adminAccount = JSON.parse(localStorage.getItem('admin_account'));
    console.log('Админский аккаунт:', adminAccount);
    
    if (adminAccount && username === adminAccount.username && password === adminAccount.password) {
        currentUser = adminAccount;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        console.log('Вход как админ, роль:', currentUser.role);
        showNotification('Добро пожаловать, администратор!', 'success');
        closeModal('loginModal');
        updateAuthUI();
        return;
    }
    
    // Проверка обычных пользователей
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        console.log('Вход как пользователь, роль:', currentUser.role);
        showNotification('Вход выполнен успешно!', 'success');
        closeModal('loginModal');
        updateAuthUI();
    } else {
        showNotification('Неверный логин или пароль', 'error');
    }
}

// Обработка регистрации
function handleRegister(e) {
    e.preventDefault();
    
    const inputs = e.target.querySelectorAll('input');
    const username = inputs[0].value;
    const email = inputs[1].value;
    const password = inputs[2].value;
    const confirmPassword = inputs[3].value;
    
    // Валидация
    if (password !== confirmPassword) {
        showNotification('Пароли не совпадают', 'error');
        return;
    }
    
    if (password.length < 6) {
        showNotification('Пароль должен содержать минимум 6 символов', 'error');
        return;
    }
    
    // Проверка Cloudflare Turnstile
    const turnstileResponse = document.querySelector('[name="cf-turnstile-response"]');
    if (!turnstileResponse || !turnstileResponse.value) {
        showNotification('Пожалуйста, пройдите проверку на бота', 'error');
        return;
    }
    
    // Проверка существования пользователя
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    if (users.find(u => u.username === username || u.email === email)) {
        showNotification('Пользователь с таким логином или email уже существует', 'error');
        return;
    }
    
    // Создание нового пользователя
    const newUser = {
        id: Date.now(),
        username,
        email,
        password,
        role: 'user',
        subscription: null,
        subscriptionExpiry: null,
        subscriptionActive: false,
        hwid: 'acuma-user-' + Math.random().toString(36).substring(2, 10).toUpperCase(),
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    showNotification('Регистрация прошла успешно! Теперь вы можете войти в систему.', 'success');
    closeModal('registerModal');
}

// Проверка статуса авторизации
function checkAuthStatus() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        console.log('Загружен пользователь из localStorage:', currentUser.username, 'Роль:', currentUser.role);
        updateAuthUI();
    } else {
        console.log('Пользователь не авторизован');
    }
}

// Обновление интерфейса авторизации
function updateAuthUI() {
    const authButtons = document.querySelector('.nav-auth');
    const profileNavLink = document.querySelector('.profile-nav');
    
    if (currentUser) {
        if (authButtons) {
            authButtons.innerHTML = `
                <button class="btn-profile" onclick="openProfile()">
                    👤 ${currentUser.username}
                </button>
                <button class="btn-logout" onclick="logout()">Выйти</button>
            `;
        }
        
        // Показываем ссылку на профиль в навигации
        if (profileNavLink) {
            profileNavLink.style.display = 'block';
        }
    } else {
        if (authButtons) {
            authButtons.innerHTML = `
                <button class="btn-login" onclick="openModal('loginModal')">Войти</button>
                <button class="btn-register" onclick="openModal('registerModal')">Регистрация</button>
                <button class="btn-admin-test" onclick="testAdminLogin()">Тест Админ</button>
            `;
        }
        
        // Скрываем ссылку на профиль в навигации
        if (profileNavLink) {
            profileNavLink.style.display = 'none';
        }
    }
}

// Выход из системы
function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    updateAuthUI();
    showNotification('Вы вышли из системы', 'info');
}

// Работа с модальными окнами
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        
        // Сброс формы
        const form = modal.querySelector('form');
        if (form) {
            form.reset();
        }
        
        // Сброс Turnstile
        if (window.turnstile) {
            window.turnstile.reset();
        }
    }
}

// Закрытие модального окна при клике вне его
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

// Выбор тарифного плана
function selectPlan(planType, price) {
    if (!currentUser) {
        showNotification('Для покупки необходимо войти в систему', 'error');
        openModal('loginModal');
        return;
    }
    
    selectedPlan = {
        type: planType,
        price: price,
        name: getPlanName(planType)
    };
    
    // Перенаправление на страницу оплаты
    window.location.href = `payment.html?plan=${planType}&price=${price}`;
}

// Получение названия плана
function getPlanName(planType) {
    const names = {
        'month': 'Месяц',
        '3months': '3 месяца',
        '6months': 'Полгода',
        'lifetime': 'Навсегда'
    };
    return names[planType] || planType;
}

// Скачивание клиента
function downloadClient() {
    if (!currentUser) {
        showNotification('Для скачивания необходимо войти в систему', 'error');
        openModal('loginModal');
        return;
    }
    
    if (!currentUser.subscription) {
        showNotification('Для скачивания необходимо приобрести подписку', 'error');
        scrollToSection('#pricing');
        return;
    }
    
    // Имитация скачивания
    showNotification('Скачивание начато! Файл будет загружен в течение нескольких секунд.', 'success');
    
    // Создание фиктивной ссылки для скачивания
    setTimeout(() => {
        const link = document.createElement('a');
        link.href = '#';
        link.download = 'AcumaClient_v2.1.exe';
        link.click();
        
        showNotification('Если скачивание не началось автоматически, обратитесь в поддержку', 'info');
    }, 2000);
}

// Навигация по сайту
function handleNavigation(e) {
    e.preventDefault();
    const href = this.getAttribute('href');
    if (href.startsWith('#')) {
        scrollToSection(href);
    }
}

function scrollToSection(selector) {
    const element = document.querySelector(selector);
    if (element) {
        element.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// Система уведомлений
function showNotification(message, type = 'info') {
    // Удаляем существующие уведомления
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(n => n.remove());
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-message">${message}</span>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">&times;</button>
        </div>
    `;
    
    // Добавляем стили для уведомлений
    if (!document.querySelector('#notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 100px;
                right: 20px;
                z-index: 3000;
                max-width: 400px;
                padding: 1rem;
                border-radius: 10px;
                backdrop-filter: blur(10px);
                border: 1px solid rgba(255, 255, 255, 0.2);
                animation: slideInRight 0.3s ease-out;
            }
            
            .notification-success {
                background: rgba(34, 139, 34, 0.9);
                border-color: #228b22;
            }
            
            .notification-error {
                background: rgba(196, 30, 58, 0.9);
                border-color: #c41e3a;
            }
            
            .notification-info {
                background: rgba(69, 183, 209, 0.9);
                border-color: #45b7d1;
            }
            
            .notification-content {
                display: flex;
                justify-content: space-between;
                align-items: center;
                color: white;
            }
            
            .notification-close {
                background: none;
                border: none;
                color: white;
                font-size: 1.2rem;
                cursor: pointer;
                margin-left: 1rem;
            }
            
            @keyframes slideInRight {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(styles);
    }
    
    document.body.appendChild(notification);
    
    // Автоматическое удаление через 5 секунд
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// Инициализация анимаций
function initializeAnimations() {
    // Анимация появления элементов при прокрутке
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Наблюдаем за карточками функций и цен
    document.querySelectorAll('.feature-card, .pricing-card').forEach(card => {
        observer.observe(card);
    });
}

// Дополнительные эффекты
function addParticleEffect(element) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.style.cssText = `
        position: absolute;
        width: 4px;
        height: 4px;
        background: var(--christmas-gold);
        border-radius: 50%;
        pointer-events: none;
        animation: particleFloat 2s ease-out forwards;
    `;
    
    const rect = element.getBoundingClientRect();
    particle.style.left = rect.left + Math.random() * rect.width + 'px';
    particle.style.top = rect.top + Math.random() * rect.height + 'px';
    
    document.body.appendChild(particle);
    
    setTimeout(() => particle.remove(), 2000);
}

// Добавляем стили для частиц
const particleStyles = document.createElement('style');
particleStyles.textContent = `
    @keyframes particleFloat {
        0% {
            opacity: 1;
            transform: translateY(0) scale(1);
        }
        100% {
            opacity: 0;
            transform: translateY(-100px) scale(0);
        }
    }
`;
document.head.appendChild(particleStyles);

// Добавляем эффекты частиц к кнопкам
document.addEventListener('click', function(e) {
    if (e.target.matches('.btn-primary, .btn-secondary, .btn-pricing, .btn-download')) {
        for (let i = 0; i < 5; i++) {
            setTimeout(() => addParticleEffect(e.target), i * 100);
        }
    }
});

// Функции для работы с localStorage (имитация базы данных)
function saveUserData(userData) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const existingUserIndex = users.findIndex(u => u.id === userData.id);
    
    if (existingUserIndex !== -1) {
        users[existingUserIndex] = userData;
    } else {
        users.push(userData);
    }
    
    localStorage.setItem('users', JSON.stringify(users));
}

function getUserData(userId) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    return users.find(u => u.id === userId);
}

// Функция для обработки платежей (будет использоваться на странице оплаты)
function processPayment(paymentData) {
    // Имитация обработки платежа
    return new Promise((resolve) => {
        setTimeout(() => {
            // В реальном приложении здесь был бы запрос к платежному API
            resolve({
                success: true,
                transactionId: 'TXN_' + Date.now(),
                message: 'Платеж успешно обработан'
            });
        }, 2000);
    });
}

console.log('Acuma Client - JavaScript загружен успешно!');

// Функции профиля
function openProfile() {
    if (!currentUser) {
        showNotification('Необходимо войти в систему', 'error');
        return;
    }
    
    console.log('Перенаправление на страницу профиля для пользователя:', currentUser.username, 'Роль:', currentUser.role);
    
    // Перенаправляем на отдельную страницу профиля
    window.location.href = 'profile.html';
}

// Генерация HWID для существующих пользователей
function generateHwidForExistingUsers() {
    // Обновляем админа если у него нет HWID
    const adminAccount = JSON.parse(localStorage.getItem('admin_account'));
    if (adminAccount && !adminAccount.hwid) {
        adminAccount.hwid = 'acuma-admin-' + Math.random().toString(36).substring(2, 10).toUpperCase();
        localStorage.setItem('admin_account', JSON.stringify(adminAccount));
    }
    
    // Обновляем обычных пользователей
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    let updated = false;
    
    users.forEach(user => {
        if (!user.hwid) {
            user.hwid = 'acuma-user-' + Math.random().toString(36).substring(2, 10).toUpperCase();
            updated = true;
        }
    });
    
    if (updated) {
        localStorage.setItem('users', JSON.stringify(users));
    }
}

// Вызываем генерацию HWID при инициализации
document.addEventListener('DOMContentLoaded', function() {
    generateHwidForExistingUsers();
});

// Функция для принудительного показа админских функций (для отладки)
function forceShowAdminPanel() {
    const adminActions = document.getElementById('adminActions');
    if (adminActions) {
        adminActions.style.display = 'block';
        console.log('Админские функции принудительно показаны');
    }
}

// Добавляем функцию в глобальную область для тестирования
window.forceShowAdminPanel = forceShowAdminPanel;
window.testAdminLogin = function() {
    // Принудительно устанавливаем текущего пользователя как админа
    const adminAccount = JSON.parse(localStorage.getItem('admin_account'));
    if (adminAccount) {
        currentUser = adminAccount;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        updateAuthUI();
        console.log('Принудительный вход как админ выполнен');
        showNotification('Вход как администратор выполнен', 'success');
    }
};