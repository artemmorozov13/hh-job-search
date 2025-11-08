import { Page } from 'playwright';
import { APPLICATION_SELECTORS } from '../const/applicationConfig';
import { ApplicationStepResult } from '../types/applicationTypes';
import { humanClick } from '../../../utils/typing';
import { randomDelay } from '../../../utils/delays';
import { findElementByMultipleSelectors } from '../lib/applicationHelpers';

export async function clickResponseButton(page: Page): Promise<ApplicationStepResult> {
    try {
        console.log('🖱️  Ищу кнопку отклика...');
        
        // Ждем загрузки страницы
        await page.waitForLoadState('domcontentloaded');
        await randomDelay(page, 2000, 3000);
        
        // Ищем кнопку по нескольким селекторам
        const buttonResult = await findElementByMultipleSelectors(
            page, 
            APPLICATION_SELECTORS.ALTERNATIVE_SELECTORS.RESPONSE_BUTTON
        );
        
        if (!buttonResult) {
            // Проверяем, может отклик уже отправлен - ИСПРАВЛЕННЫЙ СЕЛЕКТОР
            const alreadyAppliedSelectors: readonly string[] = [
                '[data-qa*="applied"]',
                '[class*="applied"]',
                '[data-qa="vacancy-response-link-top"][disabled]'
            ];
            
            const alreadyApplied = await findElementByMultipleSelectors(
                page,
                alreadyAppliedSelectors
            );
            
            if (alreadyApplied) {
                return {
                    success: false,
                    error: 'Уже откликнулся на эту вакансию'
                };
            }
            
            throw new Error('Не найдена кнопка отклика');
        }
        
        console.log(`✅ Найдена кнопка отклика: ${buttonResult.selector}`);
        
        await humanClick(page, buttonResult.selector);
        await randomDelay(page, 2000, 3500);
        
        return { success: true };
    } catch (error) {
        return {
            success: false,
            error: `Ошибка нажатия кнопки отклика: ${error}`
        };
    }
}