import { Page } from 'playwright';
import { humanDelay } from './delays';

// Функция для человеко-подобного ввода текста
export async function humanType(page: Page, selector: string, text: string): Promise<void> {
    const element = await page.$(selector);
    if (!element) throw new Error(`Элемент ${selector} не найден`);
    
    await element.click();
    await page.waitForTimeout(200 + Math.random() * 300);
    
    // Вводим текст с случайными задержками между символами
    for (const char of text) {
        await page.type(selector, char, { 
            delay: 50 + Math.random() * 100 
        });
    }
    
    await page.waitForTimeout(300 + Math.random() * 500);
}

// Если хочешь оставить человеческое поведение, но быстрее:
export async function fastHumanType(page: Page, selector: string, text: string): Promise<void> {
    const element = await page.$(selector);
    if (!element) throw new Error(`Элемент ${selector} не найден`);
    
    await element.click();
    await page.waitForTimeout(100); // Минимальная задержка
    
    // Быстрый ввод с минимальными задержками
    for (const char of text) {
        await page.type(selector, char, { 
            delay: 10 + Math.random() * 20 // Очень быстро
        });
    }
}

// Функция для человеко-подобного клика
export async function humanClick(page: Page, selector: string): Promise<void> {
    const element = await page.$(selector);
    if (!element) throw new Error(`Элемент ${selector} не найден`);
    
    await element.scrollIntoViewIfNeeded();
    await page.waitForTimeout(humanDelay(300, 800));
    
    const box = await element.boundingBox();
    if (box) {
        // Движение мыши с плавной траекторией
        await page.mouse.move(
            box.x + box.width * (0.3 + Math.random() * 0.4),
            box.y + box.height * (0.3 + Math.random() * 0.4),
            { steps: 10 + Math.floor(Math.random() * 10) }
        );
        await page.waitForTimeout(humanDelay(200, 500));
        
        // Клик со случайной задержкой
        await page.mouse.click(
            box.x + box.width * (0.3 + Math.random() * 0.4),
            box.y + box.height * (0.3 + Math.random() * 0.4),
            { delay: 100 + Math.random() * 100 }
        );
    } else {
        await element.click({ delay: 100 + Math.random() * 100 });
    }
    
    await page.waitForTimeout(humanDelay(500, 1200));
}