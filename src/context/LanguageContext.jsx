import React, { createContext, useContext, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { authAPI } from '../services/api';

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
    const { i18n } = useTranslation();
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        // Load initial language from API or LocalStorage
        const loadLanguage = async () => {
            try {
                // First, check localStorage for user's preference (set by language toggle)
                const storedLang = localStorage.getItem('i18nextLng');

                if (authAPI.isAuthenticated()) {
                    const data = await authAPI.getMe();
                    if (data.user && data.user.settings && data.user.settings.language) {
                        // Only change if localStorage doesn't have a value or if we want to sync from server
                        // For now, prefer localStorage if set, otherwise use server setting
                        if (!storedLang) {
                            i18n.changeLanguage(data.user.settings.language);
                        }
                    }
                }
            } catch (err) {
                console.error("Failed to load language preference", err);
            } finally {
                setIsLoaded(true);
            }
        };
        loadLanguage();
    }, [i18n]);

    // Effect to update DOM when language changes
    useEffect(() => {
        document.documentElement.lang = i18n.language;
        document.documentElement.dir = i18n.language === 'ar' ? 'rtl' : 'ltr';

        if (i18n.language === 'ar') {
            document.documentElement.classList.add('arabic');
        } else {
            document.documentElement.classList.remove('arabic');
        }
    }, [i18n.language]);

    const changeLanguage = async (lang) => {
        i18n.changeLanguage(lang);
        try {
            await authAPI.updateSettings({ language: lang });
        } catch (error) {
            console.error("Failed to save language preference", error);
        }
    };

    // Translation helper (wrapper for i18next t function if needed generally)
    // users should prefer using useTranslation() directly in components, but we keep this for legacy compat if needed
    // or just expose nothing if we migrate everything.
    // For now we expose language and changeLanguage.

    return (
        <LanguageContext.Provider value={{ language: i18n.language, changeLanguage, isLoaded }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => useContext(LanguageContext);
