import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
    const [theme, setTheme] = useState('dark');
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        const loadTheme = async () => {
            try {
                if (authAPI.isAuthenticated()) {
                    const data = await authAPI.getMe();
                    if (data.user && data.user.settings) {
                        if (data.user.settings.theme) setTheme(data.user.settings.theme);

                        // Apply other accessibility settings here if needed or separate context
                        // For simplicity, we just handle them in the component that loads them or here
                        // Let's stick to theme primary logic here
                        applyAccessibility(data.user.settings);
                    }
                }
            } catch (error) {
                console.error("Failed to load theme", error);
            } finally {
                setIsLoaded(true);
            }
        };
        loadTheme();
    }, []);

    const applyAccessibility = (settings) => {
        const body = document.body;
        if (settings.highContrast) body.classList.add('high-contrast');
        else body.classList.remove('high-contrast');

        if (settings.largeText) body.classList.add('large-text');
        else body.classList.remove('large-text');

        if (settings.reduceMotion) body.classList.add('reduce-motion');
        else body.classList.remove('reduce-motion');
    }

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);

        // Handle Background Image for Light Mode
        if (theme === 'light') {
            document.body.style.backgroundImage = "url('/assets/images/light-bg.png')";
            document.body.style.backgroundSize = "cover";
            document.body.style.backgroundRepeat = "no-repeat";
            document.body.style.backgroundAttachment = "fixed";
            document.body.style.backgroundPosition = "center";
        } else {
            document.body.style.backgroundImage = "none";
        }

    }, [theme]);

    const changeTheme = async (newTheme) => {
        setTheme(newTheme);
        try {
            await authAPI.updateSettings({ theme: newTheme });
        } catch (error) {
            console.error("Failed to save theme", error);
        }
    };

    return (
        <ThemeContext.Provider value={{ theme, changeTheme, isLoaded }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => useContext(ThemeContext);
