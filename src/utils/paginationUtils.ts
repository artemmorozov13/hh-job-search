import { Page } from 'playwright';
import { randomDelay } from './delays';

export async function scrollToPagination(page: Page): Promise<void> {
    console.log('📜 Скроллю к пагинации...');
    
    try {
        // Скроллим вниз страницы чтобы пагинация точно была видна
        await page.evaluate(() => {
            window.scrollTo(0, document.body.scrollHeight);
        });
        await randomDelay(page, 1000, 2000);
        
        console.log('✅ Проскроллено к низу страницы');
        
    } catch (error) {
        console.log('❌ Ошибка скролла:', error);
    }
}

export async function checkNextPage(page: Page, currentPage: number): Promise<boolean> {
    try {
        console.log(`🔍 Проверяю наличие страницы ${currentPage + 1}...`);
        
        // Простая проверка: есть ли вообще элементы пагинации
        const paginationElements = await page.$$('[data-qa="pager-page"], [data-qa="pager-next"]');
        
        if (paginationElements.length === 0) {
            console.log('❌ Элементы пагинации не найдены');
            return false;
        }
        
        console.log(`✅ Найдено элементов пагинации: ${paginationElements.length}`);
        
        // Проверяем есть ли неактивные страницы (кроме текущей)
        const inactivePages = await page.$$('[data-qa="pager-page"]:not([aria-current="true"])');
        if (inactivePages.length > 0) {
            console.log(`✅ Найдено неактивных страниц: ${inactivePages.length}`);
            return true;
        }
        
        // Проверяем кнопку "следующая"
        const nextButton = await page.$('[data-qa="pager-next"]');
        if (nextButton && await nextButton.isVisible()) {
            console.log('✅ Найдена кнопка "следующая"');
            return true;
        }
        
        console.log('❌ Следующая страница не найдена');
        return false;
        
    } catch (error) {
        console.log('❌ Ошибка проверки следующей страницы:', error);
        return false;
    }
}

export async function goToNextPage(page: Page): Promise<boolean> {
    try {
        console.log('➡️  Пытаюсь перейти на следующую страницу...');
        
        const currentUrl = page.url();
        console.log(`📄 Текущий URL: ${currentUrl}`);
        
        // Сохраняем текущее количество вакансий для проверки
        const initialVacancies = await page.$$('[data-qa="serp-item"]');
        console.log(`📊 Вакансий на текущей странице: ${initialVacancies.length}`);

        // Стратегия 1: Простой переход по URL следующей страницы
        if (currentUrl.includes('page=')) {
            const urlMatch = currentUrl.match(/page=(\d+)/);
            if (urlMatch) {
                const currentPageNum = parseInt(urlMatch[1]);
                const nextPageNum = currentPageNum + 1;
                const nextPageUrl = currentUrl.replace(`page=${currentPageNum}`, `page=${nextPageNum}`);
                
                console.log(`🔗 Перехожу по URL: ${nextPageUrl}`);
                await page.goto(nextPageUrl, { 
                    waitUntil: 'domcontentloaded',
                    timeout: 15000 
                });
                
                // Увеличиваем таймаут и пробуем разные селекторы
                const success = await waitForPageLoad(page);
                if (success) {
                    console.log('✅ Успешно перешел по URL');
                    return true;
                }
            }
        } else {
            // Если нет параметра page, добавляем его
            const nextPageUrl = currentUrl + (currentUrl.includes('?') ? '&' : '?') + 'page=1';
            console.log(`🔗 Перехожу по URL: ${nextPageUrl}`);
            await page.goto(nextPageUrl, { 
                waitUntil: 'domcontentloaded',
                timeout: 15000 
            });
            
            const success = await waitForPageLoad(page);
            if (success) {
                console.log('✅ Успешно перешел по URL');
                return true;
            }
        }

        // Стратегия 2: Клик по кнопке "следующая" с улучшенным ожиданием
        const nextButtonSelectors = [
            'a[data-qa="pager-next"]',
            '[data-qa="pager-next"]',
            '.pager-next',
            'a[aria-label*="next" i]',
            'a[aria-label*="следующ" i]',
            '.magritte-number-pages-action-icon'
        ];
        
        for (const selector of nextButtonSelectors) {
            try {
                const element = await page.$(selector);
                if (element && await element.isVisible()) {
                    console.log(`🖱️  Кликаю по кнопке: ${selector}`);
                    
                    // Скроллим к элементу перед кликом
                    await element.scrollIntoViewIfNeeded();
                    await randomDelay(page, 500, 1000);
                    
                    // Получаем URL перед кликом
                    const href = await element.getAttribute('href');
                    if (href) {
                        console.log(`🔗 Ссылка кнопки: ${href}`);
                    }
                    
                    await element.click();
                    
                    // Улучшенное ожидание загрузки
                    const success = await waitForPageLoad(page);
                    if (success) {
                        console.log('✅ Успешно перешел по кнопке');
                        return true;
                    }
                }
            } catch (error) {
                console.log(`⚠️  Не удалось кликнуть по ${selector}:`, error);
                continue;
            }
        }
        
        // Стратегия 3: Клик по номеру следующей страницы
        try {
            const currentPageElements = await page.$$('[data-qa="pager-page"][aria-current="true"]');
            let currentPageNumber = 0;
            
            if (currentPageElements.length > 0) {
                const currentText = await currentPageElements[0].textContent();
                currentPageNumber = parseInt(currentText?.trim() || '0');
            }
            
            const nextPageNumber = currentPageNumber + 1;
            console.log(`🔍 Ищу страницу ${nextPageNumber}...`);
            
            // Ищем элемент с текстом следующей страницы
            const nextPageElement = await page.$(`[data-qa="pager-page"]`);
            const allPageElements = await page.$$('[data-qa="pager-page"]');
            
            for (const element of allPageElements) {
                const text = await element.textContent();
                const pageNum = parseInt(text?.trim() || '0');
                if (pageNum === nextPageNumber && await element.isVisible()) {
                    console.log(`🔢 Кликаю по странице ${nextPageNumber}`);
                    
                    await element.scrollIntoViewIfNeeded();
                    await randomDelay(page, 500, 1000);
                    
                    const href = await element.getAttribute('href');
                    if (href) {
                        console.log(`🔗 Ссылка страницы: ${href}`);
                    }
                    
                    await element.click();
                    
                    const success = await waitForPageLoad(page);
                    if (success) {
                        console.log('✅ Успешно перешел по номеру страницы');
                        return true;
                    }
                    break;
                }
            }
        } catch (error) {
            console.log('❌ Ошибка перехода по номеру страницы:', error);
        }
        
        console.log('❌ Все стратегии перехода на следующую страницу не сработали');
        return false;
        
    } catch (error) {
        console.log('❌ Критическая ошибка перехода на следующую страницу:', error);
        return false;
    }
}

// Новая функция: улучшенное ожидание загрузки страницы
async function waitForPageLoad(page: Page): Promise<boolean> {
    console.log('⏳ Ожидаю загрузки страницы...');
    
    try {
        // Ждем немного перед проверкой
        await randomDelay(page, 3000, 5000);
        
        // Пробуем разные селекторы для проверки загрузки
        const loadIndicators = [
            // Селекторы вакансий
            '[data-qa="serp-item"]',
            '.serp-item',
            '[class*="vacancy-serp-item"]',
            // Селекторы пагинации
            '[data-qa="pager-block"]',
            '.magritte-number-pages-container',
            // Общие селекторы
            'body',
            'main',
            '[class*="search"]'
        ];
        
        for (const selector of loadIndicators) {
            try {
                await page.waitForSelector(selector, { timeout: 10000 });
                console.log(`✅ Селектор загружен: ${selector}`);
                
                // Дополнительная проверка что элементы видны
                const elements = await page.$$(selector);
                if (elements.length > 0) {
                    const firstElement = elements[0];
                    if (await firstElement.isVisible()) {
                        console.log(`✅ Элементы видны: ${selector} (${elements.length} шт)`);
                        return true;
                    }
                }
            } catch (error) {
                console.log(`⚠️  Селектор не загружен: ${selector}`);
                continue;
            }
        }
        
        // Проверяем по изменению URL
        const newUrl = page.url();
        console.log(`🔗 Новый URL: ${newUrl}`);
        
        // Если URL изменился, считаем что страница загрузилась
        if (!newUrl.includes('about:blank')) {
            console.log('✅ URL изменился, считаю страницу загруженной');
            return true;
        }
        
        console.log('❌ Не удалось подтвердить загрузку страницы');
        return false;
        
    } catch (error) {
        console.log('❌ Ошибка ожидания загрузки:', error);
        return false;
    }
}

export async function getTotalPages(page: Page): Promise<number> {
    try {
        // Получаем все элементы пагинации
        const pageElements = await page.$$('[data-qa="pager-page"]');
        const pageNumbers: number[] = [];
        
        for (const element of pageElements) {
            const text = await element.textContent();
            const number = parseInt(text?.trim() || '0');
            if (!isNaN(number) && number > 0) {
                pageNumbers.push(number);
            }
        }
        
        const maxPage = pageNumbers.length > 0 ? Math.max(...pageNumbers) : 1;
        console.log(`📊 Найдено страниц в пагинации: ${maxPage}`);
        return maxPage;
        
    } catch (error) {
        console.log('❌ Не удалось определить общее количество страниц');
        return 1;
    }
}