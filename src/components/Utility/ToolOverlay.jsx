import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import './ToolOverlay.css';

const ToolOverlay = ({ toolId, characterId = 1 }) => {
    const { t } = useTranslation();
    const [userId, setUserId] = useState(null);
    const [isVisible, setIsVisible] = useState(() => {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const id = user._id || user.id || 'guest';
        return !localStorage.getItem(`maisys_tool_intro_${id}_${toolId}`);
    });

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const id = user._id || user.id || 'guest';
        setUserId(id);
    }, [toolId]);

    const handleClose = () => {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const id = user._id || user.id || 'guest';
        localStorage.setItem(`maisys_tool_intro_${id}_${toolId}`, 'true');
        setIsVisible(false);
    };

    const characterImg = `/assets/images/tool_character_${characterId}.png`;

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    key={`intro-overlay-${toolId}`}
                    className="tool-intro-overlay"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <div className="tool-intro-container">
                        <motion.div
                            className="tool-intro-content"
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        >
                            <div className="tool-intro-layout">
                                <div className="tool-text-section">
                                    <span className="intro-badge">{t('common.success')}</span>
                                    <h1 className="intro-title">{t(`tools.intros.${toolId}.title`)}</h1>
                                    <p className="intro-description">
                                        {t(`tools.intros.${toolId}.description`)}
                                    </p>
                                    <button
                                        className="btn-auth btn-intro-close"
                                        onClick={handleClose}
                                    >
                                        {t('tools.intros.gotIt')}
                                    </button>
                                </div>
                                <div className="tool-character-section">
                                    <motion.img
                                        src={characterImg}
                                        alt="Medical Assistant"
                                        className="intro-character-img"
                                        animate={{ y: [0, -15, 0] }}
                                        transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                                    />
                                    <div className="intro-character-glow"></div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default ToolOverlay;
