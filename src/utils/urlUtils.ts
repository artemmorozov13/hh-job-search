export function buildSearchUrl(config: any): string {
    const baseUrl = 'https://hh.ru/search/vacancy';
    const params = new URLSearchParams({
        text: config.query,
        employment: config.employment || '',
        schedule: config.schedule || '',
        search_period: config.searchPeriod || '7'
    });
    
    Array.from(params.entries()).forEach(([key, value]) => {
        if (!value) params.delete(key);
    });
    
    return `${baseUrl}?${params.toString()}`;
}

export function isSearchPage(url: string): boolean {
    return url.includes('/search/vacancy');
}

export function getSearchPageUrl(config: any): string {
    return buildSearchUrl(config);
}