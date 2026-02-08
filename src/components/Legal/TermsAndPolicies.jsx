import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../context/ThemeContext';
import { AlertTriangle, Lock, Bot, Database, ClipboardList } from 'lucide-react';
import './TermsAndPolicies.css';

function TermsAndPolicies() {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const { theme } = useTheme();
    const [expandedSection, setExpandedSection] = useState(null);

    const toggleSection = (section) => {
        setExpandedSection(expandedSection === section ? null : section);
    };

    const sections = [
        {
            id: 'disclaimer',
            icon: <AlertTriangle size={20} className="terms-lucide-icon warning" />,
            title: t('legal.disclaimer.title'),
            content: [
                t('legal.disclaimer.p1'),
                '• ' + t('legal.disclaimer.p2'),
                '• ' + t('legal.disclaimer.p3'),
                '• ' + t('legal.disclaimer.p4'),
                '• ' + t('legal.disclaimer.p5')
            ]
        },
        {
            id: 'privacy',
            icon: <Lock size={20} className="terms-lucide-icon privacy" />,
            title: t('legal.privacy.title'),
            content: [
                t('legal.privacy.p1'),
                '• ' + t('legal.privacy.p2'),
                '• ' + t('legal.privacy.p3'),
                '• ' + t('legal.privacy.p4'),
                '• ' + t('legal.privacy.p5'),
                '• ' + t('legal.privacy.p6')
            ]
        },
        {
            id: 'limitations',
            icon: <Bot size={20} className="terms-lucide-icon ai" />,
            title: t('legal.limitations.title'),
            content: [
                t('legal.limitations.p1'),
                '• ' + t('legal.limitations.p2'),
                '• ' + t('legal.limitations.p3'),
                '• ' + t('legal.limitations.p4'),
                '• ' + t('legal.limitations.p5'),
                '• ' + t('legal.limitations.p6')
            ]
        },
        {
            id: 'sources',
            icon: <Database size={20} className="terms-lucide-icon data" />,
            title: t('legal.sources.title'),
            content: [
                t('legal.sources.p1'),
                '• ' + t('legal.sources.p2'),
                '• ' + t('legal.sources.p3'),
                '• ' + t('legal.sources.p4'),
                '• ' + t('legal.sources.p5')
            ]
        },
        {
            id: 'responsibilities',
            icon: <ClipboardList size={20} className="terms-lucide-icon user" />,
            title: t('legal.responsibilities.title'),
            content: [
                t('legal.responsibilities.p1'),
                '• ' + t('legal.responsibilities.p2'),
                '• ' + t('legal.responsibilities.p3'),
                '• ' + t('legal.responsibilities.p4'),
                '• ' + t('legal.responsibilities.p5'),
                '• ' + t('legal.responsibilities.p6')
            ]
        }
    ];

    return (
        <div className="terms-container">
            {/* Header */}
            <div className="terms-header">
                <button className="back-btn" onClick={() => navigate(-1)}>
                    ← {t('common.back')}
                </button>
                <div className="terms-logo" onClick={() => navigate('/dashboard')} style={{ cursor: 'pointer' }}>
                    <img
                        src={theme === 'light' ? "/assets/images/logo-light.png" : "/assets/images/uploaded_image_1_1768681292232.png"}
                        alt="MAISYS"
                    />
                </div>
            </div>

            {/* Content */}
            <div className="terms-content">
                <h1 className="terms-title">{t('legal.pageTitle')}</h1>

                <div className="terms-sections">
                    {sections.map((section) => (
                        <div key={section.id} className="terms-section">
                            <div
                                className="terms-section-header"
                                onClick={() => toggleSection(section.id)}
                            >
                                <div className="terms-section-title">
                                    <span className="terms-icon">{section.icon}</span>
                                    <h2>{section.title}</h2>
                                </div>
                                <span className="expand-icon">
                                    {expandedSection === section.id ? '−' : '+'}
                                </span>
                            </div>

                            {expandedSection === section.id && (
                                <div className="terms-section-content">
                                    {section.content.map((paragraph, index) => (
                                        <p key={index}>{paragraph}</p>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

        </div>
    );
}

export default TermsAndPolicies;
