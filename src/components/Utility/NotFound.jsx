import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

function NotFound() {
    const navigate = useNavigate();
    const { t } = useTranslation();

    return (
        <div className="auth-container" style={{ textAlign: 'center' }}>
            <div className="auth-card" style={{ maxWidth: '500px', alignItems: 'center' }}>
                <h1 style={{ fontSize: '80px', color: '#00D4FF', margin: '0' }}>404</h1>
                <h2 className="auth-title">{t('utility.notFound.title')}</h2>
                <p className="auth-subtitle">
                    {t('utility.notFound.subtitle')}
                </p>

                <button
                    className="btn-auth"
                    onClick={() => navigate('/dashboard')}
                    style={{ marginTop: '24px' }}
                >
                    {t('utility.notFound.goHome')}
                </button>
            </div>
        </div>
    );
}

export default NotFound;
