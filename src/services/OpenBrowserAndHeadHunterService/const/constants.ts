import { BrowserContextOptions, LaunchOptions } from "playwright"

export const LOGIN_URL = 'https://hh.ru/account/login?role=applicant&backurl=%2F&hhtmFrom=main'

export const BROWSER_WINDOW_SIZE = { width: 1280, height: 720 }

export const LAUNCH_BROWSER_OPTIONS: LaunchOptions = { 
    headless: false,
    slowMo: 300, // Замедляем все действия
    channel: 'chrome',
    args: [
        '--no-sandbox',
        '--disable-blink-features=AutomationControlled', // Скрываем автоматизацию
        '--disable-features=site-per-process' // Убираем некоторые флаги автоматизации
    ]
}

export const BROWSER_CONTEXT_OPTIONS: BrowserContextOptions = {
    viewport: BROWSER_WINDOW_SIZE,
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
    locale: 'ru-RU',
    timezoneId: 'Europe/Moscow'
}
