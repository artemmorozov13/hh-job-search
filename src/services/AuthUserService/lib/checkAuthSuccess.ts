import { Page } from "playwright";

// Проверка успешности авторизации
export async function checkAuthSuccess(page: Page): Promise<boolean> {
    try {
        // Проверяем редирект на главную или в кабинет
        const currentUrl = page.url();
        if (currentUrl.includes('hh.ru/applicant') || 
            currentUrl === 'https://hh.ru/' ||
            currentUrl.includes('hh.ru/resumes')) {
            return true;
        }

        // Проверяем наличие элементов авторизованного пользователя
        const userMenu = await page.$('[data-qa="mainmenu_applicantProfile"]');
        const logoutButton = await page.$('[data-qa="mainmenu_logout"]');
        
        return !!(userMenu || logoutButton);

    } catch (error) {
        return false;
    }
}