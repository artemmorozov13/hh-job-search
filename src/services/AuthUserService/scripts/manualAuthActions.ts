import { Page } from "playwright";
import { checkAuthSuccess } from "../lib/checkAuthSuccess";
import { performHumanLikeActions } from "../../../utils/humanActions";
import { randomDelay } from "../../../utils/delays";

// Ожидание ручной авторизации пользователем
export async function waitForManualAuth(page: Page, timeout: number): Promise<boolean> {
    console.log('👤 Ожидаю ручной авторизации пользователя...');
    console.log('⏰ Таймаут:', Math.round(timeout / 1000), 'секунд');

    const startTime = Date.now();
    
    while (Date.now() - startTime < timeout) {
        // Проверяем, не авторизовались ли мы уже
        if (await checkAuthSuccess(page)) {
            console.log('✅ Пользователь успешно авторизовался!');
            return true;
        }

        // Имитируем человеческое поведение пока ждем
        await performHumanLikeActions(page);
        await randomDelay(page, 3000, 6000); // Проверяем каждые 3-6 секунд
    }

    console.log('⏰ Время ожидания ручной авторизации истекло');
    return false;
}