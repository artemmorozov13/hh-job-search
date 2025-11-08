import { AuthCredentials, AuthState } from "../types/authTypes";

// Состояние авторизации
export let authState: AuthState = {
    method: 'email',
    step: 'credentials',
    credentials: {}
};

// Вспомогательные функции для управления состоянием
export function getAuthState(): AuthState {
    return { ...authState };
}

export function resetAuthState(): void {
    authState = {
        method: 'email',
        step: 'credentials',
        credentials: {}
    };
}

export function updateAuthCredentials(credentials: Partial<AuthCredentials>): void {
    authState.credentials = { ...authState.credentials, ...credentials };
}

// Добавь эти функции для обновления метода и шага
export function setAuthMethod(method: AuthState['method']): void {
    authState.method = method;
}

export function setAuthStep(step: AuthState['step']): void {
    authState.step = step;
}