import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { staggerContainer, fadeInUp } from '../../utils/medical-motion';
import Navbar from '../Layout/Navbar';
import ToolOverlay from '../Utility/ToolOverlay';
import './LabTestExplainer.css';
import { FileText, Image, Camera, Shield } from 'lucide-react';

function LabTestExplainer() {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const fileInputRef = useRef(null);
    const [analyzing, setAnalyzing] = useState(false);

    const handleFileUpload = (type) => {
        // Trigger file input based on type
        if (fileInputRef.current) {
            if (type === 'pdf') {
                fileInputRef.current.accept = ".pdf";
            } else {
                fileInputRef.current.accept = "image/*";
            }
            fileInputRef.current.click();
        }
    };

    const onFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Navigate to results/analysis page with file
            // For now, we'll just simulate analysis
            setAnalyzing(true);
            console.log('Analyzing file:', file.name);
            setTimeout(() => setAnalyzing(false), 2000);
        }
    };

    const handleCameraScan = () => {
        // TODO: Implement camera scan interface
        alert(t('researchAssistant.comingSoon'));
    };

    return (
        <>
            <ToolOverlay toolId="labExplainer" characterId={1} />
            <Navbar />

            <div className="lab-explainer-container fade-in">
                {/* Header */}
                <div className="tool-header" style={{ marginBottom: '64px' }}>
                    <button className="back-btn" onClick={() => navigate('/dashboard', { state: { activeTab: 'tools' } })}>← {t('common.back')}</button>
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <h1>{t('labExplainer.title')}</h1>
                        <p className="header-subtitle">{t('dashboard.tools.labExplainer.desc')}</p>
                    </motion.div>
                </div>

                <motion.div
                    className="upload-options-grid"
                    variants={staggerContainer}
                    initial="hidden"
                    animate="show"
                >
                    {/* Upload PDF */}
                    <motion.div
                        variants={fadeInUp}
                        className="upload-card"
                        onClick={() => handleFileUpload('pdf')}
                    >
                        <div className="upload-icon-wrapper">
                            <span className="upload-icon"><FileText size={32} /></span>
                        </div>
                        <h3>{t('labExplainer.pdfUpload')}</h3>
                        <p>{t('labExplainer.pdfDesc')}</p>
                    </motion.div>

                    {/* Upload Image */}
                    <motion.div
                        variants={fadeInUp}
                        className="upload-card"
                        onClick={() => handleFileUpload('image')}
                    >
                        <div className="upload-icon-wrapper">
                            <span className="upload-icon"><Image size={32} /></span>
                        </div>
                        <h3>{t('labExplainer.imageUpload')}</h3>
                        <p>{t('labExplainer.imageDesc')}</p>
                    </motion.div>

                    {/* Camera Scan */}
                    <motion.div
                        variants={fadeInUp}
                        className="upload-card"
                        onClick={handleCameraScan}
                    >
                        <div className="upload-icon-wrapper">
                            <span className="upload-icon"><Camera size={32} /></span>
                        </div>
                        <h3>{t('labExplainer.cameraScan')}</h3>
                        <p>{t('labExplainer.cameraDesc')}</p>
                    </motion.div>
                </motion.div>

                {/* Hidden File Input */}
                <input
                    type="file"
                    ref={fileInputRef}
                    style={{ display: 'none' }}
                    onChange={onFileChange}
                />

                {/* Privacy Notice */}
                <motion.div
                    className="privacy-notice"
                    variants={fadeInUp}
                    initial="hidden"
                    animate="show"
                    transition={{ delay: 0.5 }}
                >
                    <div className="privacy-badge">
                        <Shield size={16} style={{ marginRight: '6px' }} /> {t('labExplainer.privacyTitle')}
                    </div>
                    <p>{t('labExplainer.privacyDesc')}</p>
                </motion.div>

                {analyzing && (
                    <div className="analyzing-overlay">
                        <div className="spinner"></div>
                        <p>{t('common.loading')}</p>
                    </div>
                )}
            </div>
        </>
    );
}

export default LabTestExplainer;
