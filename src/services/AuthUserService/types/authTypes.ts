export type AuthMethod = 'phone' | 'email';
export type AuthStep = 'credentials' | 'password' | 'completed';

export interface AuthCredentials {
    phone?: string;
    email?: string;
    password?: string;
}

export interface AuthState {
    method: AuthMethod;
    step: AuthStep;
    credentials: AuthCredentials;
}

export interface AuthOptions {
    // Если true - ждем ручного ввода, если false - автоматизируем
    manualInput?: boolean;
    // Таймаут ожидания ручного ввода (в ms)
    manualTimeout?: number;
    // Данные для автоматической авторизации (опционально)
    autoCredentials?: AuthCredentials;
}