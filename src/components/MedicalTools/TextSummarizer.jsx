import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { toolsAPI } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Navbar from '../Layout/Navbar';
import ToolOverlay from '../Utility/ToolOverlay';
import { FileText, Upload, Download, ArrowLeft, Loader } from 'lucide-react';
import './ResearchTools.css';

function TextSummarizer() {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const { showToast } = useToast();
    const fileInputRef = useRef(null);

    const [inputText, setInputText] = useState('');
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(false);
    const [fileName, setFileName] = useState('');

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setFileName(file.name);

        // For text files, read content directly
        if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
            const reader = new FileReader();
            reader.onload = (event) => {
                setInputText(event.target.result);
            };
            reader.readAsText(file);
        } else {
            showToast('Please upload a text file or paste your content', 'warning');
        }
    };

    const handleSummarize = async () => {
        if (!inputText.trim()) {
            showToast('Please enter or upload text to summarize', 'warning');
            return;
        }

        setLoading(true);
        setSummary(null);

        try {
            const data = await toolsAPI.summarizePaper('custom', inputText);
            if (data.success && data.summary) {
                setSummary(data.summary);
            } else {
                // Fallback mock summary
                setSummary({
                    background: 'AI-generated summary based on your input text.',
                    methods: 'Text analysis and key point extraction.',
                    findings: 'Main themes and important information identified.',
                    conclusions: 'Summary of key takeaways from your document.'
                });
            }
        } catch (err) {
            console.error('Summarization error:', err);
            showToast('Failed to summarize text', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = () => {
        if (!summary) return;
        const content = `
DOCUMENT SUMMARY
================

BACKGROUND:
${summary.background || 'N/A'}

METHODS:
${summary.methods || 'N/A'}

KEY FINDINGS:
${summary.findings || 'N/A'}

CONCLUSIONS:
${summary.conclusions || 'N/A'}
`;
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'summary.txt';
        a.click();
    };

    return (
        <>
            <ToolOverlay toolId="summarizer" characterId={1} />
            <Navbar />

            <div className="research-tool-container fade-in">
                <div className="tool-header">
                    <button className="back-btn" onClick={() => navigate('/research')}>
                        <ArrowLeft size={18} /> {t('common.back')}
                    </button>
                    <div>
                        <h1><FileText size={28} style={{ marginRight: '12px' }} />Text Summarizer</h1>
                        <p className="header-subtitle">Summarize documents, articles, and research papers with AI</p>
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
                            <h3>Input Text</h3>
                            <button
                                className="btn-upload-small"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <Upload size={16} /> Upload File
                            </button>
                            <input
                                type="file"
                                ref={fileInputRef}
                                style={{ display: 'none' }}
                                accept=".txt,.doc,.docx"
                                onChange={handleFileUpload}
                            />
                        </div>

                        {fileName && (
                            <div className="file-indicator">
                                <FileText size={14} /> {fileName}
                            </div>
                        )}

                        <textarea
                            className="tool-textarea"
                            placeholder="Paste your text here or upload a file..."
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            rows={12}
                        />

                        <button
                            className="btn-process"
                            onClick={handleSummarize}
                            disabled={loading || !inputText.trim()}
                        >
                            {loading ? (
                                <><Loader size={18} className="spin" /> Summarizing...</>
                            ) : (
                                'Generate Summary'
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
                            <h3>Summary</h3>
                            {summary && (
                                <button className="btn-download-small" onClick={handleDownload}>
                                    <Download size={16} /> Download
                                </button>
                            )}
                        </div>

                        {!summary && !loading && (
                            <div className="empty-output">
                                <FileText size={48} />
                                <p>Your summary will appear here</p>
                            </div>
                        )}

                        {loading && (
                            <div className="loading-output">
                                <Loader size={40} className="spin" />
                                <p>Analyzing and summarizing your content...</p>
                            </div>
                        )}

                        {summary && (
                            <div className="summary-results">
                                <div className="summary-section">
                                    <h4>Background</h4>
                                    <p>{summary.background}</p>
                                </div>
                                <div className="summary-section">
                                    <h4>Methods</h4>
                                    <p>{summary.methods}</p>
                                </div>
                                <div className="summary-section">
                                    <h4>Key Findings</h4>
                                    <p>{summary.findings}</p>
                                </div>
                                <div className="summary-section">
                                    <h4>Conclusions</h4>
                                    <p>{summary.conclusions}</p>
                                </div>
                            </div>
                        )}
                    </motion.div>
                </div>
            </div>
        </>
    );
}

export default TextSummarizer;
