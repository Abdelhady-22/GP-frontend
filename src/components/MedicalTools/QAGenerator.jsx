import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { toolsAPI } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Navbar from '../Layout/Navbar';
import ToolOverlay from '../Utility/ToolOverlay';
import { HelpCircle, Upload, Download, ArrowLeft, Loader, ChevronDown, ChevronUp } from 'lucide-react';
import './ResearchTools.css';

function QAGenerator() {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const { showToast } = useToast();
    const fileInputRef = useRef(null);

    const [inputText, setInputText] = useState('');
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [numQuestions, setNumQuestions] = useState(5);
    const [expandedQ, setExpandedQ] = useState(null);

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

    const handleGenerate = async () => {
        if (!inputText.trim()) {
            showToast('Please enter text to generate questions from', 'warning');
            return;
        }

        setLoading(true);
        setQuestions([]);

        try {
            const data = await toolsAPI.generateQA('custom', inputText, numQuestions);
            if (data.success && data.questions) {
                setQuestions(data.questions);
            } else {
                // Mock questions for demo
                const mockQuestions = Array.from({ length: numQuestions }, (_, i) => ({
                    question: `Question ${i + 1}: What is the main concept discussed in this text?`,
                    answer: `This is a sample answer for question ${i + 1}. In a production environment, the AI would generate relevant questions and answers based on your input text.`
                }));
                setQuestions(mockQuestions);
            }
        } catch (err) {
            console.error('Q&A generation error:', err);
            showToast('Failed to generate questions', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = () => {
        if (questions.length === 0) return;

        let content = 'GENERATED Q&A\n============\n\n';
        questions.forEach((qa, i) => {
            content += `Q${i + 1}: ${qa.question}\n`;
            content += `A${i + 1}: ${qa.answer}\n\n`;
        });

        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'generated_qa.txt';
        a.click();
    };

    const toggleExpand = (index) => {
        setExpandedQ(expandedQ === index ? null : index);
    };

    return (
        <>
            <ToolOverlay toolId="qaGenerator" characterId={1} />
            <Navbar />

            <div className="research-tool-container fade-in">
                <div className="tool-header">
                    <button className="back-btn" onClick={() => navigate('/research')}>
                        <ArrowLeft size={18} /> {t('common.back')}
                    </button>
                    <div>
                        <h1><HelpCircle size={28} style={{ marginRight: '12px' }} />Q&A Generator</h1>
                        <p className="header-subtitle">Generate study questions from your documents</p>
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
                            <h3>Source Text</h3>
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
                            placeholder="Paste study material, lecture notes, or any text you want to generate questions from..."
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            rows={10}
                        />

                        <div className="options-row">
                            <label>Number of questions:</label>
                            <select
                                value={numQuestions}
                                onChange={(e) => setNumQuestions(parseInt(e.target.value))}
                            >
                                <option value={3}>3 Questions</option>
                                <option value={5}>5 Questions</option>
                                <option value={10}>10 Questions</option>
                                <option value={15}>15 Questions</option>
                            </select>
                        </div>

                        <button
                            className="btn-process"
                            onClick={handleGenerate}
                            disabled={loading || !inputText.trim()}
                        >
                            {loading ? (
                                <><Loader size={18} className="spin" /> Generating...</>
                            ) : (
                                'Generate Questions'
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
                            <h3>Generated Q&A ({questions.length})</h3>
                            {questions.length > 0 && (
                                <button className="btn-download-small" onClick={handleDownload}>
                                    <Download size={16} /> Download
                                </button>
                            )}
                        </div>

                        {questions.length === 0 && !loading && (
                            <div className="empty-output">
                                <HelpCircle size={48} />
                                <p>Questions will appear here</p>
                            </div>
                        )}

                        {loading && (
                            <div className="loading-output">
                                <Loader size={40} className="spin" />
                                <p>Generating questions from your text...</p>
                            </div>
                        )}

                        {questions.length > 0 && (
                            <div className="qa-results">
                                {questions.map((qa, index) => (
                                    <div
                                        key={index}
                                        className={`qa-item ${expandedQ === index ? 'expanded' : ''}`}
                                    >
                                        <div
                                            className="qa-question"
                                            onClick={() => toggleExpand(index)}
                                        >
                                            <span className="q-number">Q{index + 1}</span>
                                            <p>{qa.question}</p>
                                            {expandedQ === index ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                                        </div>
                                        {expandedQ === index && (
                                            <div className="qa-answer">
                                                <span className="a-label">Answer:</span>
                                                <p>{qa.answer}</p>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </motion.div>
                </div>
            </div>
        </>
    );
}

export default QAGenerator;
