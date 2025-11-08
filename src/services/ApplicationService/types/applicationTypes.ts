export interface ApplicationResult {
    vacancyId: string;
    success: boolean;
    coverLetter?: string;
    error?: string;
    timestamp: Date;
}

export interface ApplicationConfig {
    coverLetter: string;
    delayBetweenApplications: {
        min: number;
        max: number;
    };
    maxRetries: number;
}

export interface ApplicationStepResult {
    success: boolean;
    error?: string;
    data?: any;
}