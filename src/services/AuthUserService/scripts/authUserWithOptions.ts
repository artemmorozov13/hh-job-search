import { Page } from 'playwright';
import { AuthOptions } from '../types/authTypes';
import { waitForManualAuth } from './manualAuthActions';
import { performAutoAuth } from './autoAuthActions';

// Основная функция авторизации
export async function authUserWithOptions(page: Page, options: AuthOptions = {}): Promise<boolean> {
    const { manualInput = true, manualTimeout = 120000, autoCredentials } = options;

    console.log(`🔐 Начинаю процесс авторизации (${manualInput ? 'ручной' : 'авто'})...`);

    try {
        if (manualInput) {
            return await waitForManualAuth(page, manualTimeout);
        } else if (autoCredentials) {
            return await performAutoAuth(page, autoCredentials);
        } else {
            console.log('⚠️  Не указаны данные для автоматической авторизации');
            return await waitForManualAuth(page, manualTimeout);
        }
    } catch (error) {
        console.error('❌ Ошибка при авторизации:', error);
        return false;
    }
}
