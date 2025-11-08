import { ApplicationConfig } from '../types/applicationTypes';

export const DEFAULT_APPLICATION_CONFIG: ApplicationConfig = {
    coverLetter: `Здравствуйте

Фронтенд:
1. React.js
2. TypeScript (включая Generics)
3. Redux Toolkit, Mobx
4. Tanstack Query
5. Storybook
6. TailwindCSS
7. React-Hook-Form
8. Zod
9. i18next
10. Vite / Webpack
11. Playwright
12. Jest
13. React Testing Library

Бэкенд:
1. NodeJS
2. NestJS
3. nx
4. grpc
5. Redis
6. Postgres
7. Typeorm
8. Docker`,

    delayBetweenApplications: {
        min: 3000,
        max: 7000
    },
    
    maxRetries: 2
};

export const APPLICATION_SELECTORS = {
    // Основные селекторы
    RESPONSE_BUTTON: '[data-qa="vacancy-response-link-top"]',
    COVER_LETTER_INPUT: '[data-qa="vacancy-response-popup-form-letter-input"]',
    SUBMIT_BUTTON: '[data-qa="vacancy-response-submit-popup"]',
    SUCCESS_INDICATOR: '[data-qa="vacancy-serp__vacancy_response-success"]',
    
    // Селекторы для модального окна отклика
    MODAL_DIALOG: [
        '.magritte-modal',
        '[role="dialog"]',
        '[aria-labelledby]',
        '.magritte-size-medium',
        '.magritte-modal___RAW6S'
    ],
    
    // Селекторы для всплывающих окон и фильтров (мешающих элементов)
    POPUP_INTERFERENCES: {
        // Фильтры и попапы
        FILTERS_MODAL: [
            '[data-qa="search-filters"]',
            '.bloko-modal',
            '.supernova-modal',
            '[class*="filters"]',
            '[class*="filter"]'
        ],
        // Окно выбора региона
        REGION_POPUP: [
            '[data-qa="region-selection"]',
            '[class*="region"]',
            '[class*="location"]',
            '.bloko-modal__region'
        ],
        // Рекламные баннеры
        ADS_POPUP: [
            '[data-qa="ad"]',
            '.ad',
            '.banner',
            '[class*="promo"]'
        ],
        // Уведомления и предупреждения
        NOTIFICATION_POPUP: [
            '[data-qa="notification"]',
            '.notification',
            '.alert',
            '[class*="notice"]'
        ],
        // Кнопки закрытия попапов
        CLOSE_BUTTONS: [
            '[data-qa="bloko-modal-close"]',
            '.bloko-modal-close',
            '.supernova-modal-close',
            '[aria-label="Закрыть"]',
            '[class*="close"]',
            'button[aria-label*="закрыть"]'
        ]
    },
    
    // Селекторы для парсинга вакансий (обновленные)
    VACANCY_PARSING: {
        // Контейнеры вакансий
        VACANCY_CONTAINERS: [
            '[data-qa="vacancy-serp__item"]',
            '.serp-item',
            '[class*="vacancy-serp-item"]',
            '.vacancy-serp-item',
            '[data-qa="serp-item"]'
        ],
        // Заголовки вакансий
        VACANCY_TITLES: [
            '[data-qa="serp-item__title"]',
            '.serp-item__title',
            'a.bloko-link',
            'a[href*="/vacancy/"]'
        ],
        // Компании
        VACANCY_COMPANIES: [
            '[data-qa="vacancy-serp__vacancy-employer"]',
            '.vacancy-serp-item__meta-info-company',
            '.bloko-text[class*="employer"]'
        ],
        // Зарплаты
        VACANCY_SALARIES: [
            '[data-qa="vacancy-serp__vacancy-compensation"]',
            '.vacancy-serp-item__compensation',
            '.bloko-header-section-3'
        ]
    },
    
    // Альтернативные селекторы для поиска
    ALTERNATIVE_SELECTORS: {
        MODAL_DIALOG: [
            '.magritte-modal',
            '[role="dialog"]',
            '[aria-labelledby]',
            '.magritte-size-medium',
            '.magritte-modal___RAW6S'
        ],
        COVER_LETTER_INPUT: [
            '[data-qa="vacancy-response-popup-form-letter-input"]',
            'textarea[aria-labelledby*="input-label"]',
            '.magritte-native-element',
            'textarea.magritte-side-padding'
        ],
        SUBMIT_BUTTON: [
            '[data-qa="vacancy-response-submit-popup"]',
            'button[type="submit"]',
            '.magritte-button_style-accent',
            'button[form="RESPONSE_MODAL_FORM_ID"]'
        ],
        RESPONSE_BUTTON: [
            '[data-qa="vacancy-response-link-top"]',
            'a[href*="vacancy_response"]',
            '.magritte-button_style-accent'
        ],
        SUCCESS_INDICATOR: [
            '[data-qa="vacancy-serp__vacancy_response-success"]',
            '[class*="success"]',
            '[class*="applied"]',
            '.bloko-button_disabled'
        ],
        ADDITIONAL_QUESTIONS: [
            '[data-qa*="question"]',
            '[class*="question"]',
            '.vacancy-response-popup-questions'
        ]
    }
} as const;