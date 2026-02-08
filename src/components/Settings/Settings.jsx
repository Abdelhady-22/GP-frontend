import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { authAPI } from '../../services/api';
import { useTheme } from '../../context/ThemeContext';
import Navbar from '../Layout/Navbar';
import './Settings.css';

function Settings() {
    const navigate = useNavigate();
    const { t, i18n } = useTranslation();
    const { theme, changeTheme } = useTheme();

    // Local state for other settings not in context
    const [settings, setSettings] = useState({
        pushNotifications: true,
        emailUpdates: false,
        highContrast: false,
        largeText: false,
        reduceMotion: false
    });

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        try {
            const data = await authAPI.getMe();
            if (data.user && data.user.settings) {
                // We only set the non-global settings here
                setSettings(prev => ({
                    ...prev,
                    pushNotifications: data.user.settings.pushNotifications ?? true,
                    emailUpdates: data.user.settings.emailUpdates ?? false,
                    highContrast: data.user.settings.highContrast ?? false,
                    largeText: data.user.settings.largeText ?? false,
                    reduceMotion: data.user.settings.reduceMotion ?? false
                }));
            }
        } catch (error) {
            console.error("Failed to load settings", error);
        } finally {
            setLoading(false);
        }
    };

    // Helper for accessibility DOM updates (still local for now)
    const applyAccessibility = (newSettings) => {
        const body = document.body;
        if (newSettings.highContrast) body.classList.add('high-contrast');
        else body.classList.remove('high-contrast');

        if (newSettings.largeText) body.classList.add('large-text');
        else body.classList.remove('large-text');

        if (newSettings.reduceMotion) body.classList.add('reduce-motion');
        else body.classList.remove('reduce-motion');
    }

    const handleToggle = async (key) => {
        const newValue = !settings[key];
        const newSettings = { ...settings, [key]: newValue };
        setSettings(newSettings);
        applyAccessibility(newSettings);

        try {
            await authAPI.updateSettings({ [key]: newValue });
        } catch (error) {
            console.error("Failed to update setting", error);
            // Revert on error
            setSettings({ ...settings, [key]: !newValue });
            applyAccessibility({ ...settings, [key]: !newValue });
        }
    };

    const handleLanguageChange = async (lang) => {
        // i18next handles the DOM updates via our setup in i18n.js / LanguageContext
        // We just need to trigger the change and persist it
        await i18n.changeLanguage(lang);
        try {
            await authAPI.updateSettings({ language: lang });
        } catch (error) {
            console.error("Failed to update language", error);
        }
    };

    const handleThemeChange = async (newTheme) => {
        // ThemeContext handles DOM updates
        await changeTheme(newTheme);
    };

    return (
        <div className="settings-container fade-in">
            <Navbar />

            <div className="settings-header">
                <button className="back-btn" onClick={() => navigate('/dashboard')}>
                    ← {t('common.back')}
                </button>
                <h1>{t('settings.title')}</h1>
            </div>

            <div className="settings-content">
                {/* Language */}
                <div className="settings-section">
                    <h2 className="settings-section-title">{t('settings.language.title')}</h2>
                    <div className="settings-options">
                        <button
                            className={`language-btn ${i18n.language === 'en' ? 'active' : ''}`}
                            onClick={() => handleLanguageChange('en')}
                        >
                            {t('settings.language.en')}
                        </button>
                        <button
                            className={`language-btn ${i18n.language === 'ar' ? 'active' : ''}`}
                            onClick={() => handleLanguageChange('ar')}
                        >
                            {t('settings.language.ar')}
                        </button>
                    </div>
                </div>

                {/* Theme */}
                <div className="settings-section">
                    <h2 className="settings-section-title">{t('settings.theme.title')}</h2>
                    <div className="settings-options">
                        <button
                            className={`theme-btn ${theme === 'light' ? 'active' : ''}`}
                            onClick={() => handleThemeChange('light')}
                        >
                            {t('settings.theme.light')}
                        </button>
                        <button
                            className={`theme-btn ${theme === 'dark' ? 'active' : ''}`}
                            onClick={() => handleThemeChange('dark')}
                        >
                            {t('settings.theme.dark')}
                        </button>
                    </div>
                </div>

                {/* Notifications */}
                <div className="settings-section">
                    <h2 className="settings-section-title">{t('settings.notifications.title')}</h2>
                    <div className="settings-list">
                        <div className="settings-item">
                            <div className="settings-item-info">
                                <h3>{t('settings.notifications.push')}</h3>
                                <p>{t('settings.notifications.pushDesc')}</p>
                            </div>
                            <label className="toggle-switch">
                                <input
                                    type="checkbox"
                                    checked={settings.pushNotifications}
                                    onChange={() => handleToggle('pushNotifications')}
                                />
                                <span className="toggle-slider"></span>
                            </label>
                        </div>
                        <div className="settings-item">
                            <div className="settings-item-info">
                                <h3>{t('settings.notifications.email')}</h3>
                                <p>{t('settings.notifications.emailDesc')}</p>
                            </div>
                            <label className="toggle-switch">
                                <input
                                    type="checkbox"
                                    checked={settings.emailUpdates}
                                    onChange={() => handleToggle('emailUpdates')}
                                />
                                <span className="toggle-slider"></span>
                            </label>
                        </div>
                    </div>
                </div>

                {/* Accessibility */}
                <div className="settings-section">
                    <h2 className="settings-section-title">{t('settings.accessibility.title')}</h2>
                    <div className="settings-list">
                        <div className="settings-item">
                            <div className="settings-item-info">
                                <h3>{t('settings.accessibility.highContrast')}</h3>
                                <p>{t('settings.accessibility.highContrastDesc')}</p>
                            </div>
                            <label className="toggle-switch">
                                <input
                                    type="checkbox"
                                    checked={settings.highContrast}
                                    onChange={() => handleToggle('highContrast')}
                                />
                                <span className="toggle-slider"></span>
                            </label>
                        </div>
                        <div className="settings-item">
                            <div className="settings-item-info">
                                <h3>{t('settings.accessibility.largeText')}</h3>
                                <p>{t('settings.accessibility.largeTextDesc')}</p>
                            </div>
                            <label className="toggle-switch">
                                <input
                                    type="checkbox"
                                    checked={settings.largeText}
                                    onChange={() => handleToggle('largeText')}
                                />
                                <span className="toggle-slider"></span>
                            </label>
                        </div>
                        <div className="settings-item">
                            <div className="settings-item-info">
                                <h3>{t('settings.accessibility.reduceMotion')}</h3>
                                <p>{t('settings.accessibility.reduceMotionDesc')}</p>
                            </div>
                            <label className="toggle-switch">
                                <input
                                    type="checkbox"
                                    checked={settings.reduceMotion}
                                    onChange={() => handleToggle('reduceMotion')}
                                />
                                <span className="toggle-slider"></span>
                            </label>
                        </div>
                    </div>
                </div>

                {/* About */}
                <div className="settings-section">
                    <h2 className="settings-section-title">{t('settings.about.title')}</h2>
                    <div className="about-info">
                        <p className="about-version">{t('settings.about.version')}</p>
                        <p className="about-tagline">{t('settings.about.tagline')}</p>
                        <p className="about-disclaimer">
                            {t('settings.about.disclaimer')}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Settings;
