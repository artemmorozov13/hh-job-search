import { Page } from 'playwright';
import { ApplicationStepResult } from '../types/applicationTypes';
import { randomDelay } from '../../../utils/delays';

export async function closeVacancyTab(
    vacancyPage: Page, 
    originalPage: Page
): Promise<ApplicationStepResult> {
    try {
        console.log('📪 Закрываю вкладку с вакансией...');
        
        // Сохраняем URL поисковой страницы перед закрытием
        const searchUrl = originalPage.url();
        
        await vacancyPage.close();
        
        // Активируем оригинальную вкладку
        await originalPage.bringToFront();
        await randomDelay(originalPage, 1000, 2000);
        
        // Проверяем что мы все еще на поисковой странице
        const currentUrl = originalPage.url();
        if (!currentUrl.includes('/search/vacancy')) {
            console.log('🔄 Восстанавливаю поисковую страницу...');
            await originalPage.goto(searchUrl, {
                waitUntil: 'domcontentloaded',
                timeout: 10000
            });
            await randomDelay(originalPage, 2000, 3000);
        }
        
        console.log('✅ Возврат к списку вакансий');
        return { success: true };
    } catch (error) {
        return {
            success: false,
            error: `Ошибка закрытия вкладки: ${error}`
        };
    }
}