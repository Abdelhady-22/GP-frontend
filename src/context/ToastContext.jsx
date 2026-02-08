import React, { createContext, useContext, useState, useCallback } from 'react';
import Toast from '../components/Utility/Toast';

const ToastContext = createContext();

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
};

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback((type, title, message, duration = 5000) => {
        const id = Date.now().toString();
        const newToast = { id, type, title, message, duration };
        setToasts((prevToasts) => [...prevToasts, newToast]);
        return id; // Return ID so it can be programmatically dismissed if needed
    }, []);

    const removeToast = useCallback((id) => {
        setToasts((prevToasts) => prevToasts.filter((toast) => toast.id !== id));
    }, []);

    const success = (message, title = 'Success') => addToast('success', title, message);
    const error = (message, title = 'Error') => addToast('error', title, message);
    const info = (message, title = 'Info') => addToast('info', title, message);
    const warning = (message, title = 'Warning') => addToast('warning', title, message);

    return (
        <ToastContext.Provider value={{ addToast, removeToast, success, error, info, warning }}>
            {children}
            <div className="toast-container-custom">
                {toasts.map((toast) => (
                    <Toast
                        key={toast.id}
                        {...toast}
                        onClose={removeToast}
                    />
                ))}
            </div>
        </ToastContext.Provider>
    );
};
