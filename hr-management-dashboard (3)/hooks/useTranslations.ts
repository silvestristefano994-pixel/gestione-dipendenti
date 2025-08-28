import { useCallback } from 'react';
import { translations } from '../translations';

export const useTranslations = (language: 'it' | 'en') => {
    const t = useCallback((key: string, placeholders: Record<string, string | number> = {}) => {
        let translation = translations[language][key] || translations['it'][key] || key;
        Object.keys(placeholders).forEach(placeholder => {
            translation = translation.replace(`{${placeholder}}`, String(placeholders[placeholder]));
        });
        return translation;
    }, [language]);
    return { t, language };
};
