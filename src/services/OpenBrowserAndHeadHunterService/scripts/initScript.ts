export const initScript = () => {
    Object.defineProperty(navigator, 'webdriver', {
        get: () => undefined,
    });
}