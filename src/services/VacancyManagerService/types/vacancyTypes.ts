export interface Vacancy {
    id: string;
    title: string;
    company: string;
    url: string;
    description: string;
    salary?: string;
    experience?: string;
    skills: string[];
    location?: string;
    date?: string;
}

export interface ProcessedVacancy extends Vacancy {
    processed: boolean;
    processedAt?: Date;
    applicationResult?: 'success' | 'error' | 'skipped';
    error?: string;
}

export interface SearchConfig {
    query: string;
    area?: string;
    experience?: string;
    employment?: string;
    schedule?: string;
    searchPeriod?: string;
    maxVacancies?: number;
}
