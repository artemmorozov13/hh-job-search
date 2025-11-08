import { Page } from "playwright";
import { AuthCredentials, AuthMethod } from "../types/authTypes";
import { humanClick, humanType } from "../../../utils/typing";
import { randomDelay } from "../../../utils/delays";
import { checkAuthSuccess } from "../lib/checkAuthSuccess";
import { setAuthMethod, setAuthStep, updateAuthCredentials } from "../lib/autoAuthHelpers";

// Автоматическая авторизация (для будущего использования)
export async function performAutoAuth(page: Page, credentials: AuthCredentials): Promise<boolean> {
    console.log('🤖 Выполняю автоматическую авторизацию...');

    // Определяем метод авторизации по предоставленным данным
    const method: AuthMethod = credentials.phone ? 'phone' : 'email';
    setAuthMethod(method); // Используем функцию вместо прямого присваивания
    updateAuthCredentials(credentials);

    try {
        // Выбираем метод входа
        await selectAuthMethod(page, method);
        
        // Вводим логин (email или телефон)
        await enterLogin(page, credentials, method);
        
        // Переходим к вводу пароля
        await goToPasswordStep(page);
        
        // Вводим пароль
        await enterPassword(page, credentials.password!);
        
        // Завершаем авторизацию
        return await completeAuth(page);

    } catch (error) {
        console.error('❌ Ошибка автоматической авторизации:', error);
        return false;
    }
}

// Ввод логина (email или телефона)
export async function enterLogin(page: Page, credentials: AuthCredentials, method: AuthMethod): Promise<void> {
    const login = method === 'phone' ? credentials.phone : credentials.email;
    if (!login) throw new Error('Логин не указан');

    const selector = method === 'phone' 
        ? '[data-qa="login-input-phone"]' 
        : '[data-qa="account-signup-email"]';

    console.log(`📝 Ввожу ${method}: ${login}`);
    await humanType(page, selector, login);
    
    // Кликаем "Дальше"
    await humanClick(page, 'button[type="submit"]');
    await randomDelay(page, 1000, 2000);
}

// Выбор метода авторизации (email/phone)
export async function selectAuthMethod(page: Page, method: AuthMethod): Promise<void> {
    console.log(`📱 Выбираю метод авторизации: ${method}`);
    
    if (method === 'phone') {
        // Кликаем на переключение на телефон
        await humanClick(page, '[data-qa="expand-login-by-phone"]');
    }
    // Для email ничего не делаем - он выбран по умолчанию
    
    await randomDelay(page);
}

// Переход к шагу ввода пароля
export async function goToPasswordStep(page: Page): Promise<void> {
    console.log('🔐 Перехожу к вводу пароля...');
    
    // Ждем появления поля пароля
    await page.waitForSelector('[data-qa="account-signup-password"]', { 
        timeout: 5000 
    });
    
    setAuthStep('password'); // Используем функцию вместо прямого присваивания
    await randomDelay(page);
}

// Ввод пароля
export async function enterPassword(page: Page, password: string): Promise<void> {
    console.log('🔑 Ввожу пароль...');
    await humanType(page, '[data-qa="account-signup-password"]', password);
    await randomDelay(page);
}

// Завершение авторизации
export async function completeAuth(page: Page): Promise<boolean> {
    console.log('✅ Завершаю авторизацию...');
    
    // Кликаем кнопку входа
    await humanClick(page, 'button[type="submit"]');
    await randomDelay(page, 2000, 4000);

    // Проверяем успешность
    const success = await checkAuthSuccess(page);
    if (success) {
        setAuthStep('completed'); // Используем функцию вместо прямого присваивания
        console.log('🎉 Авторизация успешна!');
    } else {
        console.log('❌ Авторизация не удалась');
    }

    return success;
}