import { chromium, Browser, Page } from 'playwright';
import { BROWSER_CONTEXT_OPTIONS, LAUNCH_BROWSER_OPTIONS, LOGIN_URL } from '../const/constants';
import { humanDelay } from '../../../utils/delays';
import { performRequiredClicks } from '../../../utils/humanActions'; // Импортируем из utils
import { initScript } from './initScript';

interface OpenWebClientReturnValue {
    browser: Browser;
    page: Page;
}

export async function openBrowserAndHeadHunter(): Promise<OpenWebClientReturnValue> {
    console.log(`🌐 Открываю браузер для: ${LOGIN_URL}`);
    
    try {
        const browser = await chromium.launch(LAUNCH_BROWSER_OPTIONS);
        const context = await browser.newContext(BROWSER_CONTEXT_OPTIONS);
        await context.addInitScript(initScript);
        
        const page = await context.newPage();
        
        console.log('🔄 Загружаю страницу...');
        await page.goto(LOGIN_URL, { 
            waitUntil: 'domcontentloaded',
            timeout: 30000 
        });
        
        await page.waitForTimeout(humanDelay());
        
        // Используем вынесенную функцию
        await performRequiredClicks(page);
        
        console.log('✅ Браузер успешно открыт и подготовлен!');
        
        return { browser, page };
        
    } catch (error) {
        console.error('❌ Ошибка при открытии браузера:', error);
        throw error;
    }
}