import { Page } from 'playwright';
import { ProcessedVacancy, SearchConfig } from '../types/vacancyTypes';
import { parseVacanciesFromPage } from '../scripts/parseVacancies';

export class VacancyManager {
    private vacancies: ProcessedVacancy[] = [];
    private searchConfig: SearchConfig;

    constructor(searchConfig: SearchConfig) {
        this.searchConfig = searchConfig;
    }

    // 🔄 НОВЫЙ МЕТОД: Загрузка вакансий с текущей страницы (без очистки предыдущих)
    async loadVacanciesFromCurrentPage(page: Page): Promise<ProcessedVacancy[]> {
        console.log('🔍 Парсим вакансии с текущей страницы...');
        console.log(`📄 Текущий URL: ${page.url()}`);
        
        const newVacancies = await parseVacanciesFromPage(page, this.searchConfig.maxVacancies);
        
        // Добавляем только уникальные вакансии
        const uniqueNewVacancies = newVacancies.filter(newVac => 
            !this.vacancies.some(existing => existing.id === newVac.id)
        );

        // Добавляем новые вакансии в состояние
        const processedNewVacancies: ProcessedVacancy[] = uniqueNewVacancies.map(vacancy => ({
            ...vacancy,
            processed: false
        }));

        this.vacancies = [...this.vacancies, ...processedNewVacancies];
        
        console.log(`✅ Найдено новых вакансий: ${processedNewVacancies.length}`);
        console.log(`📊 Всего в базе: ${this.vacancies.length} вакансий`);
        
        return this.vacancies;
    }

    // Старый метод (можно оставить для обратной совместимости)
    async loadVacancies(page: Page): Promise<ProcessedVacancy[]> {
        return this.loadVacanciesFromCurrentPage(page);
    }

    // Получение следующей непроцессенной вакансии
    getNextVacancy(): ProcessedVacancy | null {
        const nextVacancy = this.vacancies.find(v => !v.processed);
        return nextVacancy || null;
    }

    // Отметка вакансии как обработанной
    markAsProcessed(vacancyId: string, result: 'success' | 'error' | 'skipped', error?: string): void {
        const vacancyIndex = this.vacancies.findIndex(v => v.id === vacancyId);
        if (vacancyIndex !== -1) {
            this.vacancies[vacancyIndex] = {
                ...this.vacancies[vacancyIndex],
                processed: true,
                processedAt: new Date(),
                applicationResult: result,
                error
            };
        }
    }

    // Получение статистики
    getStats() {
        const total = this.vacancies.length;
        const processed = this.vacancies.filter(v => v.processed).length;
        const success = this.vacancies.filter(v => v.applicationResult === 'success').length;
        const errors = this.vacancies.filter(v => v.applicationResult === 'error').length;
        const skipped = this.vacancies.filter(v => v.applicationResult === 'skipped').length;

        return {
            total,
            processed,
            success,
            errors,
            skipped,
            remaining: total - processed
        };
    }

    // Получение всех вакансий
    getAllVacancies(): ProcessedVacancy[] {
        return [...this.vacancies];
    }

    // Получение непроцессенных вакансий
    getUnprocessedVacancies(): ProcessedVacancy[] {
        return this.vacancies.filter(v => !v.processed);
    }

    // Очистка обработанных вакансий
    clearProcessed(): void {
        this.vacancies = this.vacancies.filter(v => !v.processed);
    }
}