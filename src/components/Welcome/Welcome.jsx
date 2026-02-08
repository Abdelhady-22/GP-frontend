import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../context/ThemeContext';
import {
    MessageCircle, Pill, FlaskConical, Activity,
    FileText, Shield, Sun, Moon, Globe, ArrowRight, Heart
} from 'lucide-react';
import './Welcome.css';

function Welcome() {
    const navigate = useNavigate();
    const { t, i18n } = useTranslation();
    const { theme, changeTheme } = useTheme();

    // Get the correct logo based on theme
    const logoSrc = theme === 'light'
        ? '/assets/images/logo-light.png'
        : '/assets/images/uploaded_image_1_1768681292232.png';

    // Apply RTL direction when language changes
    useEffect(() => {
        document.documentElement.dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
        document.documentElement.lang = i18n.language;
    }, [i18n.language]);

    const handleToggleTheme = () => {
        const newTheme = theme === 'dark' ? 'light' : 'dark';
        changeTheme(newTheme);
    };

    const toggleLanguage = () => {
        const newLang = i18n.language === 'en' ? 'ar' : 'en';
        // Save to localStorage first to persist the choice
        localStorage.setItem('i18nextLng', newLang);
        // Then change the language
        i18n.changeLanguage(newLang);
    };

    const features = [
        { icon: <MessageCircle size={28} />, title: t('dashboard.tools.chatbot.title') || 'AI Medical Chat', desc: t('dashboard.tools.chatbot.desc') || 'Get answers backed by verified medical sources' },
        { icon: <Pill size={28} />, title: t('dashboard.tools.drugChecker.title') || 'Drug Interactions', desc: t('dashboard.tools.drugChecker.desc') || 'Check medication safety and combinations' },
        { icon: <FlaskConical size={28} />, title: t('dashboard.tools.labExplainer.title') || 'Lab Results', desc: t('dashboard.tools.labExplainer.desc') || 'Understand your test results clearly' },
        { icon: <Activity size={28} />, title: t('dashboard.tools.symptomChecker.title') || 'Symptom Checker', desc: t('dashboard.tools.symptomChecker.desc') || 'Get guidance on your symptoms' },
        { icon: <FileText size={28} />, title: t('dashboard.tools.researchAssistant.title') || 'Research Tools', desc: t('dashboard.tools.researchAssistant.desc') || 'Analyze and summarize medical papers' }
    ];

    return (
        <div className="welcome-container">
            {/* Floating Controls */}
            <div className="auth-floating-controls">
                <button
                    type="button"
                    className="floating-control-btn"
                    onClick={handleToggleTheme}
                    title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                >
                    {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                </button>
                <button
                    type="button"
                    className="floating-control-btn"
                    onClick={toggleLanguage}
                    title={i18n.language === 'en' ? 'Switch to Arabic' : 'Switch to English'}
                >
                    <Globe size={20} />
                    <span>{i18n.language === 'en' ? 'AR' : 'EN'}</span>
                </button>
            </div>

            {/* Hero Section */}
            <motion.div
                className="welcome-hero"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
            >
                <div className="welcome-logo">
                    <img src={logoSrc} alt="MAISYS Logo" className="logo-icon-img" />
                </div>

                <h2 className="welcome-title">
                    {t('welcome.hero.title')} <span className="highlight">{t('welcome.hero.titleHighlight')}</span>
                </h2>

                <p className="welcome-subtitle">
                    {t('welcome.hero.subtitle')}
                </p>
            </motion.div>

            {/* Features Grid */}
            <motion.div
                className="welcome-features"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
            >
                {features.map((feature, index) => (
                    <motion.div
                        key={index}
                        className="feature-card"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.4, delay: 0.3 + index * 0.1 }}
                    >
                        <div className="feature-icon">{feature.icon}</div>
                        <h3>{feature.title}</h3>
                        <p>{feature.desc}</p>
                    </motion.div>
                ))}
            </motion.div>

            {/* CTA Section */}
            <motion.div
                className="welcome-cta"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.6 }}
            >
                <button
                    className="btn-get-started"
                    onClick={() => navigate('/login')}
                >
                    {t('welcome.hero.getStarted')} <ArrowRight size={20} />
                </button>
            </motion.div>

            {/* Trust Badges */}
            <motion.div
                className="welcome-trust"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.8 }}
            >
                <div className="trust-badge">
                    <Shield size={16} />
                    <span>{t('welcome.trust.privacy')}</span>
                </div>
                <div className="trust-badge">
                    <Heart size={16} />
                    <span>{t('welcome.trust.care')}</span>
                </div>
            </motion.div>

            {/* Medical Disclaimer */}
            <motion.div
                className="welcome-disclaimer"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 1 }}
            >
                <p>
                    {t('welcome.disclaimer')}
                </p>
            </motion.div>
        </div>
    );
}

export default Welcome;
