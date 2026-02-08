import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { toolsAPI, chatAPI, researchChatAPI, ocrAPI } from '../../services/api';
import { useVoiceRecorder } from '../../hooks/useChatFeatures';
import { useToast } from '../../context/ToastContext';
import Navbar from '../Layout/Navbar';
import ToolOverlay from '../Utility/ToolOverlay';
import './ResearchAssistant.css';
import {
    AlertTriangle, Info, Plus, Upload, Search, Trash2,
    MessageCircle, FileText, Globe, HelpCircle, Stethoscope,
    Paperclip, Mic, Send
} from 'lucide-react';

// --- HELPER: CUSTOM MODAL COMPONENT ---
const ConfirmationModal = ({ isOpen, title, message, onConfirm, onCancel, confirmText = "Delete", cancelText = "Cancel", type = "danger" }) => {
    if (!isOpen) return null;
    return (
        <div className="custom-modal-overlay">
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="custom-modal-container"
            >
                <div className={`modal-icon-header ${type}`}>
                    {type === 'danger' ? <AlertTriangle size={24} /> : <Info size={24} />}
                </div>
                <h3>{title}</h3>
                <p>{message}</p>
                <div className="modal-actions">
                    <button className="btn-modal-cancel" onClick={onCancel}>{cancelText}</button>
                    <button className={`btn-modal-confirm ${type}`} onClick={onConfirm}>{confirmText}</button>
                </div>
            </motion.div>
        </div>
    );
};

// --- ENTRY VIEW: Paper vs Discovery (regular page, not modal) ---
const EntryView = ({ onSelectPaper, onSelectDiscovery, onBack }) => {
    const { t } = useTranslation();
    return (
        <div className="research-home entry-view">
            <div className="tool-header" style={{ marginBottom: '40px' }}>
                <button className="back-btn" onClick={onBack}>← {t('common.back', 'Back')}</button>
                <div>
                    <h1>{t('researchAssistant.title', 'Research Paper Assistant')}</h1>
                    <p className="header-subtitle">{t('researchAssistant.entryModal.subtitle', 'How would you like to get started?')}</p>
                </div>
            </div>

            <div className="entry-options-container">
                <motion.button
                    whileHover={{ scale: 1.02, y: -5 }}
                    whileTap={{ scale: 0.98 }}
                    className="entry-option-btn paper-option"
                    onClick={onSelectPaper}
                >
                    <Upload size={40} />
                    <div className="option-content">
                        <h3>{t('researchAssistant.entryModal.uploadTitle', 'I have a paper / PDF')}</h3>
                        <p>{t('researchAssistant.entryModal.uploadDesc', 'Upload your document to analyze, summarize, translate, or generate Q&A')}</p>
                    </div>
                </motion.button>

                <motion.button
                    whileHover={{ scale: 1.02, y: -5 }}
                    whileTap={{ scale: 0.98 }}
                    className="entry-option-btn discovery-option"
                    onClick={onSelectDiscovery}
                >
                    <Search size={40} />
                    <div className="option-content">
                        <h3>{t('researchAssistant.entryModal.searchTitle', 'Find papers for me')}</h3>
                        <p>{t('researchAssistant.entryModal.searchDesc', 'Describe your research topic and let AI discover relevant papers')}</p>
                    </div>
                </motion.button>
            </div>
        </div>
    );
};

// --- HELPER: DOWNLOAD FUNCTION ---
// ... (omitted for brevity if possible, but tool needs exact match or full chunk)
const downloadFile = (filename, content, type = 'text/plain') => {
    if (!content) return alert("No content to download");
    const element = document.createElement("a");
    const file = new Blob([content], { type: type });
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
};

// --- COMPONENTS ---

// UploadToolsView - Shows Quick Tools + Upload + Chat access
const UploadToolsView = ({ onPaperSelect, onNewGeneralChat, onSelectHistory, onBack, navigate }) => {
    const { t } = useTranslation();
    const { success, error: toastError } = useToast();
    const [recentChats, setRecentChats] = useState([]);
    const [deleteModal, setDeleteModal] = useState({ isOpen: false, chatId: null });

    useEffect(() => {
        const loadHistory = async () => {
            try {
                const data = await researchChatAPI.getChatHistory();
                if (data.success && data.chats) {
                    setRecentChats(data.chats.slice(0, 3));
                }
            } catch (err) {
                console.error("Failed to load history", err);
            }
        };
        loadHistory();
    }, []);

    const handleFileUpload = async (e) => {
        if (e.target.files[0]) {
            const formData = new FormData();
            formData.append('file', e.target.files[0]);
            try {
                const res = await toolsAPI.uploadPaper(formData);
                if (res.success && res.paper) {
                    onPaperSelect(res.paper);
                }
            } catch (err) {
                toastError(t('common.error'));
            }
        }
    };

    return (
        <div className="research-home">
            <div className="tool-header" style={{ marginBottom: '32px' }}>
                <button className="back-btn" onClick={onBack}>← {t('common.back')}</button>
                <div>
                    <h1>{t('researchAssistant.title')}</h1>
                    <p className="header-subtitle">{t('researchAssistant.entryModal.uploadDesc')}</p>
                </div>
            </div>

            {/* Upload Section */}
            <div className="action-cards-row" style={{ marginBottom: '32px' }}>
                <motion.div whileHover={{ y: -5 }} className="action-card upload-card" onClick={() => document.getElementById('file-upload-main').click()}>
                    <div className="card-icon"><Upload size={24} /></div>
                    <h3>{t('dashboard.tools.fileUpload.title', 'Upload Paper / PDF')}</h3>
                    <p>{t('dashboard.tools.fileUpload.desc', 'PDFs and images supported')}</p>
                    <input
                        type="file"
                        id="file-upload-main"
                        style={{ display: 'none' }}
                        accept=".pdf,.docx,.png,.jpg,.jpeg"
                        onChange={handleFileUpload}
                    />
                </motion.div>

                <motion.div whileHover={{ y: -5 }} className="action-card new-chat-card" onClick={onNewGeneralChat}>
                    <div className="card-icon"><MessageCircle size={24} /></div>
                    <h3>{t('researchAssistant.tabs.chat', 'Chat with AI')}</h3>
                    <p>{t('researchAssistant.chat.placeholder', 'Ask questions about your research')}</p>
                </motion.div>
            </div>

            {/* Quick Tools */}
            <div className="tools-row" style={{ marginBottom: '32px' }}>
                <h3 style={{ width: '100%', marginBottom: '16px', fontSize: '16px', color: 'var(--current-text-secondary)' }}>{t('researchAssistant.quickTools', 'Quick Tools')}</h3>
                <div className="action-cards-row" style={{ marginTop: '0' }}>
                    <motion.div whileHover={{ y: -5 }} className="action-card" onClick={() => navigate('/summarize')}>
                        <div className="card-icon"><FileText size={24} /></div>
                        <h3>{t('researchAssistant.tabs.summarization')}</h3>
                        <p>{t('researchAssistant.summarization.desc', 'Summarize documents & articles')}</p>
                    </motion.div>
                    <motion.div whileHover={{ y: -5 }} className="action-card" onClick={() => navigate('/translate')}>
                        <div className="card-icon"><Globe size={24} /></div>
                        <h3>{t('researchAssistant.tabs.translation')}</h3>
                        <p>{t('researchAssistant.translation.desc', 'Translate medical texts')}</p>
                    </motion.div>
                    <motion.div whileHover={{ y: -5 }} className="action-card" onClick={() => navigate('/ocr')}>
                        <div className="card-icon"><Search size={24} /></div>
                        <h3>{t('researchAssistant.tabs.ocr', 'OCR Scanner')}</h3>
                        <p>{t('researchAssistant.ocr.desc', 'Extract text from images')}</p>
                    </motion.div>
                    <motion.div whileHover={{ y: -5 }} className="action-card" onClick={() => navigate('/qa-generator')}>
                        <div className="card-icon"><HelpCircle size={24} /></div>
                        <h3>{t('researchAssistant.tabs.qa')}</h3>
                        <p>{t('researchAssistant.qa.desc', 'Generate study questions')}</p>
                    </motion.div>
                </div>
            </div>

            {/* Recent Sessions */}
            {recentChats.length > 0 && (
                <div className="papers-list-section">
                    <h3>{t('researchAssistant.sidebar.recent')}</h3>
                    <div className="papers-grid">
                        {recentChats.map(chat => (
                            <motion.div
                                key={chat._id}
                                className="paper-entry-card"
                                whileHover={{ scale: 1.01 }}
                                style={{ borderLeft: '4px solid var(--color-primary-cyan)', position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                            >
                                <div onClick={() => onSelectHistory(chat)} style={{ flex: 1, cursor: 'pointer' }}>
                                    <h4>{chat.title}</h4>
                                    <div className="paper-meta">
                                        <span className="author">{t('dashboard.recentActivity')}: {new Date(chat.updatedAt).toLocaleDateString()}</span>
                                    </div>
                                </div>
                                <button
                                    className="btn-delete-chat"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setDeleteModal({ isOpen: true, chatId: chat._id });
                                    }}
                                    title="Delete Chat"
                                    style={{
                                        background: 'transparent',
                                        border: 'none',
                                        fontSize: '1.2rem',
                                        cursor: 'pointer',
                                        padding: '5px 10px',
                                        opacity: 0.6
                                    }}
                                >
                                    <Trash2 size={16} />
                                </button>
                            </motion.div>
                        ))}
                    </div>

                    <ConfirmationModal
                        isOpen={deleteModal.isOpen}
                        title={t('common.confirmDelete', 'Confirm Deletion')}
                        message={t('researchAssistant.deleteConfirm', 'Are you sure you want to delete this chat session?')}
                        confirmText={t('common.delete', 'Delete')}
                        cancelText={t('common.cancel', 'Cancel')}
                        onCancel={() => setDeleteModal({ isOpen: false, chatId: null })}
                        onConfirm={async () => {
                            try {
                                const idToDelete = deleteModal.chatId;
                                setDeleteModal({ isOpen: false, chatId: null });
                                await researchChatAPI.deleteConversation(idToDelete);
                                setRecentChats(prev => prev.filter(c => c._id !== idToDelete));
                                success(t('researchAssistant.deleteSuccess', 'Session deleted successfully'));
                            } catch (err) {
                                console.error('Delete error:', err);
                                toastError(t('common.error', 'An error occurred'));
                            }
                        }}
                    />
                </div>
            )}
        </div>
    );
};

// PaperSearchView - AI-powered paper discovery
const PaperSearchView = ({ onPaperSelect, onBack }) => {
    const { t } = useTranslation();
    const [searchForm, setSearchForm] = useState({
        name: '',
        field: '',
        description: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [papers, setPapers] = useState([]);
    const [hasSearched, setHasSearched] = useState(false);

    const handleSearch = async () => {
        const query = `${searchForm.name} ${searchForm.field} ${searchForm.description}`.trim();
        if (!query) return;

        setLoading(true);
        setError(null);
        setHasSearched(true);

        try {
            const data = await toolsAPI.searchResearch(query);
            if (data.success && data.papers) {
                setPapers(data.papers);
            } else {
                setPapers([]);
            }
        } catch (err) {
            setError(t('common.error', 'Failed to search. Please try again.'));
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="research-home">
            <div className="tool-header" style={{ marginBottom: '32px' }}>
                <button className="back-btn" onClick={onBack}>← {t('common.back')}</button>
                <div>
                    <h1>{t('researchAssistant.entryModal.searchTitle', 'Find Papers for Me')}</h1>
                    <p className="header-subtitle">{t('researchAssistant.entryModal.searchDesc')}</p>
                </div>
            </div>

            {/* Search Form */}
            <div className="search-form-container" style={{ width: '100%', maxWidth: '900px' }}>
                <div className="form-group" style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', color: 'var(--current-text-secondary)' }}>
                        {t('researchAssistant.search.paperName', 'Paper Name (optional)')}
                    </label>
                    <input
                        type="text"
                        placeholder={t('researchAssistant.search.paperNamePlaceholder', 'e.g., COVID-19 vaccine efficacy study')}
                        value={searchForm.name}
                        onChange={(e) => setSearchForm({ ...searchForm, name: e.target.value })}
                        style={{
                            width: '100%',
                            padding: '14px 16px',
                            background: 'var(--current-surface)',
                            border: '1px solid var(--current-border)',
                            borderRadius: '8px',
                            color: 'var(--current-text-primary)',
                            fontSize: '15px'
                        }}
                    />
                </div>

                <div className="form-group" style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', color: 'var(--current-text-secondary)' }}>
                        {t('researchAssistant.search.field', 'Research Field')}
                    </label>
                    <input
                        type="text"
                        placeholder={t('researchAssistant.search.fieldPlaceholder', 'e.g., Cardiology, Oncology, Neurology')}
                        value={searchForm.field}
                        onChange={(e) => setSearchForm({ ...searchForm, field: e.target.value })}
                        style={{
                            width: '100%',
                            padding: '14px 16px',
                            background: 'var(--current-surface)',
                            border: '1px solid var(--current-border)',
                            borderRadius: '8px',
                            color: 'var(--current-text-primary)',
                            fontSize: '15px'
                        }}
                    />
                </div>

                <div className="form-group" style={{ marginBottom: '24px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', color: 'var(--current-text-secondary)' }}>
                        {t('researchAssistant.search.description', 'Description / Keywords')}
                    </label>
                    <textarea
                        placeholder={t('researchAssistant.search.descriptionPlaceholder', 'Describe what you are looking for...')}
                        value={searchForm.description}
                        onChange={(e) => setSearchForm({ ...searchForm, description: e.target.value })}
                        rows={4}
                        style={{
                            width: '100%',
                            padding: '14px 16px',
                            background: 'var(--current-surface)',
                            border: '1px solid var(--current-border)',
                            borderRadius: '8px',
                            color: 'var(--current-text-primary)',
                            fontSize: '15px',
                            resize: 'vertical'
                        }}
                    />
                </div>

                <button
                    className="btn-search"
                    onClick={handleSearch}
                    disabled={loading || (!searchForm.name && !searchForm.field && !searchForm.description)}
                    style={{
                        width: '100%',
                        padding: '16px',
                        background: 'var(--color-primary-cyan)',
                        border: 'none',
                        borderRadius: '10px',
                        color: '#fff',
                        fontSize: '16px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px'
                    }}
                >
                    <Search size={20} />
                    {loading ? t('common.loading', 'Searching...') : t('researchAssistant.search.findPapers', 'Find Papers')}
                </button>
            </div>

            {error && <p className="error-text" style={{ color: 'var(--color-danger)', textAlign: 'center', marginTop: '20px' }}>{error}</p>}

            {/* Results */}
            {hasSearched && (
                <div className="papers-list-section" style={{ marginTop: '40px' }}>
                    <h3>{t('researchAssistant.search.results', 'Search Results')}</h3>
                    <div className="papers-grid">
                        {papers.length > 0 ? papers.map(paper => (
                            <motion.div
                                key={paper.id}
                                className="paper-entry-card"
                                onClick={() => onPaperSelect(paper)}
                                whileHover={{ scale: 1.01 }}
                            >
                                <h4>{paper.title}</h4>
                                <div className="paper-meta">
                                    <span className="author">{paper.author || paper.authors || 'Unknown Author'}</span>
                                    <span className="journal">{paper.year || 'Unknown Year'}</span>
                                </div>
                                <p className="paper-abstract">{paper.abstract || paper.summary || 'No abstract available.'}</p>
                            </motion.div>
                        )) : (
                            <p style={{ opacity: 0.6, textAlign: 'center', gridColumn: '1 / -1' }}>
                                {t('researchAssistant.search.noResults', 'No papers found. Try different keywords.')}
                            </p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

// 1. Home View
const HomeView = ({ onPaperSelect, onNewGeneralChat, onSelectHistory, onStartOCR }) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { success, error: toastError } = useToast();
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [papers, setPapers] = useState([]);
    const [recentChats, setRecentChats] = useState([]);
    const [deleteModal, setDeleteModal] = useState({ isOpen: false, chatId: null });

    // Initial load? Optional.

    // Load History
    useEffect(() => {
        const loadHistory = async () => {
            try {
                const data = await researchChatAPI.getChatHistory();
                if (data.success && data.chats) {
                    // Show latest 3 research chats
                    setRecentChats(data.chats.slice(0, 3));
                }
            } catch (err) {
                console.error("Failed to load history", err);
            }
        };
        loadHistory();
    }, []);

    const handleSearch = async () => {
        if (!searchQuery.trim()) return;
        setLoading(true);
        setError(null);
        try {
            const data = await toolsAPI.searchResearch(searchQuery);
            if (data.success && data.papers) {
                setPapers(data.papers);
            } else {
                setPapers([]);
            }
        } catch (err) {
            setError("Failed to fetch papers. Please try again.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const displayPapers = papers.length > 0 ? papers : [];

    return (
        <div className="research-home">
            <div className="tool-header" style={{ marginBottom: '40px' }}>
                <button className="back-btn" onClick={() => navigate('/dashboard', { state: { activeTab: 'tools' } })}>← {t('common.back')}</button>
                <div>
                    <h1>{t('researchAssistant.title')}</h1>
                    <p className="header-subtitle">{t('dashboard.tools.researchAssistant.desc')}</p>
                </div>
            </div>

            <div className="action-cards-row">
                <motion.div whileHover={{ y: -5 }} className="action-card new-chat-card" onClick={onNewGeneralChat}>
                    <div className="card-icon"><Plus size={24} /></div>
                    <h3>{t('researchAssistant.sidebar.newAnalysis')}</h3>
                    <p>{t('researchAssistant.sidebar.startFresh')}</p>
                </motion.div>

                <motion.div whileHover={{ y: -5 }} className="action-card upload-card" onClick={() => document.getElementById('file-upload').click()}>
                    <div className="card-icon"><Upload size={24} /></div>
                    <h3>{t('dashboard.tools.fileUpload.title')}</h3>
                    <p>{t('dashboard.tools.fileUpload.desc')}</p>
                    <input
                        type="file"
                        id="file-upload"
                        style={{ display: 'none' }}
                        accept=".pdf,.docx"
                        onChange={async (e) => {
                            if (e.target.files[0]) {
                                const formData = new FormData();
                                formData.append('file', e.target.files[0]);
                                try {
                                    const res = await toolsAPI.uploadPaper(formData);
                                    if (res.success && res.paper) {
                                        onPaperSelect(res.paper);
                                    }
                                } catch (err) {
                                    toastError(t('common.error'));
                                }
                            }
                        }}
                    />
                </motion.div>
                <motion.div whileHover={{ y: -5 }} className="action-card discover-card" onClick={onStartOCR}>
                    <div className="card-icon"><Search size={24} /></div>
                    <h3>{t('researchAssistant.tabs.ocr')}</h3>
                    <p>{t('dashboard.tools.fileUpload.desc', 'Extract text from images')}</p>
                </motion.div>
            </div>

            {/* Quick Access to Standalone Tools */}
            <div className="tools-row" style={{ marginTop: '24px', marginBottom: '32px' }}>
                <h3 style={{ width: '100%', marginBottom: '16px', fontSize: '16px', color: 'var(--current-text-secondary)' }}>Quick Tools</h3>
                <div className="action-cards-row" style={{ marginTop: '0' }}>
                    <motion.div whileHover={{ y: -5 }} className="action-card" onClick={() => navigate('/summarize')}>
                        <div className="card-icon"><FileText size={24} /></div>
                        <h3>{t('researchAssistant.tabs.summarization')}</h3>
                        <p>Summarize documents & articles</p>
                    </motion.div>
                    <motion.div whileHover={{ y: -5 }} className="action-card" onClick={() => navigate('/translate')}>
                        <div className="card-icon"><Globe size={24} /></div>
                        <h3>{t('researchAssistant.tabs.translation')}</h3>
                        <p>Translate medical texts</p>
                    </motion.div>
                    <motion.div whileHover={{ y: -5 }} className="action-card" onClick={() => navigate('/ocr')}>
                        <div className="card-icon"><Search size={24} /></div>
                        <h3>OCR Scanner</h3>
                        <p>Extract text from images</p>
                    </motion.div>
                    <motion.div whileHover={{ y: -5 }} className="action-card" onClick={() => navigate('/qa-generator')}>
                        <div className="card-icon"><HelpCircle size={24} /></div>
                        <h3>{t('researchAssistant.tabs.qa')}</h3>
                        <p>Generate study questions</p>
                    </motion.div>
                </div>
            </div>

            {/* Recent Sessions */}
            {recentChats.length > 0 && (
                <div className="papers-list-section" style={{ marginTop: '0px', marginBottom: '20px' }}>
                    <h3>{t('researchAssistant.sidebar.recent')}</h3>
                    <div className="papers-grid">
                        {recentChats.map(chat => (
                            <motion.div
                                key={chat._id}
                                className="paper-entry-card"
                                whileHover={{ scale: 1.01 }}
                                style={{ borderLeft: '4px solid var(--color-primary-cyan)', position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                            >
                                <div onClick={() => onSelectHistory(chat)} style={{ flex: 1, cursor: 'pointer' }}>
                                    <h4>{chat.title}</h4>
                                    <div className="paper-meta">
                                        <span className="author">{t('dashboard.recentActivity')}: {new Date(chat.updatedAt).toLocaleDateString()}</span>
                                    </div>
                                </div>
                                <button
                                    className="btn-delete-chat"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setDeleteModal({ isOpen: true, chatId: chat._id });
                                    }}
                                    title="Delete Chat"
                                    style={{
                                        background: 'transparent',
                                        border: 'none',
                                        fontSize: '1.2rem',
                                        cursor: 'pointer',
                                        padding: '5px 10px',
                                        opacity: 0.6,
                                        transition: 'opacity 0.2s'
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
                                    onMouseLeave={(e) => e.currentTarget.style.opacity = '0.6'}
                                >
                                    <Trash2 size={16} />
                                </button>
                            </motion.div>
                        ))}
                    </div>

                    <ConfirmationModal
                        isOpen={deleteModal.isOpen}
                        title={t('common.confirmDelete', 'Confirm Deletion')}
                        message={t('researchAssistant.deleteConfirm', 'Are you sure you want to delete this chat session? This action cannot be undone.')}
                        confirmText={t('common.delete', 'Delete')}
                        cancelText={t('common.cancel', 'Cancel')}
                        onCancel={() => setDeleteModal({ isOpen: false, chatId: null })}
                        onConfirm={async () => {
                            try {
                                const idToDelete = deleteModal.chatId;
                                setDeleteModal({ isOpen: false, chatId: null });
                                await researchChatAPI.deleteConversation(idToDelete);
                                setRecentChats(prev => prev.filter(c => c._id !== idToDelete));
                                success(t('researchAssistant.deleteSuccess', 'Session deleted successfully'));
                            } catch (err) {
                                console.error('Delete error:', err);
                                toastError(t('common.error', 'An error occurred'));
                            }
                        }}
                    />
                </div>
            )}

            <div className="papers-list-section">
                <h3>{t('drugChecker.search')}</h3>
                <div className="search-bar-row">
                    <input
                        type="text"
                        placeholder={t('drugChecker.placeholder')}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    />
                    <button className="btn-search" onClick={handleSearch} disabled={loading}>
                        {loading ? t('common.loading') : t('common.loading') === 'Loading...' ? 'Search' : 'بحث'}
                    </button>
                </div>

                {error && <p className="error-text" style={{ color: 'var(--color-danger)' }}>{error}</p>}

                <div className="papers-grid">
                    {displayPapers.map(paper => (
                        <motion.div
                            key={paper.id}
                            className="paper-entry-card"
                            onClick={() => onPaperSelect(paper)}
                            whileHover={{ scale: 1.01 }}
                        >
                            <h4>{paper.title}</h4>
                            <div className="paper-meta">
                                <span className="author">{paper.author || paper.authors || 'Unknown Author'}</span>
                                <span className="journal">{paper.year || 'Unknown Year'}</span>
                            </div>
                            <p className="paper-abstract">{paper.abstract || paper.summary || 'No abstract available.'}</p>
                        </motion.div>
                    ))}
                    {!loading && displayPapers.length === 0 && <p style={{ opacity: 0.6 }}>No papers found. Try searching.</p>}
                </div>
            </div>
        </div>
    );
};

// 2. Paper View with Sidebar
const PaperView = ({ paper, onBack, initialMode = 'chat', onSwitchPaper }) => {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState(initialMode);
    const [history, setHistory] = useState([]);

    // Lifted State for Persistence
    const [chatId, setChatId] = useState(null);
    const [chatInput, setChatInput] = useState('');
    const [ocrState, setOcrState] = useState({
        selectedImage: null,
        previewUrl: null,
        extractedText: '',
        loading: false
    });
    const [cachedResults, setCachedResults] = useState({
        summary: null,
        translation: null,
        qaResults: null
    });
    const [loadingChat, setLoadingChat] = useState(false);

    const fetchHistory = async () => {
        const data = await researchChatAPI.getChatHistory();
        if (data.success && data.chats) {
            setHistory(data.chats);
        }
    };

    const handleChatCreated = () => {
        fetchHistory();
    };

    // Initialize Chat/Session
    useEffect(() => {
        const initChat = async () => {
            setLoadingChat(true);
            try {
                let currentChatId = null;
                let chatData = null;

                if (paper.isHistory) {
                    currentChatId = paper.id;
                    const res = await researchChatAPI.getConversation(paper.id);
                    if (res.success && res.chat) {
                        chatData = res.chat;
                    }
                } else {
                    // Create new chat session
                    const res = await researchChatAPI.createNewChat({
                        title: paper.id === 'general' ? 'New Analysis' : paper.title
                    });
                    if (res.success && res.chat) {
                        currentChatId = res.chat._id;
                        chatData = res.chat;
                        handleChatCreated();
                    }
                }

                if (currentChatId) {
                    setChatId(currentChatId);
                    // Load OCR data if it exists
                    if (chatData?.ocrData) {
                        setOcrState(prev => ({
                            ...prev,
                            extractedText: chatData.ocrData.extractedText || '',
                            fileName: chatData.ocrData.fileName
                        }));
                    }
                    // Load cached results
                    setCachedResults({
                        summary: chatData?.summary || null,
                        translation: chatData?.translation || null,
                        qaResults: chatData?.qaResults || null
                    });
                }
            } catch (err) {
                console.error("Session init error:", err);
            } finally {
                setLoadingChat(false);
            }
        };

        initChat();
    }, [paper.id]);

    // Fetch history for sidebar
    useEffect(() => {
        fetchHistory(); // refresh on mount/updates
    }, []);

    // Also fetch on paper change if needed, but the main dependency is usually enough or handled by logic
    useEffect(() => {
        if (paper) fetchHistory();
    }, [paper]);


    const handleAddToChat = (text) => {
        setChatInput(prev => (prev ? prev + '\n\n' : '') + text);
        setActiveTab('chat');
    };


    // Tab Content Components
    const renderContent = () => {
        // Prefer extracted text, then abstract, then summary
        const contextText = ocrState.extractedText || paper.abstract || paper.summary || "";

        switch (activeTab) {
            case 'chat': return <ChatTab paper={paper} chatId={chatId} setChatId={setChatId} onChatCreated={handleChatCreated} input={chatInput} setInput={setChatInput} text={contextText} />;
            case 'summarization': return <SummaryTab paper={paper} chatId={chatId} cachedResult={cachedResults.summary} setCachedResult={(r) => setCachedResults(prev => ({ ...prev, summary: r }))} text={contextText} />;
            case 'translation': return <TranslationTab paper={paper} chatId={chatId} cachedResult={cachedResults.translation} setCachedResult={(r) => setCachedResults(prev => ({ ...prev, translation: r }))} text={contextText} />;
            case 'ocr': return <OCRTab paper={paper} chatId={chatId} ocrState={ocrState} setOcrState={setOcrState} onAddToChat={handleAddToChat} />;
            case 'qa': return <QAGenerationTab paper={paper} chatId={chatId} cachedResult={cachedResults.qaResults} setCachedResult={(r) => setCachedResults(prev => ({ ...prev, qaResults: r }))} text={contextText} />;
            default: return <ChatTab paper={paper} chatId={chatId} setChatId={setChatId} onChatCreated={handleChatCreated} input={chatInput} setInput={setChatInput} text={contextText} />;
        }
    };

    return (
        <div className="paper-view">
            <div className="tool-header" style={{ marginBottom: '24px', padding: '0 0 0 16px' }}>
                <button className="back-btn" onClick={onBack}>← {t('researchAssistant.backHome')}</button>
                <h2>{paper.title || t('researchAssistant.sidebar.untitled')}</h2>
            </div>

            <div className="paper-layout-with-sidebar">
                {/* Sidebar List */}
                <div className="side-chat-list">
                    <div className="side-chat-header">{t('researchAssistant.sidebar.recent')}</div>
                    <div className="side-chat-items">
                        <div
                            className={`side - chat - item ${paper.id === 'general' ? 'active' : ''} `}
                            onClick={() => onSwitchPaper({ id: 'general', title: t('researchAssistant.sidebar.newAnalysis') })}
                        >
                            <div className="side-chat-item-title"><Plus size={14} style={{ marginRight: '4px' }} /> {t('researchAssistant.sidebar.newAnalysis')}</div>
                            <div className="side-chat-item-date">{t('researchAssistant.sidebar.startFresh')}</div>
                        </div>

                        {history.map(chat => (
                            <div
                                key={chat._id}
                                className={`side - chat - item ${paper.id === chat._id ? 'active' : ''} `}
                                onClick={() => onSwitchPaper({ id: chat._id, title: chat.title, isHistory: true })}
                            >
                                <div className="side-chat-item-title">{chat.title || t('researchAssistant.sidebar.untitled')}</div>
                                <div className="side-chat-item-date">{new Date(chat.updatedAt).toLocaleDateString()}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Main Content - Chat Only */}
                <div className="tab-content-area-bside">
                    <div className="chat-content-header" style={{ padding: '16px', borderBottom: '1px solid var(--current-border)' }}>
                        <MessageCircle size={18} style={{ marginRight: '8px', color: 'var(--color-primary-cyan)' }} />
                        <span style={{ fontWeight: 600 }}>{t('researchAssistant.tabs.chat', 'Chat')}</span>
                    </div>

                    <div className="tab-content-wrapper">
                        <ChatTab
                            paper={paper}
                            chatId={chatId}
                            setChatId={setChatId}
                            onChatCreated={handleChatCreated}
                            input={chatInput}
                            setInput={setChatInput}
                            text={ocrState.extractedText}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- TAB COMPONENTS ---

const ChatTab = ({ paper, chatId, setChatId, onChatCreated, input, setInput, text }) => {
    const { t } = useTranslation();
    const { success, error: toastError } = useToast();
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const endRef = useRef(null);
    const initialized = useRef(false);
    const isNewSession = useRef(false); // Track if this is a fresh session to rename
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

    const { isRecording, transcript, toggleRecording } = useVoiceRecorder();

    // Sync voice transcript to input
    useEffect(() => {
        if (transcript) {
            setInput(transcript);
        }
    }, [transcript]);

    // Initialize Chat Messages when chatId is available
    useEffect(() => {
        const loadMessages = async () => {
            if (!chatId) return;

            setMessages([]);
            setLoading(true);
            try {
                const data = await researchChatAPI.getConversation(chatId);
                if (data.success && data.chat) {
                    const mappedMessages = data.chat.messages.map(m => ({
                        id: m._id || Date.now() + Math.random(),
                        type: m.sender === 'user' ? 'user' : 'bot',
                        text: m.content
                    }));

                    // Add attachment messages
                    const attachmentMessages = (data.chat.attachments || []).map(att => ({
                        id: 'att-' + (att._id || Math.random()),
                        type: 'user',
                        text: att.originalName,
                        attachment: att
                    }));

                    setMessages([...attachmentMessages, ...mappedMessages]);
                }
            } catch (err) {
                console.error("Load messages error:", err);
            } finally {
                setLoading(false);
            }
        };

        if (chatId) {
            loadMessages();
        }
    }, [chatId]);

    // Handle initial bot message for TRUE new sessions (where chatId was just created but no messages yet)
    useEffect(() => {
        if (chatId && messages.length === 0 && !loading && !paper.isHistory) {
            const introText = paper.id !== 'general'
                ? t('researchAssistant.chat.introPaper', { title: paper.title })
                : t('researchAssistant.chat.introGeneral');

            setMessages([{ id: 'intro', type: 'bot', text: introText }]);
            isNewSession.current = true;
        }
    }, [chatId, messages.length, loading, paper.isHistory]);

    const handleSend = async () => {
        if (!input.trim() || !chatId) return;

        const userText = input;
        const userMsg = { id: Date.now(), type: 'user', text: userText };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            const response = await researchChatAPI.sendMessage(userText, chatId, text);
            const botText = response.reply || response.response || "I processed your request."; // Fallback text

            const botMsg = { id: Date.now() + 1, type: 'bot', text: botText };
            setMessages(prev => [...prev, botMsg]);

            // Rename logic: Only if it's a new session and this is the first user message
            if (isNewSession.current) {
                const newTitle = userText.length > 25 ? userText.substring(0, 25) + '...' : userText;
                try {
                    await researchChatAPI.renameConversation(chatId, newTitle);
                    if (onChatCreated) onChatCreated(); // Update sidebar
                    isNewSession.current = false; // Done renaming
                } catch (e) { console.warn("Rename failed", e); }
            }

        } catch (err) {
            console.error(err);
            setMessages(prev => [...prev, { id: Date.now() + 1, type: 'bot', text: "Sorry, I couldn't process that. Please try again." }]);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleSend();
        }
    };

    // Placeholder handlers
    const handleVoiceClick = () => {
        toggleRecording();
    };

    const handleFileUploadClick = () => {
        document.getElementById('chat-file-upload').click();
    };

    const onFileSelected = async (e) => {
        if (e.target.files[0]) {
            const file = e.target.files[0];
            const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

            // Check if image or PDF for OCR
            if (file.type.startsWith('image/') || isPdf) {
                setLoading(true);
                try {
                    let fileToSend = file;

                    // Handle PDF specific: Check size, skip compression
                    if (isPdf) {
                        if (file.size > 1024 * 1024) {
                            throw new Error("PDF file size exceeds 1MB limit for OCR.");
                        }
                    } else {
                        // Image: Compress
                        try {
                            fileToSend = await compressImage(file);
                        } catch (err) {
                            console.error("Chat OCR Compression failed, using original:", err);
                            fileToSend = file;
                        }
                    }

                    const formData = new FormData();
                    formData.append('file', fileToSend);

                    const data = await researchChatAPI.analyzeImage(formData, chatId);

                    if (data && data.success && data.analysis) {
                        const text = data.analysis;

                        // Add image to chat messages
                        if (data.attachment) {
                            const imgMsg = {
                                id: Date.now(),
                                type: 'user',
                                text: data.attachment.originalName,
                                attachment: data.attachment
                            };
                            setMessages(prev => [...prev, imgMsg]);
                        }

                        // Optionally add analysis to input
                        setInput(prev => prev + (prev ? '\n' : '') + "**Analysis:**\n" + text);
                    } else {
                        throw new Error("Failed to analyze image.");
                    }
                } catch (err) {
                    console.error("OCR Error in Chat:", err);
                    let msg = "Failed to extract text.";
                    if (err.message && (err.message.includes("PDF") || err.message.includes("Error"))) msg = err.message;
                    alert(msg);
                } finally {
                    setLoading(false);
                    // Reset input so same file can be selected again if needed
                    e.target.value = '';
                }
            } else {
                // Formatting for other files or existing logic
                alert(`Selected file: ${file.name} `);
            }
        }
    };

    const messagesContainerRef = useRef(null);

    useEffect(() => {
        if (!messagesContainerRef.current) return;

        const container = messagesContainerRef.current;
        const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 150;

        if (isNearBottom || messages.length <= 2) {
            container.scrollTo({
                top: container.scrollHeight,
                behavior: messages.length <= 2 ? 'auto' : 'smooth'
            });
        }
    }, [messages]);

    return (
        <div className="tab-chat-container">
            {/* Chat Header with Delete Button */}
            {chatId && (
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 16px',
                    borderBottom: '1px solid var(--current-border)',
                    background: 'var(--current-surface)'
                }}>
                    <h4 style={{ margin: 0, fontSize: '1rem', opacity: 0.8 }}>{t('researchAssistant.tabs.chat')}</h4>
                    <button
                        onClick={() => setIsDeleteDialogOpen(true)}
                        title="Delete Chat"
                        style={{
                            background: 'transparent',
                            border: '1px solid rgba(255, 0, 0, 0.3)',
                            borderRadius: '4px',
                            color: 'rgba(255, 0, 0, 0.8)',
                            padding: '4px 12px',
                            cursor: 'pointer',
                            fontSize: '0.85rem',
                            transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(255, 0, 0, 0.1)';
                            e.currentTarget.style.borderColor = 'rgba(255, 0, 0, 0.6)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'transparent';
                            e.currentTarget.style.borderColor = 'rgba(255, 0, 0, 0.3)';
                        }}
                    >
                        <Trash2 size={14} style={{ marginRight: '6px' }} /> Delete
                    </button>

                    <ConfirmationModal
                        isOpen={isDeleteDialogOpen}
                        title={t('common.confirmDelete')}
                        message={t('researchAssistant.deleteConfirm')}
                        onCancel={() => setIsDeleteDialogOpen(false)}
                        onConfirm={async () => {
                            try {
                                setIsDeleteDialogOpen(false);
                                await researchChatAPI.deleteConversation(chatId);
                                success(t('researchAssistant.deleteSuccess'));
                                window.location.href = '/research';
                            } catch (err) {
                                console.error('Delete error:', err);
                                toastError(t('common.error'));
                            }
                        }}
                    />
                </div>
            )}
            <div className="chat-messages-area">
                {messages.length === 0 && !loading && <div className="empty-chat-hint">{t('researchAssistant.chat.placeholder')}</div>}
                {messages.map(msg => (
                    <div key={msg.id} className={`chat-bubble-row ${msg.type}`}>
                        {msg.type === 'bot' && <div className="avatar-bot"><Stethoscope size={18} /></div>}
                        <div className="chat-bubble-content">
                            <p>{msg.text}</p>
                            {msg.attachment && msg.attachment.type === 'image' && (
                                <img
                                    src={`http://localhost:5000/${msg.attachment.path}`}
                                    alt="attachment"
                                    style={{ maxWidth: '300px', borderRadius: '8px', marginTop: '8px', display: 'block' }}
                                />
                            )}
                            {msg.attachment && msg.attachment.type === 'pdf' && (
                                <div style={{ marginTop: '8px', padding: '8px', background: '#f0f0f0', borderRadius: '4px' }}>
                                    <FileText size={14} style={{ marginRight: '6px', display: 'inline' }} /> {msg.attachment.originalName}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
                {loading && <div className="chat-bubble-row bot"><div className="avatar-bot"><Stethoscope size={18} /></div><div className="chat-bubble-content"><div className="typing-dot-indicator"><span>.</span><span>.</span><span>.</span></div></div></div>}
                <div ref={endRef} />
            </div>

            {/* Styling wrapper for input area */}
            <div className="chat-input-wrapper-styled">
                <button className="btn-chat-action" onClick={handleFileUploadClick} title="Upload File">
                    <Paperclip size={18} />
                </button>
                <input
                    type="file"
                    id="chat-file-upload"
                    style={{ display: 'none' }}
                    onChange={onFileSelected}
                    accept="image/*,application/pdf"
                />

                <input
                    type="text"
                    placeholder={isRecording ? t('chat.voiceRecording') : t('researchAssistant.chat.placeholder')}
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    disabled={loading || !chatId}
                />

                <button
                    className={`btn - chat - action ${isRecording ? 'recording' : ''} `}
                    onClick={handleVoiceClick}
                    title={isRecording ? "Stop recording" : "Voice Message"}
                >
                    <Mic size={18} />
                </button>

                <button className="btn-send-chat" onClick={handleSend} disabled={loading || !chatId}><Send size={16} /></button>
            </div>
        </div >
    );
};

// Helper to safely render AI content that might accidentally be returned as an object
const renderSafeContent = (content) => {
    if (!content) return "";
    if (typeof content === 'string') return content;
    if (typeof content === 'object') {
        // If it's a simple object with common keys, try to extract first value or stringify
        try {
            return JSON.stringify(content, null, 2);
        } catch (e) {
            return "[Complex Data]";
        }
    }
    return String(content);
};

const SummaryTab = ({ paper, chatId, cachedResult, setCachedResult, text }) => {
    const { t } = useTranslation();
    const { error: toastError } = useToast();
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Use cache if available
        if (cachedResult?.text) {
            try {
                setSummary(JSON.parse(cachedResult.text));
                return;
            } catch (e) {
                console.error("Parse summary cache error:", e);
                // If not JSON, maybe it's raw string? 
                setSummary({ background: cachedResult.text, methods: "", findings: "", conclusions: "" });
            }
        }

        // If it's general and no text, show placeholder. But if text exists, allow summary.
        if (paper.id === 'general' && !text) return;

        const fetchSummary = async () => {
            setLoading(true);
            try {
                const data = await toolsAPI.summarizePaper(paper.id, text);
                if (data.success && data.summary) {
                    setSummary(data.summary);
                    // Persist to DB
                    if (chatId) {
                        await researchChatAPI.saveSummary(chatId, JSON.stringify(data.summary));
                        if (setCachedResult) setCachedResult({ text: JSON.stringify(data.summary) });
                    }
                } else {
                    setSummary({
                        background: paper.abstract || "No detailed background available.",
                        methods: "Automated analysis pending...",
                        findings: "Not extracted yet.",
                        conclusions: "Please read full text."
                    });
                }
            } catch (err) {
                setSummary({
                    background: "Error generating summary.",
                    methods: "N/A",
                    findings: "N/A",
                    conclusions: "N/A"
                });
            } finally {
                setLoading(false);
            }
        };
        fetchSummary();
    }, [paper.id, text, cachedResult]);

    const handleDownload = () => {
        if (!summary) return;
        const textContent = `
SUMMARY: ${paper.title}
---------------------------
    BACKGROUND:
${renderSafeContent(summary.background)}

METHODS:
${renderSafeContent(summary.methods)}

FINDINGS:
${renderSafeContent(summary.findings)}

CONCLUSIONS:
${renderSafeContent(summary.conclusions)}
`;
        downloadFile(`${paper.title} _summary.txt`, textContent);
    };

    if (paper.id === 'general' && !text && !summary) return <div className="placeholder-tab">{t('researchAssistant.tabs.summarization')} - Please upload a file and extract text first.</div>;
    if (loading) return <div className="loading-state">{t('common.loading')}</div>;

    return (
        <div className="tab-summary-container">
            <div className="summary-header">
                <h3>{t('labExplainer.findings')}</h3>
                <button className="btn-download" onClick={handleDownload}>⬇ {t('common.loading') === 'Loading...' ? 'Download' : 'تحميل'}</button>
            </div>

            {summary && (
                <>
                    <div className="summary-section">
                        <h4>Background</h4>
                        <p>{renderSafeContent(summary.background)}</p>
                    </div>
                    <div className="summary-section">
                        <h4>Methods</h4>
                        <p>{renderSafeContent(summary.methods)}</p>
                    </div>
                    <div className="summary-section">
                        <h4>Key Findings</h4>
                        <p>{renderSafeContent(summary.findings)}</p>
                    </div>
                    <div className="summary-section">
                        <h4>Conclusions</h4>
                        <p>{renderSafeContent(summary.conclusions)}</p>
                    </div>
                </>
            )}
        </div>
    );
};

const TranslationTab = ({ paper, chatId, cachedResult, setCachedResult, text }) => {
    const { t } = useTranslation();
    const { error: toastError } = useToast();
    const [translating, setTranslating] = useState(false);
    const [translatedText, setTranslatedText] = useState(cachedResult?.text || null);
    const [targetLang, setTargetLang] = useState(cachedResult?.targetLanguage || 'ar');

    const handleTranslate = async () => {
        if (paper.id === 'general' && !text) return;
        setTranslating(true);
        try {
            const data = await toolsAPI.translatePaper(paper.id, targetLang, text);
            if (data.success) {
                const result = data.translation || "Translation completed successfully.";
                setTranslatedText(result);
                // Persist to DB
                if (chatId) {
                    await researchChatAPI.saveTranslation(chatId, result, targetLang);
                    if (setCachedResult) setCachedResult({ text: result, targetLanguage: targetLang });
                }
            } else {
                setTranslatedText("Failed to translate.");
            }
        } catch (err) {
            setTranslatedText("Error connecting to translation service.");
        } finally {
            setTranslating(false);
        }
    };

    const handleDownload = () => {
        if (!translatedText) return;
        downloadFile(`${paper.title}_${targetLang}.txt`, translatedText);
    };

    if (paper.id === 'general' && !text && !translatedText) return <div className="placeholder-tab">{t('researchAssistant.tabs.translation')} - Please upload a file and extract text first.</div>;

    return (
        <div className="tab-translation-container">
            <div className="translation-controls">
                <h3>{t('researchAssistant.tabs.translation')}</h3>
                <div className="lang-selectors">
                    <span className={`lang-tag ${targetLang === 'ar' ? '' : 'inactive'}`} onClick={() => setTargetLang('ar')}>{t('settings.language.en')} ➝ {t('settings.language.ar')}</span>
                    <span className={`lang-tag ${targetLang === 'en' ? '' : 'inactive'}`} onClick={() => setTargetLang('en')}>{t('settings.language.ar')} ➝ {t('settings.language.en')}</span>
                </div>
            </div>

            {!translatedText ? (
                <>
                    <p className="translation-hint">Full paper translation will be generated. This may take a few moments.</p>
                    <button className="btn-start-translate" onClick={handleTranslate} disabled={translating}>
                        {translating ? 'Translating...' : 'Start Translation'}
                    </button>
                </>
            ) : (
                <div className="translation-result">
                    <div className="result-header">
                        <span>✅ Translation Complete</span>
                        <button className="btn-download-sm" onClick={handleDownload}>Download Text</button>
                    </div>
                    <p>{translatedText}</p>
                </div>
            )}
        </div>
    );
};

const QAGenerationTab = ({ paper, chatId, cachedResult, setCachedResult, text }) => {
    const { t } = useTranslation();
    const { error: toastError } = useToast();
    const [qaList, setQaList] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Use cache if available
        if (cachedResult?.questions?.length > 0) {
            try {
                // If it's a string array of Q:|A:, we can split it or keep as is.
                // But the UI expects [{q, a}, ...]
                // Let's check format
                if (typeof cachedResult.questions[0] === 'string' && cachedResult.questions[0].includes(' | ')) {
                    const parsed = cachedResult.questions.map(str => {
                        const [q, a] = str.split(' | ');
                        return { q: q.replace('Q: ', ''), a: a ? a.replace('A: ', '') : "" };
                    });
                    setQaList(parsed);
                } else {
                    setQaList(cachedResult.questions);
                }
            } catch (e) {
                setQaList([]);
            }
            return;
        }

        if (paper.id === 'general' && !text) return;

        const fetchQA = async () => {
            setLoading(true);
            try {
                const data = await toolsAPI.generateQA(paper.id, text);
                if (data.success && data.qa) {
                    setQaList(data.qa);

                    // Persist to DB as serialized strings
                    if (chatId) {
                        const qaStrings = data.qa.map(item => `Q: ${renderSafeContent(item.q)} | A: ${renderSafeContent(item.a)}`);
                        await researchChatAPI.saveQA(chatId, qaStrings);
                        if (setCachedResult) setCachedResult({ questions: qaStrings });
                    }
                } else {
                    setQaList([{ q: "No questions generated.", a: "Please try with more text." }]);
                }
            } catch (err) {
                console.error(err);
                setQaList([{ q: "Error", a: "Failed to generate Q&A." }]);
            } finally {
                setLoading(false);
            }
        };
        fetchQA();
    }, [paper.id, text, cachedResult]);

    const handleDownload = () => {
        if (qaList.length === 0) return;
        const textContent = qaList.map(item => `Q: ${renderSafeContent(item.q)} \nA: ${renderSafeContent(item.a)} `).join('\n\n');
        downloadFile(`${paper.title} _QA.txt`, textContent);
    };

    if (paper.id === 'general' && !text && qaList.length === 0) return <div className="placeholder-tab">{t('researchAssistant.tabs.qa')} - Please upload a file and extract text first.</div>;
    if (loading) return <div className="loading-state">{t('common.loading')}</div>;

    return (
        <div className="tab-qa-container">
            <div className="qa-header">
                <h3>{t('researchAssistant.tabs.qa')}</h3>
                <button className="btn-download" onClick={handleDownload}>⬇ {t('common.loading') === 'Loading...' ? 'Download' : 'تحميل'}</button>
            </div>
            <div className="qa-list">
                {qaList.map((item, idx) => (
                    <div key={idx} className="qa-item">
                        <div className="question"><strong>Q:</strong> {renderSafeContent(item.q)}</div>
                        <div className="answer"><strong>A:</strong> {renderSafeContent(item.a)}</div>
                    </div>
                ))}
            </div>
        </div>
    );
};

// --- MAIN COMPONENT ---

// --- HELPER: IMAGE COMPRESSION ---
const compressImage = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target.result;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;
                const maxSize = 1500; // Max width/height to be safe

                if (width > height) {
                    if (width > maxSize) {
                        height *= maxSize / width;
                        width = maxSize;
                    }
                } else {
                    if (height > maxSize) {
                        width *= maxSize / height;
                        height = maxSize;
                    }
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);

                canvas.toBlob((blob) => {
                    resolve(blob);
                }, 'image/jpeg', 0.7); // Compress to JPEG with 0.7 quality
            };
            img.onerror = (error) => reject(error);
        };
        reader.onerror = (error) => reject(error);
    });
};

// OCR Tab Refactored
const OCRTab = ({ paper, chatId, ocrState, setOcrState, onAddToChat }) => {
    const { t } = useTranslation();
    const { error: toastError } = useToast();
    const [copied, setCopied] = useState(false);
    const resultRef = useRef(null);

    // Destructure state from parent (or use defaults if missing for safety)
    const { selectedImage, previewUrl, extractedText, loading } = ocrState || { selectedImage: null, previewUrl: null, extractedText: '', loading: false };

    const handleImageSelect = (e) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

            const newPreviewUrl = isPdf ? null : URL.createObjectURL(file);

            setOcrState({
                selectedImage: file,
                previewUrl: newPreviewUrl,
                extractedText: '',
                loading: false
            });
        }
    };


    const handleExtractText = async () => {
        if (!selectedImage) {
            toastError("Please select a file first.");
            return;
        }

        setOcrState(prev => ({ ...prev, loading: true, extractedText: '' }));

        try {
            let fileToSend = selectedImage;
            const isPdf = selectedImage.type === 'application/pdf' || selectedImage.name.toLowerCase().endsWith('.pdf');

            // Handle PDF specific logic
            if (isPdf) {
                // PDF Limit: 1MB (1024 * 1024 bytes)
                if (selectedImage.size > 1024 * 1024) {
                    throw new Error("PDF file size exceeds 1MB limit. Please compress the PDF or use an image.");
                }
                console.log("Processing PDF:", selectedImage.name);
            } else {
                // Image: Compress it
                try {
                    fileToSend = await compressImage(selectedImage);
                } catch (compressErr) {
                    console.error("Compression failed, trying original:", compressErr);
                    fileToSend = selectedImage; // Fallback to original if compression fails
                }
            }

            const formData = new FormData();
            formData.append('file', fileToSend, selectedImage.name);
            formData.append('language', 'eng');
            formData.append('isOverlayRequired', 'false');
            if (isPdf) {
                formData.append('filetype', 'PDF');
            }

            const data = await ocrAPI.extractText(formData);

            if (data && data.IsErroredOnProcessing) {
                let errorMsg = "OCR Processing Failed.";
                if (data.ErrorMessage && Array.isArray(data.ErrorMessage)) {
                    errorMsg = data.ErrorMessage.join(', ');
                } else if (typeof data.ErrorMessage === 'string') {
                    errorMsg = data.ErrorMessage;
                }
                setOcrState(prev => ({ ...prev, extractedText: `Error: ${errorMsg}` }));
                toastError(`OCR Error: ${errorMsg}`);
            } else if (data && data.ParsedResults && data.ParsedResults.length > 0) {
                // Join text from all pages for PDF
                const text = data.ParsedResults.map(p => p.ParsedText).join('\n\n--- Page Break ---\n\n');

                if (text && text.trim()) {
                    setOcrState(prev => ({ ...prev, extractedText: text }));

                    // PERSISTENCE: Save OCR data to DB if we have a chatId
                    if (chatId) {
                        try {
                            await researchChatAPI.saveOcrData(chatId, {
                                extractedText: text,
                                fileName: selectedImage.name,
                                fileType: isPdf ? 'pdf' : 'image'
                            });
                        } catch (saveErr) {
                            console.error("Failed to save OCR persistence:", saveErr);
                        }
                    }

                    // Auto-scroll to result
                    setTimeout(() => {
                        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }, 100);
                } else {
                    setOcrState(prev => ({ ...prev, extractedText: "OCR completed successfully, but no text was recognized in the document. Try a clearer image." }));
                }
            } else {
                setOcrState(prev => ({ ...prev, extractedText: "No text found. The image might be unclear or contain no text." }));
            }
        } catch (error) {
            console.error("OCR Error:", error);
            // Check for specific error message from OCR Space
            let errorMessage = "Failed to extract text. Please try again.";

            if (error.message && error.message.includes("PDF file size")) {
                errorMessage = error.message;
            } else if (error.response && error.response.data && (typeof error.response.data === 'string')) {
                errorMessage = error.response.data;
            } else if (error.ErrorMessage && Array.isArray(error.ErrorMessage)) {
                errorMessage = error.ErrorMessage.join(', ');
            }

            setOcrState(prev => ({ ...prev, extractedText: errorMessage }));
            alert(errorMessage);
        } finally {
            setOcrState(prev => ({ ...prev, loading: false }));
        }
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(extractedText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleReset = () => {
        setOcrState({
            selectedImage: null,
            previewUrl: null,
            extractedText: '',
            loading: false
        });
    };



    return (
        <div className="tab-ocr-container">
            {!selectedImage ? (
                <div className="ocr-upload-area" onClick={() => document.getElementById('ocr-file-upload').click()}>
                    <div className="ocr-upload-content">
                        <div className="ocr-upload-icon">📄</div>
                        <div className="ocr-upload-text">
                            <h3>{t('dashboard.tools.fileUpload.title', 'Upload Medical Report')}</h3>
                            <p>{t('dashboard.tools.fileUpload.desc', 'Click to upload image (JPG, PNG) or PDF')}</p>
                        </div>
                        <input
                            type="file"
                            id="ocr-file-upload"
                            style={{ display: 'none' }}
                            accept="image/*,application/pdf,.pdf"
                            onChange={handleImageSelect}
                        />
                    </div>
                </div>
            ) : (
                <>
                    {previewUrl ? (
                        <img src={previewUrl} alt="Preview" className="ocr-preview-image" />
                    ) : (
                        <div className="ocr-file-preview">
                            <div className="file-icon">📄</div>
                            <p>{selectedImage.name}</p>
                        </div>
                    )}

                    <div className="ocr-actions">
                        <button className="btn-extract-text" onClick={handleExtractText} disabled={loading}>
                            {loading ? 'Processing...' : '✨ Extract Text'}
                        </button>
                        <button className="btn-reset" onClick={handleReset} disabled={loading}>
                            Start Over
                        </button>
                    </div>

                    {loading && (
                        <div className="ocr-loading-overlay">
                            <div className="spinner"></div>
                            <p style={{ color: 'white' }}>Analyzing Document...</p>
                        </div>
                    )}
                </>
            )}

            {extractedText && (
                <div className="ocr-result-area" ref={resultRef}>
                    <div className="ocr-result-header">
                        <h4>Extracted Text</h4>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button className="btn-copy" onClick={() => onAddToChat(extractedText)} style={{ borderColor: 'var(--color-primary-cyan)', color: 'var(--color-primary-cyan)' }}>
                                📝 Add to Chat
                            </button>
                            <button className="btn-copy" onClick={handleCopy}>
                                {copied ? '✅ Copied' : '📋 Copy Text'}
                            </button>
                        </div>
                    </div>
                    <pre className="ocr-result-text">{extractedText}</pre>
                </div>
            )}
        </div>
    );
};

function ResearchAssistant() {
    const navigate = useNavigate();
    const { t } = useTranslation();
    // State: 'entry' | 'upload-tools' | 'search' | 'paper'
    const [currentView, setCurrentView] = useState('entry');
    const [selectedPaper, setSelectedPaper] = useState(null);
    const [initialTab, setInitialTab] = useState('chat');

    // Handler for 'I have a paper' option
    const handleHasPaper = () => {
        setCurrentView('upload-tools');
    };

    // Handler for 'Find papers for me' option
    const handleDiscovery = () => {
        setCurrentView('search');
    };

    const handlePaperSelect = (paper) => {
        setSelectedPaper({ ...paper, isHistory: false });
        setInitialTab('chat');
        setCurrentView('paper');
    };

    // Unified handler for switching content from sidebar
    const handleSwitchPaper = (paper) => {
        setSelectedPaper(paper);
    };

    const handleNewGeneralChat = () => {
        setSelectedPaper({ id: 'general', title: 'New Analysis Session', isHistory: false });
        setInitialTab('chat');
        setCurrentView('paper');
    };

    const handleStartOCR = () => {
        setSelectedPaper({ id: 'general', title: 'New Analysis Session', isHistory: false });
        setInitialTab('ocr');
        setCurrentView('paper');
    };

    const handleHistorySelect = (chat) => {
        setSelectedPaper({
            id: chat._id,
            title: chat.title || 'Previous Session',
            isHistory: true
        });
        setInitialTab('chat');
        setCurrentView('paper');
    };

    const handleBackToEntry = () => {
        setSelectedPaper(null);
        setCurrentView('entry');
    };

    const handleBack = () => {
        setSelectedPaper(null);
        setCurrentView('upload-tools');
    };

    return (
        <div className="page-wrapper">
            <ToolOverlay toolId="researchAssistant" characterId={3} />
            <Navbar />

            <div className="research-page-container">
                <AnimatePresence mode="wait">
                    {currentView === 'entry' && (
                        <motion.div
                            key="entry"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="view-wrapper"
                        >
                            <EntryView
                                onSelectPaper={handleHasPaper}
                                onSelectDiscovery={handleDiscovery}
                                onBack={() => navigate('/dashboard', { state: { activeTab: 'tools' } })}
                            />
                        </motion.div>
                    )}

                    {currentView === 'upload-tools' && (
                        <motion.div
                            key="upload-tools"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="view-wrapper"
                        >
                            <UploadToolsView
                                onPaperSelect={handlePaperSelect}
                                onNewGeneralChat={handleNewGeneralChat}
                                onSelectHistory={handleHistorySelect}
                                onBack={handleBackToEntry}
                                navigate={navigate}
                            />
                        </motion.div>
                    )}

                    {currentView === 'search' && (
                        <motion.div
                            key="search"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="view-wrapper"
                        >
                            <PaperSearchView
                                onPaperSelect={handlePaperSelect}
                                onBack={handleBackToEntry}
                            />
                        </motion.div>
                    )}

                    {currentView === 'paper' && (
                        <motion.div
                            key="paper"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="view-wrapper"
                        >
                            <PaperView
                                paper={selectedPaper}
                                onBack={handleBack}
                                onSwitchPaper={handleSwitchPaper}
                                initialMode={initialTab}
                            />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

export default ResearchAssistant;
