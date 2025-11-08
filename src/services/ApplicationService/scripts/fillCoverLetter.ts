import { Page } from 'playwright';
import { APPLICATION_SELECTORS } from '../const/applicationConfig';
import { ApplicationStepResult } from '../types/applicationTypes';
import { DEFAULT_APPLICATION_CONFIG } from '../const/applicationConfig';
import { findElementByMultipleSelectors, autoScrollToCoverLetter } from '../lib/applicationHelpers';

export async function fillCoverLetter(page: Page): Promise<ApplicationStepResult> {
    try {
        console.log('📝 Заполняю сопроводительное письмо...');
        
        // Сначала скроллим к полю
        const scrollResult = await autoScrollToCoverLetter(page);
        if (!scrollResult.success) {
            return scrollResult;
        }
        
        // Ищем поле ввода
        const inputResult = await findElementByMultipleSelectors(
            page, 
            APPLICATION_SELECTORS.ALTERNATIVE_SELECTORS.COVER_LETTER_INPUT
        );
        
        if (!inputResult) {
            throw new Error('Не найдено поле для сопроводительного письма');
        }
        
        console.log(`✅ Найдено поле письма: ${inputResult.selector}`);
        
        // МГНОВЕННАЯ вставка текста
        await inputResult.element.fill(DEFAULT_APPLICATION_CONFIG.coverLetter);
        
        console.log('✅ Письмо заполнено мгновенно');
        
        return { success: true };
    } catch (error) {
        return {
            success: false,
            error: `Ошибка заполнения письма: ${error}`
        };
    }
}