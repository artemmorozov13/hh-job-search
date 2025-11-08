import { processVacancyApplication } from "./services/ApplicationService";
import { authUserWithOptions } from "./services/AuthUserService";
import { openBrowserAndHeadHunter } from "./services/OpenBrowserAndHeadHunterService";
import { VacancyManager } from "./services/VacancyManagerService/classes/VacancyManager";
import { debugPageContent, debugPagination } from "./utils/debugUtils";
import { 
    scrollToPagination, 
    checkNextPage, 
    goToNextPage, 
} from "./utils/paginationUtils";

// Конфигурация поиска
const SEARCH_CONFIG = {
    query: 'React',
    area: '1',
    employment: 'full',
    schedule: 'fullDay', 
    searchPeriod: '7',
    maxPages: 5, // Максимум страниц для парсинга
    maxVacancies: 200
};

// Флаг для тестирования
const TEST_MODE = false;

async function main() {
    let browser: any = null;
    
    try {
        console.log('🚀 Запускаю HH Auto Apply...');
        if (TEST_MODE) {
            console.log('🧪 РЕЖИМ ТЕСТИРОВАНИЯ - отклики не отправляются');
        }
        
        const result = await openBrowserAndHeadHunter();
        browser = result.browser;
        const page = result.page;
        
        console.log('🎯 Перехожу к этапу авторизации...');
        const authSuccess = await authUserWithOptions(page, {
            manualInput: true,
            manualTimeout: 120000
        });
        
        if (authSuccess) {
            console.log('🎉 Успешно авторизованы!');
            await handleVacancyWorkflow(browser, page);
        } else {
            console.log('❌ Авторизация не удалась');
        }
        
        await browser.close();
        console.log('👋 Работа завершена');
        
    } catch (error) {
        console.error('💥 Критическая ошибка:', error);
        if (browser) await browser.close();
    }
}

async function handleVacancyWorkflow(browser: any, page: any): Promise<void> {
    console.log('⏳ Начинаю работу с вакансиями...');
    
    // Создаем менеджер вакансий
    const vacancyManager = new VacancyManager(SEARCH_CONFIG);
    
    try {
        // 1. Переход на страницу поиска
        await navigateToSearchPage(page);
        
        // 2. ДЕБАГ: Проверяем что загрузилось
        await debugPageContent(page);
        
        // 3. 🔄 НОВЫЙ АЛГОРИТМ: Парсим все страницы пагинации
        console.log('📚 Начинаю парсинг всех страниц...');
        await parseAllPages(page, vacancyManager);
        
        // 4. Обработка вакансий
        await processVacancies(browser, page, vacancyManager);
        
        // 5. Финальная статистика
        await showFinalStats(vacancyManager);
        
    } catch (error) {
        console.error('❌ Ошибка в workflow вакансий:', error);
    }
}

async function navigateToSearchPage(page: any): Promise<void> {
    console.log('🔍 Перехожу на страницу поиска вакансий...');
    
    const searchUrl = buildSearchUrl(SEARCH_CONFIG);
    console.log(`📄 URL поиска: ${searchUrl}`);
    
    await page.goto(searchUrl, {
        waitUntil: 'domcontentloaded',
        timeout: 15000
    });
    
    await page.waitForTimeout(3000);
    console.log('✅ Успешно перешел на страницу поиска');
}

// 🔄 НОВАЯ ФУНКЦИЯ: Парсинг всех страниц пагинации
async function parseAllPages(page: any, vacancyManager: VacancyManager): Promise<void> {
    console.log('🎯 Начинаю парсинг всех страниц пагинации...');
    
    let currentPage = 0;
    const maxPages = SEARCH_CONFIG.maxPages || 5;
    
    // Парсим первую страницу
    console.log(`\n📄 Страница 1/${maxPages}`);
    const firstPageVacancies = await vacancyManager.loadVacanciesFromCurrentPage(page);
    console.log(`✅ Собрано вакансий: ${firstPageVacancies.length}`);
    
    // Парсим остальные страницы
    while (currentPage < maxPages - 1) {
        // Скроллим к пагинации
        await scrollToPagination(page);
        
        // Переходим на следующую страницу
        const success = await goToNextPage(page);
        if (!success) {
            console.log('🏁 Достигнут конец пагинации или ошибка перехода');
            break;
        }
        
        currentPage++;
        console.log(`\n📄 Страница ${currentPage + 1}/${maxPages}`);
        
        // Парсим вакансии с новой страницы
        const pageVacancies = await vacancyManager.loadVacanciesFromCurrentPage(page);
        console.log(`✅ Собрано вакансий: ${pageVacancies.length}`);
        
        // Короткая пауза
        await page.waitForTimeout(2000 + Math.random() * 2000);
    }
    
    const totalVacancies = vacancyManager.getAllVacancies().length;
    console.log(`\n🎉 Парсинг завершен! Всего собрано вакансий: ${totalVacancies}`);
}

// Обработка собранных вакансий
async function processVacancies(browser: any, page: any, vacancyManager: VacancyManager): Promise<void> {
    console.log('🎯 Начинаю обработку собранных вакансий...');
    
    const vacancies = vacancyManager.getUnprocessedVacancies();
    console.log(`📋 Буду обрабатывать ${vacancies.length} вакансий`);
    
    let processedCount = 0;
    
    for (const vacancy of vacancies) {
        processedCount++;
        console.log(`\n📋 [${processedCount}/${vacancies.length}] Обрабатываю: ${vacancy.title}`);
        console.log(`🏢 Компания: ${vacancy.company}`);
        console.log(`💰 Зарплата: ${vacancy.salary || 'не указана'}`);
        
        // Переходим на страницу вакансии (открываем в новой вкладке через processVacancyApplication)
        if (TEST_MODE) {
            console.log('🧪 ТЕСТОВЫЙ РЕЖИМ - отклик не отправляется');
            vacancyManager.markAsProcessed(vacancy.id, 'skipped', 'test_mode');
        } else {
            try {
                const result = await processVacancyApplication(browser, vacancy, page);
                
                if (result.success) {
                    console.log('✅ Отклик успешно отправлен');
                    vacancyManager.markAsProcessed(vacancy.id, 'success');
                } else {
                    console.log('❌ Ошибка отправки отклика:', result.error);
                    vacancyManager.markAsProcessed(vacancy.id, 'error', result.error);
                }
            } catch (error) {
                console.error('💥 Критическая ошибка:', error);
                vacancyManager.markAsProcessed(vacancy.id, 'error', error instanceof Error ? error.message : 'Unknown error');
            }
        }
        
        // Пауза между вакансиями
        if (processedCount < vacancies.length) {
            const delay = 5000 + Math.random() * 5000;
            console.log(`⏳ Жду ${Math.round(delay / 1000)} сек перед следующей вакансией...`);
            await page.waitForTimeout(delay);
        }
    }
    
    console.log(`\n✅ Обработка завершена. Обработано вакансий: ${processedCount}`);
}

async function showFinalStats(vacancyManager: VacancyManager): Promise<void> {
    const stats = vacancyManager.getStats();
    
    console.log('\n📊 ФИНАЛЬНАЯ СТАТИСТИКА:');
    console.log(`📋 Всего вакансий: ${stats.total}`);
    console.log(`✅ Успешных откликов: ${stats.success}`);
    console.log(`❌ Ошибок: ${stats.errors}`);
    console.log(`⏭️  Пропущено: ${stats.skipped}`);
    console.log(`🔄 Осталось: ${stats.remaining}`);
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
    
    Array.from(params.entries()).forEach(([key, value]) => {
        if (!value) params.delete(key);
    });
    
    return `${baseUrl}?${params.toString()}`;
}

process.on('SIGINT', () => {
    console.log('\n🛑 Прерывание работы...');
    process.exit(0);
});

main().catch(console.error);