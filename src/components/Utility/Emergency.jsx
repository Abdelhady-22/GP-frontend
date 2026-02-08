import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './Emergency.css';

function Emergency() {
    const navigate = useNavigate();
    const { t } = useTranslation();

    return (
        <div className="emergency-container">
            <div className="emergency-card">
                <div className="emergency-icon">🚨</div>
                <h1>{t('utility.emergency.title')}</h1>
                <p className="emergency-warning">
                    {t('utility.emergency.warning')}
                </p>

                <div className="emergency-actions">
                    <div className="action-row">
                        <span className="emoji">📞</span>
                        <div className="action-text">
                            <strong>{t('utility.emergency.callLabel')}</strong>
                            <p>{t('utility.emergency.callDesc')}</p>
                        </div>
                        <button className="btn-call">{t('utility.emergency.callBtn')}</button>
                    </div>

                    <div className="action-row">
                        <span className="emoji">🏥</span>
                        <div className="action-text">
                            <strong>{t('utility.emergency.locateLabel')}</strong>
                            <p>{t('utility.emergency.locateDesc')}</p>
                        </div>
                        <button className="btn-locate">{t('utility.emergency.locateBtn')}</button>
                    </div>
                </div>

                <button className="btn-return" onClick={() => navigate('/dashboard')}>
                    {t('utility.emergency.safeBtn')}
                </button>
            </div>
        </div>
    );
}

export default Emergency;
