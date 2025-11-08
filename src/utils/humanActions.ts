import { Page } from 'playwright';
import { randomDelay } from './delays';
import { humanClick } from './typing';

// Основная функция для выполнения необходимых кликов на странице авторизации
export async function performRequiredClicks(page: Page): Promise<void> {
    console.log('🖱️  Выполняю необходимые действия на странице...');
    
    try {
        // 1. Кликаем на input с name=account-type (если существует)
        const accountTypeInput = await page.$('input[name="account-type"]');
        if (accountTypeInput) {
            console.log('📝 Кликаю на выбор типа аккаунта...');
            await humanClick(page, 'input[name="account-type"]');
        } else {
            console.log('ℹ️  Поле выбора типа аккаунта не найдено');
        }
        
        // 2. Кликаем на кнопку submit (если существует)
        const submitButton = await page.$('button[type="submit"], input[type="submit"], [data-qa*="submit"], [data-qa*="next"]');
        if (submitButton) {
            console.log('✅ Кликаю на кнопку подтверждения...');
            
            // Проверяем, что кнопка активна
            const isDisabled = await submitButton.getAttribute('disabled');
            if (!isDisabled) {
                await humanClick(page, 'button[type="submit"], input[type="submit"], [data-qa*="submit"], [data-qa*="next"]');
            } else {
                console.log('⚠️  Кнопка подтверждения неактивна');
            }
        } else {
            console.log('ℹ️  Кнопка подтверждения не найдена');
        }
        
        // 3. Дополнительные человеко-подобные действия
        await performHumanLikeActions(page);
        
        console.log('✅ Все действия выполнены!');
        
    } catch (error) {
        console.warn('⚠️  Не удалось выполнить некоторые действия:', error);
    }
}

// Функция для имитации человеческого поведения
export async function performHumanLikeActions(page: Page): Promise<void> {
    console.log('🎭 Имитирую человеческое поведение...');
    
    // Случайный скролл страницы
    await page.evaluate(() => {
        window.scrollTo({
            top: Math.random() * 500,
            behavior: 'smooth'
        });
    });
    await randomDelay(page);
    
    // Случайные движения мыши по странице
    await page.mouse.move(
        Math.random() * 300 + 100,
        Math.random() * 200 + 100,
        { steps: 15 }
    );
    await randomDelay(page);
}

// Универсальная функция для случайных действий на странице
export async function randomHumanActions(page: Page): Promise<void> {
    const actions = [
        async () => {
            // Случайный скролл
            await page.evaluate(() => {
                window.scrollBy({
                    top: (Math.random() - 0.5) * 400,
                    behavior: 'smooth'
                });
            });
        },
        async () => {
            // Движение мыши
            await page.mouse.move(
                Math.random() * 500 + 100,
                Math.random() * 300 + 100,
                { steps: 10 + Math.floor(Math.random() * 10) }
            );
        },
        async () => {
            // Клик по пустой области
            await page.mouse.click(
                Math.random() * 400 + 50,
                Math.random() * 200 + 50,
                { delay: 100 + Math.random() * 100 }
            );
        }
    ];
    
    // Выполняем 1-3 случайных действия
    const numActions = Math.floor(Math.random() * 3) + 1;
    for (let i = 0; i < numActions; i++) {
        const randomAction = actions[Math.floor(Math.random() * actions.length)];
        await randomAction();
        await randomDelay(page, 800, 2000);
    }
}

// Плавный скролл к вакансии по ID
export async function smoothScrollToVacancy(page: Page, vacancyId: string): Promise<void> {
    console.log(`🎯 Плавно скроллю к вакансии ${vacancyId}...`);
    
    try {
        // Сначала проверяем текущий URL - если он изменился, возвращаемся на страницу поиска
        const currentUrl = page.url();
        if (!currentUrl.includes('/search/vacancy')) {
            console.log('⚠️  URL изменился, возвращаюсь на страницу поиска...');
            await page.goBack();
            await randomDelay(page, 2000, 3000);
        }

        // Ищем элемент вакансии по ID или другим атрибутам
        const vacancySelector = `[data-qa="serp-item"][data-qa*="${vacancyId}"], 
                                [data-qa*="${vacancyId}"], 
                                a[href*="${vacancyId}"]`;
        
        const vacancyElement = await page.$(vacancySelector);
        
        if (vacancyElement) {
            // Плавный скролл к элементу
            await vacancyElement.scrollIntoViewIfNeeded();
            await randomDelay(page, 1000, 2000);
            
            // Дополнительный плавный скролл для точности
            await page.evaluate((element) => {
                element.scrollIntoView({ 
                    behavior: 'smooth', 
                    block: 'center',
                    inline: 'nearest'
                });
            }, vacancyElement);
            
            console.log('✅ Успешно проскроллено к вакансии');
        } else {
            console.log('⚠️  Не удалось найти элемент вакансии для скролла');
            // Альтернатива: скроллим немного вниз
            await page.evaluate(() => {
                window.scrollBy({ top: 200, behavior: 'smooth' });
            });
        }
        
        await randomDelay(page, 1500, 2500);
        
    } catch (error) {
        console.log('❌ Ошибка при скролле к вакансии:', error);
    }
}

function buildSearchUrl(config: any): string {
    const baseUrl = 'https://hh.ru/search/vacancy';
    const params = new URLSearchParams({
        text: config.query,
        area: config.area || '1',
        employment: config.employment || '',
        schedule: config.schedule || '',
        search_period: config.searchPeriod || '7'
    });
    
    // Удаляем пустые параметры
    Array.from(params.entries()).forEach(([key, value]) => {
        if (!value) params.delete(key);
    });
    
    return `${baseUrl}?${params.toString()}`;
}

export async function ensureSearchPage(page: Page, searchConfig: any): Promise<void> {
    const currentUrl = page.url();
    const expectedUrl = buildSearchUrl(searchConfig);
    
    // Если URL изменился (применились фильтры или что-то еще)
    if (!currentUrl.includes('/search/vacancy') || currentUrl !== expectedUrl) {
        console.log('🔄 Восстанавливаю страницу поиска...');
        await page.goto(expectedUrl, {
            waitUntil: 'domcontentloaded',
            timeout: 10000
        });
        await randomDelay(page, 2000, 3000);
    }
}

// Безопасная версия без визуального выделения (если все равно возникают ошибки)
export async function smoothScrollToVacancySafe(page: Page, vacancyId: string): Promise<void> {
    console.log('📜 Плавно скроллим к вакансии...');
    
    try {
        await page.evaluate((vid) => {
            // Находим ссылку на вакансию
            const vacancyLink = document.querySelector(`a[href*="/vacancy/${vid}"]`);
            if (vacancyLink) {
                // Находим родительский контейнер вакансии
                const vacancyItem = vacancyLink.closest('[data-qa="serp-item"]') || 
                                   vacancyLink.closest('.serp-item') ||
                                   vacancyLink.parentElement?.parentElement;
                
                if (vacancyItem) {
                    // Просто скроллим без визуальных эффектов
                    vacancyItem.scrollIntoView({ 
                        behavior: 'smooth',
                        block: 'center',
                        inline: 'nearest'
                    });
                }
            }
        }, vacancyId);
        
        // Ждем завершения скролла с человеческой задержкой
        await randomDelay(page, 1000, 2000);
        
        // Случайное небольшое движение после скролла
        await page.mouse.move(
            Math.random() * 100 + 50,
            Math.random() * 100 + 50,
            { steps: 5 + Math.floor(Math.random() * 5) }
        );
        
    } catch (error) {
        console.log('⚠️ Не удалось проскроллить к вакансии:', error);
    }
}

export async function scrollToBottom(page: Page): Promise<boolean> {
    try {
        const canScrollMore = await page.evaluate(() => {
            const scrollableHeight = document.documentElement.scrollHeight;
            const currentScroll = window.scrollY + window.innerHeight;
            return currentScroll < scrollableHeight - 100;
        });
        
        if (canScrollMore) {
            await page.evaluate(() => {
                window.scrollTo({
                    top: document.documentElement.scrollHeight,
                    behavior: 'smooth'
                });
            });
            
            await randomDelay(page, 1000, 2000);
            console.log('⬇️  Проскроллено вниз');
            return true;
        } else {
            console.log('📄 Достигнут конец страницы');
            return false;
        }
    } catch (error) {
        console.log('❌ Ошибка скролла:', error);
        return false;
    }
}
