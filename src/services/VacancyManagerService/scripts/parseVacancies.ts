import { Page } from 'playwright';
import { Vacancy } from '../types/vacancyTypes';
import { randomDelay } from '../../../utils/delays';

export async function parseVacanciesFromPage(page: Page, maxVacancies: number = 20): Promise<Vacancy[]> {
    console.log('🔍 Парсим вакансии со страницы...');
    
    try {
        // Проверяем что мы на правильной странице поиска
        const currentUrl = page.url();
        if (!currentUrl.includes('/search/vacancy')) {
            console.log('⚠️  Не на странице поиска, текущий URL:', currentUrl);
            return [];
        }

        // Ждем загрузки вакансий с новыми селекторами
        await waitForVacancies(page);
        await randomDelay(page, 2000, 3000);
        
        // Пробуем новые селекторы
        const vacancies = await tryMultipleSelectors(page, maxVacancies);
        
        console.log(`✅ Найдено вакансий: ${vacancies.length}`);
        
        return vacancies;
        
    } catch (error) {
        console.error('❌ Ошибка парсинга вакансий:', error);
        return [];
    }
}

async function waitForVacancies(page: Page): Promise<void> {
    const selectors = [
        '[data-qa="serp-item"]',
        '.serp-item', 
        '[data-qa="vacancy-serp__vacancy"]',
        '[class*="vacancy-serp-item"]',
        'div[class*="vacancy"]'
    ];
    
    for (const selector of selectors) {
        try {
            await page.waitForSelector(selector, { timeout: 8000 });
            console.log(`✅ Найден селектор: ${selector}`);
            return;
        } catch {
            console.log(`❌ Селектор не найден: ${selector}`);
            continue;
        }
    }
    
    console.log('🔍 Ищу вакансии по структуре контента...');
    await page.waitForSelector('body', { timeout: 10000 });
}

async function tryMultipleSelectors(page: Page, maxVacancies: number): Promise<Vacancy[]> {
    const selectors = [
        '[data-qa="serp-item"]',
        '.serp-item',
        '[data-qa="vacancy-serp__vacancy"]',
        'div[class*="vacancy-serp-item"]',
        'article[class*="vacancy"]'
    ];
    
    for (const selector of selectors) {
        try {
            const elementCount = await page.$$eval(selector, elements => elements.length);
            console.log(`🔍 Селектор "${selector}": найдено ${elementCount} элементов`);
            
            if (elementCount > 0) {
                const vacancies = await extractVacanciesWithSelector(page, selector, maxVacancies);
                if (vacancies.length > 0) {
                    console.log(`✅ Успешно спарсено через селектор: ${selector}`);
                    return vacancies;
                }
            }
        } catch (error) {
            console.log(`⚠️ Не удалось спарсить через ${selector}:`, error);
            continue;
        }
    }
    
    console.log('🔄 Пробую альтернативный метод парсинга...');
    return await parseByContentStructure(page, maxVacancies);
}

async function extractVacanciesWithSelector(page: Page, selector: string, maxVacancies: number): Promise<Vacancy[]> {
    return await page.$$eval(selector, (items, max) => {
        return items.slice(0, max).map(item => {
            // Селекторы для заголовка
            const titleElement = 
                item.querySelector('[data-qa="serp-item__title"]') ||
                item.querySelector('[data-qa="vacancy-serp__vacancy-title"]') ||
                item.querySelector('a.bloko-link') ||
                item.querySelector('a[href*="/vacancy/"]') ||
                item.querySelector('h3 a') ||
                item.querySelector('a[class*="title"]');

            // Селекторы для компании
            const companyElement = 
                item.querySelector('[data-qa="vacancy-serp__vacancy-employer"]') ||
                item.querySelector('[data-qa="bloko-header-2"]') ||
                item.querySelector('.vacancy-serp-item__meta-info-company') ||
                item.querySelector('[class*="employer"]') ||
                item.querySelector('[class*="company"]');

            // ОБНОВЛЕННЫЕ СЕЛЕКТОРЫ ДЛЯ ЗАРПЛАТЫ
            const salaryElement = 
                item.querySelector('[data-qa="vacancy-serp__vacancy-compensation"]') ||
                item.querySelector('.compensation-text') ||
                item.querySelector('[class*="compensation"]') ||
                item.querySelector('[class*="salary"]') ||
                item.querySelector('.bloko-header-section-3') || // Часто используется для зарплат
                item.querySelector('[data-qa*="compensation"]');

            const link = titleElement?.getAttribute('href');
            
            let id = '';
            if (link) {
                const match = link.match(/vacancy\/(\d+)/);
                id = match ? match[1] : Math.random().toString(36).substr(2, 9);
            } else {
                id = Math.random().toString(36).substr(2, 9);
            }

            // Функция для безопасного извлечения текста
            const getText = (element: Element | null): string => {
                if (!element) return '';
                const clone = element.cloneNode(true) as Element;
                // Удаляем ненужные дочерние элементы
                clone.querySelectorAll('span, div, button').forEach(el => {
                    if (el.getAttribute('data-qa')?.includes('address') || 
                        el.textContent?.includes('·')) {
                        el.remove();
                    }
                });
                return clone.textContent?.trim() || '';
            };

            // ОСНОВНОЕ ИСПРАВЛЕНИЕ: Правильно извлекаем зарплату
            const getSalaryText = (element: Element | null): string => {
                if (!element) return '';
                
                // Для зарплаты берем только непосредственный текст элемента
                // без рекурсивного поиска в дочерних элементах
                let salaryText = element.textContent?.trim() || '';
                
                // Фильтруем текст, который слишком похож на заголовок
                if (salaryText.length > 50 || 
                    salaryText.includes('Fullstack') || 
                    salaryText.includes('Frontend') ||
                    salaryText.includes('Разработчик')) {
                    return '';
                }
                
                // Проверяем, что это похоже на зарплату (содержит цифры или валюту)
                const salaryPattern = /[\d\s₽$€£¥]|от\s*\d|до\s*\d|–|-/;
                if (!salaryPattern.test(salaryText)) {
                    return '';
                }
                
                return salaryText;
            };

            const title = getText(titleElement);
            const company = getText(companyElement);
            const salary = getSalaryText(salaryElement);

            // Фильтруем мусорные элементы
            if (!title || title.length < 5 || !link || !link.includes('/vacancy/')) {
                return null;
            }

            return {
                id,
                title,
                company: company || 'Не указано',
                url: link.startsWith('http') ? link : `https://hh.ru${link}`,
                salary: salary || '',
                description: '',
                experience: '',
                skills: []
            };
        }).filter(v => v !== null);
    }, maxVacancies);
}

// Альтернативный метод парсинга по структуре контента
async function parseByContentStructure(page: Page, maxVacancies: number): Promise<Vacancy[]> {
    return await page.evaluate((max) => {
        const vacancies: Vacancy[] = [];
        
        // Ищем все ссылки на вакансии с правильным data-qa атрибутом
        const vacancyLinks = Array.from(document.querySelectorAll('a[data-qa="serp-item__title"]'));
        
        vacancyLinks.forEach(link => {
            if (vacancies.length >= max) return;
            
            const href = link.getAttribute('href');
            if (!href) return;
            
            // Пропускаем ссылки, которые не ведут напрямую к вакансии
            if (!href.match(/\/vacancy\/\d+/)) {
                return;
            }
            
            // Находим родительский контейнер вакансии
            let container = link.closest('[data-qa="serp-item"]') || 
                           link.closest('.serp-item') ||
                           link.closest('div[class*="vacancy"]') ||
                           link.parentElement?.parentElement;
            
            if (!container) return;
            
            // Извлекаем заголовок
            const title = link.textContent?.trim();
            if (!title || title.length < 5) return;
            
            // Ищем компанию
            let company = '';
            const companyEl = container.querySelector('[data-qa="vacancy-serp__vacancy-employer"]');
            if (companyEl) {
                company = companyEl.textContent?.trim() || '';
            }
            
            // Ищем зарплату - ОБНОВЛЕННЫЙ ПОИСК
            let salary = '';
            const salaryEl = container.querySelector('[data-qa="vacancy-serp__vacancy-compensation"]');
            if (salaryEl) {
                salary = salaryEl.textContent?.trim() || '';
                
                // Дополнительная проверка: если текст слишком длинный, вероятно это не зарплата
                if (salary.length > 50 || salary.includes(title.substring(0, 10))) {
                    salary = '';
                }
            }
            
            // Извлекаем ID из URL
            const match = href.match(/vacancy\/(\d+)/);
            const id = match ? match[1] : Math.random().toString(36).substr(2, 9);
            
            vacancies.push({
                id,
                title,
                company: company || 'Не указано',
                url: href.startsWith('http') ? href : `https://hh.ru${href}`,
                salary,
                description: '',
                experience: '',
                skills: []
            });
        });
        
        return vacancies;
    }, maxVacancies);
}