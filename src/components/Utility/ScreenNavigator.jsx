import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { staggerContainer, fadeInUp } from '../../utils/medical-motion';
import { useTheme } from '../../context/ThemeContext';
import Navbar from '../Layout/Navbar';
import './ScreenNavigator.css';

function ScreenNavigator() {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const { theme, toggleTheme } = useTheme();

    const routes = {
        authentication: [
            { name: t('nav.home'), route: '/onboarding', desc: t('navigator.descriptions.onboarding') },
            { name: t('auth.login.title'), route: '/login', desc: t('navigator.descriptions.login') },
            { name: t('auth.signup.title'), route: '/signup', desc: t('navigator.descriptions.signup') },
            { name: t('auth.forgotPassword.title'), route: '/forgot-password', desc: t('navigator.descriptions.forgot') },
            { name: t('auth.verification.title'), route: '/verification', desc: t('navigator.descriptions.verify') },
        ],
        mainFeatures: [
            { name: t('dashboard.tabs.overview'), route: '/dashboard', desc: t('navigator.descriptions.dashboard') },
            { name: t('nav.chat'), route: '/chat', desc: t('navigator.descriptions.chat') },
            { name: t('dashboard.tools.symptomChecker.title'), route: '/symptom-checker', desc: t('navigator.descriptions.symptom') },
            { name: t('dashboard.tools.drugChecker.title'), route: '/drug-checker', desc: t('navigator.descriptions.drug') },
            { name: t('dashboard.tools.labExplainer.title'), route: '/lab-explainer', desc: t('navigator.descriptions.lab') },
            { name: t('dashboard.tools.researchAssistant.title'), route: '/research', desc: t('navigator.descriptions.research') },
        ],
        userSettings: [
            { name: t('nav.profile'), route: '/profile', desc: t('navigator.descriptions.profile') },
            { name: t('nav.settings'), route: '/settings', desc: t('navigator.descriptions.settings') },
        ],
        legalSafety: [
            { name: t('legal.pageTitle'), route: '/terms', desc: t('navigator.descriptions.terms') },
            { name: t('utility.emergency.title'), route: '/emergency', desc: t('navigator.descriptions.emergency') },
            { name: t('utility.insufficient.title'), route: '/insufficient-info', desc: t('navigator.descriptions.insufficient') },
        ],
    };

    return (
        <div className="screen-navigator" data-theme={theme}>
            <Navbar />

            {/* Hero */}
            <motion.div
                className="navigator-hero"
                initial="hidden"
                animate="show"
                variants={staggerContainer}
            >
                <motion.h1 variants={fadeInUp}>
                    <span className="maisys-text">MAISYS</span> {t('navigator.title')}
                </motion.h1>
                <motion.p variants={fadeInUp}>
                    {t('navigator.subtitle')}
                </motion.p>
            </motion.div>

            {/* Grid */}
            <motion.div
                className="navigator-grid"
                initial="hidden"
                animate="show"
                variants={staggerContainer}
            >
                {/* Authentication Column */}
                <motion.div variants={fadeInUp} className="navigator-column">
                    <h3 className="column-title">{t('navigator.auth')}</h3>
                    {routes.authentication.map((item, index) => (
                        <Link to={item.route} key={index} className="route-card">
                            <h4>{item.name}</h4>
                            <p className="route-path">{item.route}</p>
                            <p className="route-desc">{item.desc}</p>
                        </Link>
                    ))}
                </motion.div>

                {/* Main Features Column */}
                <motion.div variants={fadeInUp} className="navigator-column">
                    <h3 className="column-title">{t('navigator.main')}</h3>
                    {routes.mainFeatures.map((item, index) => (
                        <Link to={item.route} key={index} className="route-card">
                            <h4>{item.name}</h4>
                            <p className="route-path">{item.route}</p>
                            <p className="route-desc">{item.desc}</p>
                        </Link>
                    ))}
                </motion.div>

                {/* User Settings Column */}
                <motion.div variants={fadeInUp} className="navigator-column">
                    <h3 className="column-title">{t('navigator.user')}</h3>
                    {routes.userSettings.map((item, index) => (
                        <Link to={item.route} key={index} className="route-card">
                            <h4>{item.name}</h4>
                            <p className="route-path">{item.route}</p>
                            <p className="route-desc">{item.desc}</p>
                        </Link>
                    ))}
                </motion.div>

                {/* Legal & Safety Column */}
                <motion.div variants={fadeInUp} className="navigator-column">
                    <h3 className="column-title">{t('navigator.legal')}</h3>
                    {routes.legalSafety.map((item, index) => (
                        <Link to={item.route} key={index} className="route-card">
                            <h4>{item.name}</h4>
                            <p className="route-path">{item.route}</p>
                            <p className="route-desc">{item.desc}</p>
                        </Link>
                    ))}
                </motion.div>
            </motion.div>

            {/* Footer */}
            <div className="navigator-footer">
                <p>{t('legal.footer.tagline')}</p>
                <p className="version">MAISYS v1.0.0</p>
            </div>
        </div>
    );
}

export default ScreenNavigator;
