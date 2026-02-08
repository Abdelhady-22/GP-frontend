import React from 'react';
import { useTranslation } from 'react-i18next';
import './ErrorMessage.css';

const ErrorMessage = ({ message, onRetry }) => {
    const { t } = useTranslation();

    return (
        <div className="error-container fade-in">
            <div className="error-icon">⚠️</div>
            <h3 className="error-title">{t('common.error', 'Something went wrong')}</h3>
            <p className="error-message">{message || t('common.errorDetails', 'An unexpected error occurred. Please try again.')}</p>
            {onRetry && (
                <button className="btn-retry hover-scale" onClick={onRetry}>
                    {t('common.tryAgain', 'Try Again')}
                </button>
            )}
        </div>
    );
};

export default ErrorMessage;
