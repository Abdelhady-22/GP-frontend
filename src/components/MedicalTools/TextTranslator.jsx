import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { toolsAPI } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Navbar from '../Layout/Navbar';
import ToolOverlay from '../Utility/ToolOverlay';
import { Globe, Upload, Download, ArrowLeft, Loader, Copy, Check } from 'lucide-react';
import './ResearchTools.css';

function TextTranslator() {
    const navigate = useNavigate();
    const { t, i18n } = useTranslation();
    const { showToast } = useToast();
    const fileInputRef = useRef(null);

    const [inputText, setInputText] = useState('');
    const [translatedText, setTranslatedText] = useState('');
    const [loading, setLoading] = useState(false);
    const [targetLang, setTargetLang] = useState(i18n.language === 'ar' ? 'en' : 'ar');
    const [copied, setCopied] = useState(false);

    const languages = [
        { code: 'en', name: 'English' },
        { code: 'ar', name: 'Arabic (العربية)' },
        { code: 'es', name: 'Spanish (Español)' },
        { code: 'fr', name: 'French (Français)' },
        { code: 'de', name: 'German (Deutsch)' },
        { code: 'zh', name: 'Chinese (中文)' }
    ];

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
            const reader = new FileReader();
            reader.onload = (event) => {
                setInputText(event.target.result);
            };
            reader.readAsText(file);
        } else {
            showToast('Please upload a text file', 'warning');
        }
    };

    const handleTranslate = async () => {
        if (!inputText.trim()) {
            showToast('Please enter text to translate', 'warning');
            return;
        }

        setLoading(true);
        setTranslatedText('');

        try {
            const data = await toolsAPI.translatePaper('custom', targetLang, inputText);
            if (data.success && data.translation) {
                setTranslatedText(data.translation);
            } else {
                // Fallback message
                setTranslatedText('[Translation service unavailable. Please try again later.]');
            }
        } catch (err) {
            console.error('Translation error:', err);
            showToast('Failed to translate text', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(translatedText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDownload = () => {
        if (!translatedText) return;
        const blob = new Blob([translatedText], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `translation_${targetLang}.txt`;
        a.click();
    };

    return (
        <>
            <ToolOverlay toolId="translator" characterId={1} />
            <Navbar />

            <div className="research-tool-container fade-in">
                <div className="tool-header">
                    <button className="back-btn" onClick={() => navigate('/research')}>
                        <ArrowLeft size={18} /> {t('common.back')}
                    </button>
                    <div>
                        <h1><Globe size={28} style={{ marginRight: '12px' }} />Text Translator</h1>
                        <p className="header-subtitle">Translate medical documents and research papers</p>
                    </div>
                </div>

                <div className="tool-content-grid">
                    {/* Input Section */}
                    <motion.div
                        className="tool-input-card"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <div className="card-header">
                            <h3>Original Text</h3>
                            <button
                                className="btn-upload-small"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <Upload size={16} /> Upload
                            </button>
                            <input
                                type="file"
                                ref={fileInputRef}
                                style={{ display: 'none' }}
                                accept=".txt"
                                onChange={handleFileUpload}
                            />
                        </div>

                        <textarea
                            className="tool-textarea"
                            placeholder="Enter or paste text to translate..."
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            rows={10}
                        />

                        <div className="language-selector">
                            <label>Translate to:</label>
                            <select
                                value={targetLang}
                                onChange={(e) => setTargetLang(e.target.value)}
                            >
                                {languages.map(lang => (
                                    <option key={lang.code} value={lang.code}>{lang.name}</option>
                                ))}
                            </select>
                        </div>

                        <button
                            className="btn-process"
                            onClick={handleTranslate}
                            disabled={loading || !inputText.trim()}
                        >
                            {loading ? (
                                <><Loader size={18} className="spin" /> Translating...</>
                            ) : (
                                'Translate'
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
                            <h3>Translation</h3>
                            {translatedText && (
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

                        {!translatedText && !loading && (
                            <div className="empty-output">
                                <Globe size={48} />
                                <p>Translation will appear here</p>
                            </div>
                        )}

                        {loading && (
                            <div className="loading-output">
                                <Loader size={40} className="spin" />
                                <p>Translating your content...</p>
                            </div>
                        )}

                        {translatedText && (
                            <div className="translation-result" dir={targetLang === 'ar' ? 'rtl' : 'ltr'}>
                                <p>{translatedText}</p>
                            </div>
                        )}
                    </motion.div>
                </div>
            </div>
        </>
    );
}

export default TextTranslator;
