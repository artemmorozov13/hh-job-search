// Базовая случайная задержка
export function humanDelay(min: number = 500, max: number = 1500): number {
    return Math.random() * (max - min) + min;
}

// Задержка для использования с page.waitForTimeout
export async function randomDelay(page: any, min: number = 500, max: number = 1500): Promise<void> {
    const delay = humanDelay(min, max);
    await page.waitForTimeout(delay);
}

// Человеко-подобная задержка с диапазоном
export async function humanLikeDelay(page: any, min: number = 1000, max: number = 3000): Promise<void> {
    const delay = humanDelay(min, max);
    await page.waitForTimeout(delay);
}
