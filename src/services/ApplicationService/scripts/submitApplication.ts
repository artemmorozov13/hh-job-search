import { Page } from 'playwright';
import { APPLICATION_SELECTORS } from '../const/applicationConfig';
import { ApplicationStepResult } from '../types/applicationTypes';
import { checkApplicationSuccess } from '../lib/applicationHelpers';
import { humanClick } from '../../../utils/typing';
import { randomDelay } from '../../../utils/delays';
import { findElementByMultipleSelectors } from '../lib/applicationHelpers';

export async function submitApplication(page: Page): Promise<ApplicationStepResult> {
    try {
        console.log('🚀 Отправляю отклик...');
        
        // Ищем кнопку отправки
        const buttonResult = await findElementByMultipleSelectors(
            page, 
            APPLICATION_SELECTORS.ALTERNATIVE_SELECTORS.SUBMIT_BUTTON
        );
        
        if (!buttonResult) {
            throw new Error('Не найдена кнопка отправки');
        }
        
        console.log(`✅ Найдена кнопка отправки: ${buttonResult.selector}`);
        
        // Проверяем, что кнопка активна
        const isDisabled = await buttonResult.element.getAttribute('disabled');
        if (isDisabled !== null) {
            return {
                success: false,
                error: 'Кнопка отправки неактивна'
            };
        }
        
        await humanClick(page, buttonResult.selector);
        await randomDelay(page, 3000, 5000);
        
        // Проверяем успешность отправки
        const success = await checkApplicationSuccess(page);
        
        if (success) {
            console.log('✅ Отклик успешно отправлен!');
        } else {
            console.log('❌ Не удалось подтвердить отправку');
        }
        
        return {
            success,
            error: success ? undefined : 'Не удалось подтвердить отправку отклика'
        };
    } catch (error) {
        return {
            success: false,
            error: `Ошибка отправки отклика: ${error}`
        };
    }
}