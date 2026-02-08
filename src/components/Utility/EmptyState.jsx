import React from 'react';
import { useTranslation } from 'react-i18next';
import './EmptyState.css';

const EmptyState = ({ icon = '📭', title, message, actionButton }) => {
    const { t } = useTranslation();

    return (
        <div className="empty-state-container fade-in">
            <div className="empty-icon">{icon}</div>
            <h3 className="empty-title">{title || t('common.noData', 'No data available')}</h3>
            <p className="empty-message">{message || t('common.noDataDetails', 'There is nothing to display at the moment.')}</p>
            {actionButton && (
                <div className="empty-action">
                    {actionButton}
                </div>
            )}
        </div>
    );
};

export default EmptyState;
