import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from '../Layout/Navbar';
import ToolOverlay from '../Utility/ToolOverlay';
import './FileUpload.css';

function FileUpload() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [files, setFiles] = useState([
        { id: 1, name: 'Blood_Report_Jan.pdf', date: '2026-01-20', size: '1.2 MB', type: 'PDF' },
        { id: 2, name: 'X-Ray_Chest.jpg', date: '2026-01-15', size: '4.5 MB', type: 'Image' }
    ]);

    return (
        <div className="file-vault-container fade-in">
            <ToolOverlay toolId="fileUpload" characterId={2} />
            <Navbar />

            <div className="tool-header" style={{ padding: '40px 40px 0', maxWidth: '1200px', margin: '0 auto' }}>
                <button className="back-btn" onClick={() => navigate('/dashboard', { state: { activeTab: 'tools' } })}>← {t('common.back')}</button>
                <div>
                    <h1>{t('tools.intros.fileUpload.title')}</h1>
                    <p className="header-subtitle">{t('dashboard.tools.fileUpload.desc')}</p>
                </div>
            </div>

            <div className="vault-content-wrapper">

                <div className="upload-dropzone">
                    <div className="dropzone-inner">
                        <i className="fas fa-cloud-upload-alt"></i>
                        <h3>Drag & Drop Files Here</h3>
                        <button className="btn-auth">Browse Files</button>
                    </div>
                </div>

                <div className="files-list-section">
                    <h3>Recent Uploads</h3>
                    <div className="files-grid">
                        {files.map(file => (
                            <motion.div
                                key={file.id}
                                className="file-card"
                                whileHover={{ y: -5 }}
                            >
                                <div className="file-icon">
                                    <i className={file.type === 'PDF' ? 'fas fa-file-pdf text-danger' : 'fas fa-file-image text-primary'}></i>
                                </div>
                                <div className="file-info">
                                    <span className="file-name">{file.name}</span>
                                    <span className="file-meta">{file.date} • {file.size}</span>
                                </div>
                                <button className="btn-file-action"><i className="fas fa-download"></i></button>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default FileUpload;
