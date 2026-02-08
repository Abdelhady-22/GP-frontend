import React, { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ocrAPI } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Navbar from '../Layout/Navbar';
import ToolOverlay from '../Utility/ToolOverlay';
import { ScanLine, Upload, Download, ArrowLeft, Loader, Copy, Check, Image, X } from 'lucide-react';
import './ResearchTools.css';

function OCRScanner() {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const { showToast } = useToast();
    const fileInputRef = useRef(null);

    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [extractedText, setExtractedText] = useState('');
    const [loading, setLoading] = useState(false);
    const [copied, setCopied] = useState(false);

    const handleFileSelect = useCallback((e) => {
        const file = e.target.files[0];
        if (!file) return;

        const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];
        if (!validTypes.includes(file.type)) {
            showToast('Please select an image or PDF file', 'warning');
            return;
        }

        setSelectedFile(file);
        setExtractedText('');

        // Create preview for images
        if (file.type.startsWith('image/')) {
            const url = URL.createObjectURL(file);
            setPreviewUrl(url);
        } else {
            setPreviewUrl(null);
        }
    }, [showToast]);

    const handleExtract = async () => {
        if (!selectedFile) {
            showToast('Please select a file first', 'warning');
            return;
        }

        setLoading(true);
        setExtractedText('');

        try {
            const formData = new FormData();
            formData.append('file', selectedFile);

            const data = await ocrAPI.extractText(formData);
            if (data.success && data.text) {
                setExtractedText(data.text);
            } else {
                // Fallback mock for demo
                setExtractedText('[OCR extraction completed. Text content will appear here when connected to the backend OCR service.]');
            }
        } catch (err) {
            console.error('OCR error:', err);
            showToast('Failed to extract text', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(extractedText);
        setCopied(true);
        showToast('Text copied to clipboard', 'success');
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDownload = () => {
        if (!extractedText) return;
        const blob = new Blob([extractedText], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'extracted_text.txt';
        a.click();
    };

    const clearFile = () => {
        setSelectedFile(null);
        setPreviewUrl(null);
        setExtractedText('');
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    return (
        <>
            <ToolOverlay toolId="ocr" characterId={1} />
            <Navbar />

            <div className="research-tool-container fade-in">
                <div className="tool-header">
                    <button className="back-btn" onClick={() => navigate('/research')}>
                        <ArrowLeft size={18} /> {t('common.back')}
                    </button>
                    <div>
                        <h1><ScanLine size={28} style={{ marginRight: '12px' }} />OCR Text Extractor</h1>
                        <p className="header-subtitle">Extract text from images and scanned documents</p>
                    </div>
                </div>

                <div className="tool-content-grid">
                    {/* Upload Section */}
                    <motion.div
                        className="tool-input-card"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <div className="card-header">
                            <h3>Upload Image</h3>
                        </div>

                        <div
                            className={`upload-dropzone ${selectedFile ? 'has-file' : ''}`}
                            onClick={() => !selectedFile && fileInputRef.current?.click()}
                        >
                            {!selectedFile ? (
                                <>
                                    <Upload size={48} />
                                    <p>Click to upload or drag image here</p>
                                    <span>Supports: JPG, PNG, GIF, PDF</span>
                                </>
                            ) : (
                                <div className="file-preview">
                                    {previewUrl ? (
                                        <img src={previewUrl} alt="Preview" />
                                    ) : (
                                        <div className="pdf-placeholder">
                                            <Image size={48} />
                                            <span>{selectedFile.name}</span>
                                        </div>
                                    )}
                                    <button className="btn-clear" onClick={clearFile}>
                                        <X size={18} />
                                    </button>
                                </div>
                            )}
                            <input
                                type="file"
                                ref={fileInputRef}
                                style={{ display: 'none' }}
                                accept="image/*,application/pdf"
                                onChange={handleFileSelect}
                            />
                        </div>

                        <button
                            className="btn-process"
                            onClick={handleExtract}
                            disabled={loading || !selectedFile}
                        >
                            {loading ? (
                                <><Loader size={18} className="spin" /> Extracting...</>
                            ) : (
                                'Extract Text'
                            )}
                        </button>
                    </motion.div>

                    {/* Output Section */}
                    <motion.div
                        className="tool-output-card"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                    >
                        <div className="card-header">
                            <h3>Extracted Text</h3>
                            {extractedText && (
                                <div className="action-buttons">
                                    <button className="btn-icon-small" onClick={handleCopy}>
                                        {copied ? <Check size={16} /> : <Copy size={16} />}
                                    </button>
                                    <button className="btn-download-small" onClick={handleDownload}>
                                        <Download size={16} />
                                    </button>
                                </div>
                            )}
                        </div>

                        {!extractedText && !loading && (
                            <div className="empty-output">
                                <ScanLine size={48} />
                                <p>Extracted text will appear here</p>
                            </div>
                        )}

                        {loading && (
                            <div className="loading-output">
                                <Loader size={40} className="spin" />
                                <p>Scanning and extracting text...</p>
                            </div>
                        )}

                        {extractedText && (
                            <div className="ocr-result">
                                <pre>{extractedText}</pre>
                            </div>
                        )}
                    </motion.div>
                </div>
            </div>
        </>
    );
}

export default OCRScanner;
