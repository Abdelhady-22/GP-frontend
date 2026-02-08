import React, { useEffect, useState } from 'react';
import './Toast.css';

const icons = {
    success: '✅',
    error: '❌',
    info: 'ℹ️',
    warning: '⚠️'
};

const Toast = ({ id, type = 'info', title, message, duration = 5000, onClose }) => {
    const [isExiting, setIsExiting] = useState(false);
    const [progress, setProgress] = useState(100);

    useEffect(() => {
        const startTime = Date.now();
        const endTime = startTime + duration;

        const timer = setInterval(() => {
            const now = Date.now();
            const remaining = endTime - now;
            const percentage = (remaining / duration) * 100;

            if (percentage <= 0) {
                clearInterval(timer);
                handleClose();
            } else {
                setProgress(percentage);
            }
        }, 10);

        return () => clearInterval(timer);
    }, [duration]);

    const handleClose = () => {
        setIsExiting(true);
        setTimeout(() => {
            onClose(id);
        }, 300); // Wait for exit animation
    };

    return (
        <div className={`toast-item ${type} ${isExiting ? 'exiting' : ''}`}>
            <div className="toast-icon">{icons[type]}</div>
            <div className="toast-content">
                {title && <div className="toast-title">{title}</div>}
                <div className="toast-message">{message}</div>
            </div>
            <button className="toast-close" onClick={handleClose}>×</button>
            <div className="toast-progress" style={{ width: `${progress}%` }}></div>
        </div>
    );
};

export default Toast;
