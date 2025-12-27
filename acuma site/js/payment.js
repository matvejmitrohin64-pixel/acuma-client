// JavaScript для страницы оплаты

// Глобальные переменные для оплаты
let selectedPaymentMethod = null;
let currentPlan = null;
let paymentInProgress = false;

// Инициализация страницы оплаты
document.addEventListener('DOMContentLoaded', function() {
    initializePaymentPage();
    setupPaymentMethodSelection();
    loadPlanFromURL();
});

// Инициализация страницы оплаты
function initializePaymentPage() {
    console.log('Инициализация страницы оплаты...');
    
    // Проверяем авторизацию
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) {
        showNotification('Для оплаты необходимо войти в систему', 'error');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
        return;
    }
    
    // Устанавливаем обработчики событий
    setupEventListeners();
}

// Загрузка плана из URL
function loadPlanFromURL() {
    const urlParams = new URLSearchParams(window.location.search);
    const planType = urlParams.get('plan');
    const price = urlParams.get('price');
    
    if (planType && price) {
        currentPlan = {
            type: planType,
            price: parseInt(price),
            name: getPlanName(planType)
        };
        
        updateOrderSummary();
    } else {
        showNotification('Ошибка: не выбран тарифный план', 'error');
        setTimeout(() => {
            window.location.href = 'index.html#pricing';
        }, 2000);
    }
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

// Обновление сводки заказа
function updateOrderSummary() {
    if (!currentPlan) return;
    
    document.getElementById('planName').textContent = `Acuma Client - ${currentPlan.name}`;
    document.getElementById('planPrice').textContent = `${currentPlan.price}₽`;
    document.getElementById('totalPrice').textContent = `${currentPlan.price}₽`;
    document.getElementById('payButtonPrice').textContent = `${currentPlan.price}₽`;
}

// Настройка выбора способа оплаты
function setupPaymentMethodSelection() {
    const paymentMethods = document.querySelectorAll('.payment-method');
    const radioButtons = document.querySelectorAll('input[name="paymentMethod"]');
    
    paymentMethods.forEach(method => {
        method.addEventListener('click', function() {
            const radio = this.querySelector('input[type="radio"]');
            radio.checked = true;
            selectedPaymentMethod = radio.value;
            
            // Обновляем визуальное состояние
            paymentMethods.forEach(m => m.classList.remove('selected'));
            this.classList.add('selected');
            
            // Активируем кнопку оплаты
            updatePayButton();
        });
    });
    
    radioButtons.forEach(radio => {
        radio.addEventListener('change', function() {
            selectedPaymentMethod = this.value;
            updatePayButton();
        });
    });
}

// Обновление кнопки оплаты
function updatePayButton() {
    const payButton = document.querySelector('.btn-pay');
    if (selectedPaymentMethod && currentPlan) {
        payButton.disabled = false;
        payButton.style.opacity = '1';
    } else {
        payButton.disabled = true;
        payButton.style.opacity = '0.6';
    }
}

// Настройка обработчиков событий
function setupEventListeners() {
    // Обработчик кнопки оплаты уже установлен в HTML через onclick
    
    // Обработчик закрытия модального окна
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            // Не позволяем закрыть модальное окно во время обработки платежа
            if (!paymentInProgress) {
                event.target.style.display = 'none';
            }
        }
    });
}

// Обработка платежа
async function processPayment() {
    if (!selectedPaymentMethod) {
        showNotification('Выберите способ оплаты', 'error');
        return;
    }
    
    if (!currentPlan) {
        showNotification('Ошибка: план не выбран', 'error');
        return;
    }
    
    if (paymentInProgress) {
        return;
    }
    
    paymentInProgress = true;
    
    // Показываем модальное окно
    const modal = document.getElementById('paymentModal');
    modal.style.display = 'block';
    
    // Запускаем процесс оплаты
    await simulatePaymentProcess();
}

// Симуляция процесса оплаты
async function simulatePaymentProcess() {
    const statusIcon = document.getElementById('statusIcon');
    const statusTitle = document.getElementById('statusTitle');
    const statusMessage = document.getElementById('statusMessage');
    const progressFill = document.getElementById('progressFill');
    const paymentActions = document.getElementById('paymentActions');
    
    // Этап 1: Проверка данных
    updatePaymentStep(1, 'active');
    statusTitle.textContent = 'Проверка данных...';
    statusMessage.textContent = 'Проверяем данные платежа и способ оплаты.';
    progressFill.style.width = '33%';
    
    await sleep(2000);
    
    // Этап 2: Обработка платежа
    updatePaymentStep(1, 'completed');
    updatePaymentStep(2, 'active');
    statusTitle.textContent = 'Обработка платежа...';
    statusMessage.textContent = `Обрабатываем платеж через ${getPaymentMethodName(selectedPaymentMethod)}.`;
    progressFill.style.width = '66%';
    
    await sleep(3000);
    
    // Этап 3: Активация доступа
    updatePaymentStep(2, 'completed');
    updatePaymentStep(3, 'active');
    statusTitle.textContent = 'Активация доступа...';
    statusMessage.textContent = 'Активируем подписку и предоставляем доступ к клиенту.';
    progressFill.style.width = '100%';
    
    await sleep(2000);
    
    // Завершение
    updatePaymentStep(3, 'completed');
    statusIcon.textContent = '✅';
    statusIcon.className = 'status-icon success';
    statusTitle.textContent = 'Платеж успешно обработан!';
    statusMessage.textContent = 'Ваша подписка активирована. Теперь вы можете скачать клиент.';
    
    // Обновляем данные пользователя
    await updateUserSubscription();
    
    // Показываем кнопки действий
    paymentActions.style.display = 'flex';
    paymentInProgress = false;
    
    // Сохраняем информацию о платеже
    savePaymentInfo();
}

// Обновление шага оплаты
function updatePaymentStep(stepNumber, status) {
    const step = document.getElementById(`step${stepNumber}`);
    step.className = `step ${status}`;
}

// Получение названия способа оплаты
function getPaymentMethodName(method) {
    const names = {
        'sberbank': 'Сбербанк Онлайн',
        'tinkoff': 'Тинькофф Банк',
        'alfabank': 'Альфа-Банк',
        'yoomoney': 'ЮMoney',
        'qiwi': 'QIWI Кошелек',
        'card': 'Банковская карта'
    };
    return names[method] || method;
}

// Обновление подписки пользователя
async function updateUserSubscription() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) return;
    
    // Обновляем подписку пользователя
    currentUser.subscription = currentPlan.type;
    currentUser.subscriptionExpiry = calculateExpiryDate(currentPlan.type);
    currentUser.subscriptionActive = true;
    
    // Сохраняем обновленные данные
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    // Обновляем в общем списке пользователей
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        users[userIndex] = currentUser;
        localStorage.setItem('users', JSON.stringify(users));
    }
}

// Расчет даты окончания подписки
function calculateExpiryDate(planType) {
    const now = new Date();
    
    switch (planType) {
        case 'month':
            return new Date(now.setMonth(now.getMonth() + 1)).toISOString();
        case '3months':
            return new Date(now.setMonth(now.getMonth() + 3)).toISOString();
        case '6months':
            return new Date(now.setMonth(now.getMonth() + 6)).toISOString();
        case 'lifetime':
            return new Date(now.setFullYear(now.getFullYear() + 100)).toISOString();
        default:
            return new Date(now.setMonth(now.getMonth() + 1)).toISOString();
    }
}

// Сохранение информации о платеже
function savePaymentInfo() {
    const paymentInfo = {
        id: 'PAY_' + Date.now(),
        userId: JSON.parse(localStorage.getItem('currentUser')).id,
        plan: currentPlan,
        paymentMethod: selectedPaymentMethod,
        amount: currentPlan.price,
        status: 'completed',
        timestamp: new Date().toISOString(),
        cardNumber: '2202206214785987' // Номер карты получателя
    };
    
    // Сохраняем в историю платежей
    const payments = JSON.parse(localStorage.getItem('payments') || '[]');
    payments.push(paymentInfo);
    localStorage.setItem('payments', JSON.stringify(payments));
    
    console.log('Платеж сохранен:', paymentInfo);
}

// Переход к скачиванию
function goToDownload() {
    window.location.href = 'index.html#download';
}

// Переход на главную
function goToHome() {
    window.location.href = 'index.html';
}

// Вспомогательная функция для задержки
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Функция для отображения уведомлений (если не загружена из main.js)
if (typeof showNotification === 'undefined') {
    function showNotification(message, type = 'info') {
        console.log(`${type.toUpperCase()}: ${message}`);
        alert(message);
    }
}

// Обработка ошибок платежа (для демонстрации)
function simulatePaymentError() {
    const statusIcon = document.getElementById('statusIcon');
    const statusTitle = document.getElementById('statusTitle');
    const statusMessage = document.getElementById('statusMessage');
    
    statusIcon.textContent = '❌';
    statusIcon.className = 'status-icon error';
    statusTitle.textContent = 'Ошибка платежа';
    statusMessage.textContent = 'Произошла ошибка при обработке платежа. Попробуйте еще раз или выберите другой способ оплаты.';
    
    paymentInProgress = false;
    
    // Добавляем кнопку повтора
    const paymentActions = document.getElementById('paymentActions');
    paymentActions.innerHTML = `
        <button class="btn-primary" onclick="closeModal('paymentModal')">Попробовать снова</button>
        <button class="btn-secondary" onclick="goToHome()">На главную</button>
    `;
    paymentActions.style.display = 'flex';
}

// Валидация платежных данных
function validatePaymentData() {
    if (!selectedPaymentMethod) {
        showNotification('Выберите способ оплаты', 'error');
        return false;
    }
    
    if (!currentPlan) {
        showNotification('Не выбран тарифный план', 'error');
        return false;
    }
    
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) {
        showNotification('Необходимо войти в систему', 'error');
        return false;
    }
    
    return true;
}

// Инициализация Cloudflare Turnstile для дополнительной защиты
function initializeTurnstile() {
    if (window.turnstile) {
        window.turnstile.render('.cf-turnstile', {
            sitekey: '0x4AAAAAAABkMYinukE_rfkH',
            callback: function(token) {
                console.log('Turnstile token:', token);
            }
        });
    }
}

// Функция для работы с реальными платежными API (заглушка)
async function processRealPayment(paymentData) {
    // В реальном приложении здесь был бы запрос к платежному шлюзу
    // Например, к API Сбербанка, Тинькофф, ЮMoney и т.д.
    
    const response = await fetch('/api/payment/process', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            amount: paymentData.amount,
            currency: 'RUB',
            paymentMethod: paymentData.method,
            description: `Acuma Client - ${paymentData.plan.name}`,
            returnUrl: window.location.origin + '/payment-success.html',
            failUrl: window.location.origin + '/payment-fail.html'
        })
    });
    
    return await response.json();
}

console.log('Payment.js загружен успешно!');