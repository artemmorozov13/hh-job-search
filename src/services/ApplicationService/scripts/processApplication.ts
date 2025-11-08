import { Page, Browser } from 'playwright';
import { ApplicationResult, ApplicationStepResult } from '../types/applicationTypes';
import { openVacancyInNewTab } from './openVacancyTab';
import { 
    performHumanLikeScroll, 
    findElementByMultipleSelectors, 
    detectResponseScenario,
    autoScrollToCoverLetter,
    checkApplicationSuccess 
} from '../lib/applicationHelpers';
import { clickResponseButton } from './clickResponseButton';
import { fillCoverLetter } from './fillCoverLetter';
import { submitApplication } from './submitApplication';
import { closeVacancyTab } from './closeVacancyTab';
import { Vacancy } from '../../VacancyManagerService/types/vacancyTypes';

export async function processVacancyApplication(
    browser: Browser, 
    vacancy: Vacancy, 
    originalPage: Page
): Promise<ApplicationResult> {
    console.log(`📤 Обрабатываю вакансию: ${vacancy.title}`);
    
    let vacancyPage: Page | null = null;
    const steps: { name: string; result: ApplicationStepResult }[] = [];
    
    try {
        // 1. Открываем вакансию в новой вкладке
        console.log('📄 Открываю вакансию...');
        const { page, result: openResult } = await openVacancyInNewTab(browser, vacancy);
        vacancyPage = page;
        steps.push({ name: 'openVacancy', result: openResult });
        
        if (!openResult.success) {
            throw new Error(openResult.error);
        }

        // 2. Человеко-подобный скролл для изучения вакансии
        console.log('🔍 Изучаю вакансию...');
        const scrollResult = await performHumanLikeScroll(vacancyPage);
        steps.push({ name: 'scroll', result: scrollResult });

        // 3. Проверяем, не откликнулись ли уже - ИСПРАВЛЕННЫЙ СЕЛЕКТОР
        console.log('🔎 Проверяю статус отклика...');
        const alreadyAppliedSelectors: readonly string[] = [
            '[data-qa*="applied"]',
            '[class*="applied"]',
            '[data-qa="vacancy-response-link-top"][disabled]',
            '.bloko-button_disabled'
        ];
        
        const alreadyAppliedResult = await findElementByMultipleSelectors(
            vacancyPage,
            alreadyAppliedSelectors
        );
        
        // Дополнительная проверка по тексту на странице
        let hasAppliedText = false;
        try {
            const pageText = await vacancyPage.textContent('body') || '';
            hasAppliedText = pageText.includes('Отклик отправлен') || pageText.includes('Уже откликались');
        } catch {
            // Игнорируем ошибки при проверке текста
        }
        
        if (alreadyAppliedResult || hasAppliedText) {
            console.log('ℹ️  Уже откликнулся на эту вакансию');
            await closeVacancyTab(vacancyPage, originalPage);
            return {
                vacancyId: vacancy.id,
                success: true,
                timestamp: new Date()
            };
        }

        // 4. Нажимаем кнопку отклика
        console.log('🖱️  Нажимаю кнопку отклика...');
        const clickResult = await clickResponseButton(vacancyPage);
        steps.push({ name: 'clickResponse', result: clickResult });
        
        if (!clickResult.success) {
            throw new Error(clickResult.error);
        }

        // 5. Определяем сценарий отклика
        console.log('🎯 Определяю сценарий отклика...');
        const scenario = await detectResponseScenario(vacancyPage);
        console.log(`📋 Обнаружен сценарий: ${scenario}`);
        
        let applicationSuccess = false;

        // 6. Обрабатываем в зависимости от сценария
        switch (scenario) {
            case 'simple_letter':
                console.log('💌 Простой сценарий с сопроводительным письмом');
                
                // Авто-скролл к полю письма
                const scrollToLetterResult = await autoScrollToCoverLetter(vacancyPage);
                if (!scrollToLetterResult.success) {
                    console.log('⚠️  Не удалось проскроллить к полю письма');
                }
                
                // Заполняем сопроводительное письмо
                const fillResult = await fillCoverLetter(vacancyPage);
                steps.push({ name: 'fillCoverLetter', result: fillResult });
                
                if (!fillResult.success) {
                    throw new Error(fillResult.error);
                }
                
                // Отправляем отклик
                const submitResult = await submitApplication(vacancyPage);
                steps.push({ name: 'submit', result: submitResult });
                applicationSuccess = submitResult.success;
                break;

            case 'modal':
                console.log('🪟 Обнаружено модальное окно - пробую базовый сценарий');
                // Пробуем найти и заполнить поля в модалке
                const modalFillResult = await fillCoverLetter(vacancyPage);
                if (modalFillResult.success) {
                    const modalSubmitResult = await submitApplication(vacancyPage);
                    applicationSuccess = modalSubmitResult.success;
                    steps.push({ name: 'modalSubmit', result: modalSubmitResult });
                } else {
                    console.log('❌ Не удалось обработать модальное окно');
                    applicationSuccess = false;
                }
                break;

            case 'questions':
                console.log('❓ Обнаружены дополнительные вопросы - пропускаю');
                // Пока пропускаем вакансии с вопросами
                steps.push({ 
                    name: 'questions', 
                    result: { 
                        success: false, 
                        error: 'Вакансия требует ответов на вопросы' 
                    } 
                });
                applicationSuccess = false;
                break;

            case 'already_applied':
                console.log('ℹ️  Уже откликнулся на эту вакансию');
                applicationSuccess = true;
                break;

            case 'unknown':
                console.log('❓ Неизвестный сценарий - пробую базовый подход');
                // Пробуем стандартный flow
                const unknownFillResult = await fillCoverLetter(vacancyPage);
                if (unknownFillResult.success) {
                    const unknownSubmitResult = await submitApplication(vacancyPage);
                    applicationSuccess = unknownSubmitResult.success;
                } else {
                    applicationSuccess = false;
                }
                break;

            default:
                console.log(`❓ Неподдерживаемый сценарий: ${scenario}`);
                applicationSuccess = false;
        }

        // 7. Проверяем успешность отправки
        if (applicationSuccess) {
            console.log('✅ Проверяю подтверждение отправки...');
            const finalCheck = await checkApplicationSuccess(vacancyPage);
            if (!finalCheck) {
                console.log('⚠️  Отклик отправлен, но нет явного подтверждения');
            }
        }

        // 8. Закрываем вкладку
        console.log('📪 Закрываю вкладку...');
        const closeResult = await closeVacancyTab(vacancyPage, originalPage);
        steps.push({ name: 'closeTab', result: closeResult });

        // 9. Логируем детали
        console.log(`📊 Статус отклика: ${applicationSuccess ? 'УСПЕХ' : 'НЕУДАЧА'}`);
        
        return {
            vacancyId: vacancy.id,
            success: applicationSuccess,
            timestamp: new Date(),
            error: applicationSuccess ? undefined : 'Не удалось отправить отклик'
        };
        
    } catch (error) {
        console.error(`💥 Критическая ошибка при обработке вакансии ${vacancy.title}:`, error);
        
        // Пытаемся закрыть вкладку в случае ошибки
        if (vacancyPage && !vacancyPage.isClosed()) {
            try {
                await closeVacancyTab(vacancyPage, originalPage);
            } catch (closeError) {
                console.log('⚠️  Не удалось закрыть вкладку после ошибки:', closeError);
            }
        }
        
        return {
            vacancyId: vacancy.id,
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
            timestamp: new Date()
        };
    }
}
