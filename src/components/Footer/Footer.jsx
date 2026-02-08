import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
    const { t } = useTranslation();

    return (
        <footer className="maisys-footer-global fade-in-delayed">
            <div className="footer-content">
                {/* Main Grid */}
                <div className="footer-grid">
                    {/* Brand Column */}
                    <div className="footer-brand">
                        <div className="footer-logo">
                            <img src="/assets/images/uploaded_image_1_1768681292232.png" alt="MAISYS" />
                        </div>
                        <p className="footer-slogan">
                            {t('footer.slogan', 'Medical AI System for Trusted Health Guidance')}
                        </p>
                    </div>

                    {/* Features Column */}
                    <div className="footer-section">
                        <h4>{t('footer.sections.features.title', 'FEATURES')}</h4>
                        <ul>
                            <li><Link to="/chat">{t('footer.sections.features.chatbot', 'Medical Chatbot')}</Link></li>
                            <li><Link to="/drug-checker">{t('footer.sections.features.drugInteractions', 'Drug Interactions')}</Link></li>
                            <li><Link to="/lab-explainer">{t('footer.sections.features.labTests', 'Lab Test Explainer')}</Link></li>
                            <li><Link to="/research">{t('footer.sections.features.research', 'Research Assistant')}</Link></li>
                        </ul>
                    </div>

                    {/* Legal Column */}
                    <div className="footer-section">
                        <h4>{t('footer.sections.legal.title', 'LEGAL')}</h4>
                        <ul>
                            <li><a href="#disclaimer">{t('footer.sections.legal.disclaimer', 'Medical Disclaimer')}</a></li>
                            <li><a href="#privacy">{t('footer.sections.legal.privacy', 'Privacy Policy')}</a></li>
                            <li><Link to="/terms">{t('footer.sections.legal.terms', 'Terms of Service')}</Link></li>
                            <li><a href="#limitations">{t('footer.sections.legal.limitations', 'AI Limitations')}</a></li>
                        </ul>
                    </div>

                    {/* Contact Column */}
                    <div className="footer-section">
                        <h4>{t('footer.sections.contact.title', 'CONTACT')}</h4>
                        <ul>
                            <li><a href="mailto:support@maisys.health">{t('footer.sections.contact.email', 'support@maisys.health')}</a></li>
                            <li><a href="#sources">{t('footer.sections.contact.dataSources', 'Data Sources')}</a></li>
                            <li><a href="#version" style={{ opacity: 0.6, cursor: 'default' }}>{t('footer.sections.contact.version', 'v1.0.0')}</a></li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Disclaimer Box */}
            <div className="footer-disclaimer-box">
                <span className="disclaimer-icon" role="img" aria-label="warning">⚠️</span>
                <p className="disclaimer-text">
                    <strong>{t('footer.sections.legal.disclaimer', 'Medical Disclaimer')}: </strong>
                    {t('footer.disclaimer')}
                </p>
            </div>
            {/* Copyright */}
            <div className="footer-copyright">
                <p>&copy; {new Date().getFullYear()} MAISYS. {t('common.allRightsReserved')}</p>
                <p>{t('legal.footer.poweredBy')}</p>
            </div>
        </footer>
    );
};

export default Footer;
