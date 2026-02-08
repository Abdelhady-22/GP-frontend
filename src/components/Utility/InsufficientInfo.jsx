import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './InsufficientInfo.css';

function InsufficientInfo() {
    const navigate = useNavigate();
    const { t } = useTranslation();

    return (
        <div className="info-container">
            <div className="info-card">
                <div className="info-icon">🤔</div>
                <h1>{t('utility.insufficient.title')}</h1>
                <p className="info-description">
                    {t('utility.insufficient.desc')}
                </p>

                <div className="info-reasons">
                    <h3>{t('utility.insufficient.reasonsTitle')}</h3>
                    <ul>
                        <li>{t('utility.insufficient.reason1')}</li>
                        <li>{t('utility.insufficient.reason2')}</li>
                        <li>{t('utility.insufficient.reason3')}</li>
                    </ul>
                </div>

                <div className="info-actions">
                    <button className="btn-retry" onClick={() => navigate(-1)}>
                        {t('utility.insufficient.retryBtn')}
                    </button>
                    <button className="btn-dashboard" onClick={() => navigate('/dashboard')}>
                        {t('utility.notFound.goHome')}
                    </button>
                </div>

                <p className="info-note">
                    {t('utility.insufficient.note')}
                </p>
            </div>
        </div>
    );
}

export default InsufficientInfo;
