import { Page } from 'playwright';

export async function debugPageContent(page: Page): Promise<void> {
    console.log('\n🐛 ДЕТАЛЬНАЯ ДЕБАГ ИНФОРМАЦИЯ О СТРАНИЦЕ:');
    
    const pageInfo = await page.evaluate(() => {
        // Проверяем различные селекторы
        const checkSelectors = (selectors: string[]) => {
            return selectors.map(selector => {
                const elements = document.querySelectorAll(selector);
                return {
                    selector,
                    count: elements.length,
                    sample: elements.length > 0 ? 
                        Array.from(elements).slice(0, 3).map(el => ({
                            text: el.textContent?.trim().substring(0, 100),
                            classes: Array.from(el.classList),
                            attributes: Array.from(el.attributes).map(attr => ({
                                name: attr.name,
                                value: attr.value.substring(0, 50)
                            })).filter(attr => attr.name.includes('data-qa') || attr.name.includes('class'))
                        })) : []
                };
            });
        };
        
        const selectorsToCheck = [
            '[data-qa="serp-item"]',
            '[data-qa="vacancy-serp__item"]',
            '.serp-item',
            '[class*="vacancy"]',
            'a[href*="/vacancy/"]',
            '[data-qa="serp-item__title"]'
        ];
        
        return {
            url: window.location.href,
            title: document.title,
            selectors: checkSelectors(selectorsToCheck),
            hasVacancyText: document.body.textContent?.includes('вакансия') || false,
            totalLinks: document.querySelectorAll('a').length,
            vacancyLinks: document.querySelectorAll('a[href*="/vacancy/"]').length
        };
    });
    
    console.log(`📍 Текущий URL: ${pageInfo.url}`);
    console.log(`📄 Заголовок страницы: ${pageInfo.title}`);
    console.log(`📝 Есть текст "вакансия": ${pageInfo.hasVacancyText}`);
    console.log(`🔗 Всего ссылок: ${pageInfo.totalLinks}`);
    console.log(`🔗 Ссылок на вакансии: ${pageInfo.vacancyLinks}`);
    
    console.log('\n🔍 РЕЗУЛЬТАТЫ ПОИСКА СЕЛЕКТОРОВ:');
    pageInfo.selectors.forEach(info => {
        console.log(`  ${info.selector}: найдено ${info.count} элементов`);
        if (info.count > 0 && info.sample.length > 0) {
            console.log(`    Примеры (первые ${info.sample.length}):`);
            info.sample.forEach((sample, index) => {
                console.log(`      ${index + 1}. Текст: "${sample.text}"`);
                if (sample.classes.length > 0) {
                    console.log(`         Классы: ${sample.classes.join(', ')}`);
                }
                if (sample.attributes.length > 0) {
                    console.log(`         Атрибуты:`, sample.attributes);
                }
            });
        }
    });
    
    // Сохраняем скриншот для визуальной проверки
    await page.screenshot({ path: 'debug-page.png', fullPage: false });
    console.log('📸 Скриншот сохранен как debug-page.png\n');
}

export async function debugPagination(page: Page): Promise<void> {
    console.log('\n🐛 ДЕБАГ ПАГИНАЦИИ:');
    
    // Текущий URL
    console.log(`📍 Текущий URL: ${page.url()}`);
    
    // Ищем все элементы связанные с пагинацией
    const paginationSelectors = [
        '[data-qa="pager-block"]',
        '[data-qa="pager-page"]',
        '[data-qa="pager-next"]',
        '.magritte-number-pages-container',
        '.pager',
        '.bloko-pager',
        '[class*="pagination"]'
    ];
    
    for (const selector of paginationSelectors) {
        const elements = await page.$$(selector);
        console.log(`🔍 Селектор "${selector}": найдено ${elements.length} элементов`);
        
        for (let i = 0; i < Math.min(elements.length, 3); i++) {
            try {
                const element = elements[i];
                const text = await element.textContent();
                const href = await element.getAttribute('href');
                const ariaCurrent = await element.getAttribute('aria-current');
                const isVisible = await element.isVisible();
                
                console.log(`   ${i + 1}. Текст: "${text}", href: "${href}", aria-current: "${ariaCurrent}", visible: ${isVisible}`);
            } catch (error) {
                console.log(`   ${i + 1}. Ошибка получения данных: ${error}`);
            }
        }
    }
    
    // Проверяем есть ли параметр page в URL
    const url = page.url();
    const pageMatch = url.match(/page=(\d+)/);
    if (pageMatch) {
        console.log(`📄 Текущая страница из URL: ${pageMatch[1]}`);
    } else {
        console.log('📄 Параметр page не найден в URL');
    }
}
