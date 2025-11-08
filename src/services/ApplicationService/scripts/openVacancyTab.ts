import { Page, Browser } from 'playwright';
import { ApplicationStepResult } from '../types/applicationTypes';
import { randomDelay } from '../../../utils/delays';
import { Vacancy } from '../../VacancyManagerService';

export async function openVacancyInNewTab(
    browser: Browser, 
    vacancy: Vacancy
): Promise<{ page: Page; result: ApplicationStepResult }> {
    try {
        console.log('📄 Открываю вакансию в новой вкладке...');
        
        const context = browser.contexts()[0];
        const vacancyPage = await context.newPage();
        
        await vacancyPage.goto(vacancy.url, {
            waitUntil: 'domcontentloaded',
            timeout: 15000
        });
        
        await randomDelay(vacancyPage, 2000, 3000);
        
        return {
            page: vacancyPage,
            result: { success: true }
        };
    } catch (error) {
        return {
            page: null as any,
            result: {
                success: false,
                error: `Ошибка открытия вакансии: ${error}`
            }
        };
    }
}