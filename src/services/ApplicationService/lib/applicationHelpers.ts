import { Page } from 'playwright';
import { APPLICATION_SELECTORS } from '../const/applicationConfig';
import { ApplicationStepResult } from '../types/applicationTypes';
import { randomDelay } from '../../../utils/delays';

// Умный поиск элемента по нескольким селекторам
export async function findElementByMultipleSelectors(
    page: Page, 
    selectors: readonly string[]
): Promise<{ element: any; selector: string } | null> {
    for (const selector of selectors) {
        try {
            const element = await page.$(selector);
            if (element) {
                const isVisible = await element.isVisible().catch(() => false);
                if (isVisible) {
                    return { element, selector };
                }
            }
        } catch {
            continue;
        }
    }
    return null;
}

// Проверка различных сценариев отклика
export async function detectResponseScenario(page: Page): Promise<string> {
    try {
        // Ждем немного для стабилизации
        await randomDelay(page, 2000, 3000);

        // Проверяем наличие модального окна
        const modalResult = await findElementByMultipleSelectors(
            page, 
            APPLICATION_SELECTORS.ALTERNATIVE_SELECTORS.MODAL_DIALOG
        );
        if (modalResult) {
            return 'modal';
        }
        
        // Проверяем наличие дополнительных вопросов
        const questionsResult = await findElementByMultipleSelectors(
            page, 
            APPLICATION_SELECTORS.ALTERNATIVE_SELECTORS.ADDITIONAL_QUESTIONS
        );
        if (questionsResult) {
            return 'questions';
        }
        
        // Проверяем наличие поля для письма
        const letterResult = await findElementByMultipleSelectors(
            page, 
            APPLICATION_SELECTORS.ALTERNATIVE_SELECTORS.COVER_LETTER_INPUT
        );
        if (letterResult) {
            return 'simple_letter';
        }
        
        // Проверяем, не отправлен ли уже отклик - ИСПРАВЛЕННЫЕ СЕЛЕКТОРЫ
        const alreadyAppliedSelectors: readonly string[] = [
            '[data-qa*="applied"]',
            '[class*="applied"]',
            '[data-qa="vacancy-response-link-top"][disabled]',
            '.bloko-button_disabled',
            '[aria-label*="отклик отправлен"]'
        ];
        
        const alreadyAppliedResult = await findElementByMultipleSelectors(
            page,
            alreadyAppliedSelectors
        );

        // Дополнительная проверка по тексту на странице
        let hasAppliedText = false;
        try {
            const pageText = await page.textContent('body') || '';
            hasAppliedText = pageText.includes('Отклик отправлен') || 
                           pageText.includes('Уже откликались') ||
                           pageText.includes('Response sent');
        } catch {
            // Игнорируем ошибки при проверке текста
        }

        if (alreadyAppliedResult || hasAppliedText) {
            return 'already_applied';
        }
        
        return 'unknown';
    } catch (error) {
        console.log('❌ Ошибка при определении сценария:', error);
        return 'unknown';
    }
}

// Авто-скролл к полю ввода письма
export async function autoScrollToCoverLetter(page: Page): Promise<ApplicationStepResult> {
    try {
        console.log('📜 Авто-скролл к полю письма...');
        
        const letterResult = await findElementByMultipleSelectors(
            page, 
            APPLICATION_SELECTORS.ALTERNATIVE_SELECTORS.COVER_LETTER_INPUT
        );
        
        if (letterResult) {
            await letterResult.element.scrollIntoViewIfNeeded();
            await randomDelay(page, 1000, 2000);
            
            // Дополнительный плавный скролл для точности
            await page.evaluate((element) => {
                element.scrollIntoView({ 
                    behavior: 'smooth', 
                    block: 'center',
                    inline: 'nearest'
                });
            }, letterResult.element);
            
            await randomDelay(page, 800, 1500);
        }
        
        return { success: true };
    } catch (error) {
        return {
            success: false,
            error: `Ошибка авто-скролла: ${error}`
        };
    }
}

// Проверка успешности отправки
export async function checkApplicationSuccess(page: Page): Promise<boolean> {
    try {
        // Ждем немного перед проверкой
        await randomDelay(page, 2000, 3000);
        
        const successChecks = [
            // Ищем индикаторы успеха
            async () => {
                const successResult = await findElementByMultipleSelectors(
                    page, 
                    APPLICATION_SELECTORS.ALTERNATIVE_SELECTORS.SUCCESS_INDICATOR
                );
                return !!successResult;
            },
            // Проверяем, что модальное окно закрылось
            async () => {
                const modalResult = await findElementByMultipleSelectors(
                    page, 
                    APPLICATION_SELECTORS.ALTERNATIVE_SELECTORS.MODAL_DIALOG
                );
                return !modalResult;
            },
            // Проверяем, что кнопка отклика стала неактивной
            async () => {
                const responseButton = await findElementByMultipleSelectors(
                    page, 
                    APPLICATION_SELECTORS.ALTERNATIVE_SELECTORS.RESPONSE_BUTTON
                );
                if (!responseButton) return true;
                
                const isDisabled = await responseButton.element.getAttribute('disabled');
                // @ts-ignore
                const hasAppliedClass = await responseButton.element.evaluate(el => 
                    el.className.includes('applied') || el.className.includes('disabled')
                ).catch(() => false);
                
                return isDisabled !== null || hasAppliedClass;
            },
            // Проверяем по тексту на странице
            async () => {
                const pageText = await page.textContent('body');
                return pageText?.includes('Отклик отправлен') || 
                       pageText?.includes('Response sent') ||
                       pageText?.includes('успешно');
            }
        ];
        
        for (const check of successChecks) {
            if (await check()) return true;
        }
        
        return false;
    } catch {
        return false;
    }
}

// Человеко-подобный скролл
export async function performHumanLikeScroll(page: Page): Promise<ApplicationStepResult> {
    try {
        console.log('🔄 Выполняю человеко-подобный скролл...');
        
        // Скроллим вниз с паузами
        await page.evaluate(async () => {
            const scrollHeight = document.documentElement.scrollHeight;
            const viewportHeight = window.innerHeight;
            
            for (let i = 0; i < viewportHeight * 0.7; i += 50) {
                window.scrollTo(0, i);
                await new Promise(resolve => setTimeout(resolve, 20));
            }
        });
        
        await randomDelay(page, 1000, 2000);
        
        // Читаем контент (имитация)
        await randomDelay(page, 2000, 4000);
        
        // Возвращаемся наверх
        await page.evaluate(() => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        
        await randomDelay(page, 1000, 2000);
        
        return { success: true };
    } catch (error) {
        return {
            success: false,
            error: `Ошибка скроллинга: ${error}`
        };
    }
}

// Универсальная функция для обработки различных сценариев
export async function handleResponseScenario(page: Page, scenario: string): Promise<ApplicationStepResult> {
    try {
        console.log(`🎯 Обрабатываю сценарий: ${scenario}`);
        
        switch (scenario) {
            case 'simple_letter':
                // Авто-скролл к полю письма
                const scrollResult = await autoScrollToCoverLetter(page);
                if (!scrollResult.success) {
                    return scrollResult;
                }
                return { success: true };
                
            case 'modal':
                console.log('🪟 Обнаружено модальное окно');
                // Для модальных окон обычно уже видно поле, скролл не нужен
                return { success: true };
                
            case 'questions':
                console.log('❓ Обнаружены дополнительные вопросы');
                return { 
                    success: false, 
                    error: 'Требуются ответы на вопросы' 
                };
                
            case 'already_applied':
                console.log('ℹ️  Уже откликнулся на эту вакансию');
                return { success: true };
                
            default:
                console.log('❓ Неизвестный сценарий, пробую стандартный подход');
                return { success: true };
        }
    } catch (error) {
        return {
            success: false,
            error: `Ошибка обработки сценария: ${error}`
        };
    }
}