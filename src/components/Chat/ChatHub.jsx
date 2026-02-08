import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { staggerContainer, fadeInUp } from '../../utils/medical-motion';
import Navbar from '../Layout/Navbar';
import { chatAPI } from '../../services/api'; // Import chatAPI
import { MessageCircle, Search, MoreVertical, Plus } from 'lucide-react';
import './ChatHub.css';
import '../Chat/ChatInterface.css';
import chatbotCharacter from '../../assets/images/chatbot-character.png';

function ChatHub() {
    const navigate = useNavigate();
    const { t, i18n } = useTranslation();
    const [searchQuery, setSearchQuery] = useState('');
    const [showFilterMenu, setShowFilterMenu] = useState(false);
    const [filterType, setFilterType] = useState('all'); // all, medical
    const [showChatMenu, setShowChatMenu] = useState(null);
    const [loading, setLoading] = useState(true);
    const [chats, setChats] = useState([]);
    const [showOnboarding, setShowOnboarding] = useState(false);

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user'));
        if (user) {
            const hasCompletedOnboarding = localStorage.getItem(`chatbot_onboarding_completed_${user._id || user.id}`);
            if (!hasCompletedOnboarding) {
                setShowOnboarding(true);
            }
        }
    }, []);

    const completeOnboarding = () => {
        const user = JSON.parse(localStorage.getItem('user'));
        if (user) {
            localStorage.setItem(`chatbot_onboarding_completed_${user._id || user.id}`, 'true');
        }
        setShowOnboarding(false);
    };

    useEffect(() => {
        loadChats();
    }, []);

    const loadChats = async () => {
        try {
            setLoading(true);
            const data = await chatAPI.getChatHistory();
            if (data.success && data.chats) {
                // Map backend chat objects to frontend format if needed
                const formattedChats = data.chats.map(chat => ({
                    id: chat._id,
                    title: chat.title || t('chatHub.rename'), // using rename key as fallback for untitled
                    lastMessage: chat.lastMessage?.content || t('chatHub.noChats'),
                    timestamp: formatDate(chat.updatedAt || chat.createdAt),
                    category: isRecent(chat.updatedAt) ? 'recent' : 'older',
                    type: chat.type || 'medical' // Default to medical if type missing
                }));
                setChats(formattedChats);
            }
        } catch (error) {
            console.error("Failed to load chats", error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diff = now - date;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        // Simple time formatting - could be further localized if needed
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        return `${days}d ago`;
    };

    const isRecent = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diff = now - date;
        return diff < 86400000; // Less than 24 hours
    };

    const handleNewChat = () => {
        navigate('/chat/new');
    };

    const handleChatClick = (chatId) => {
        navigate(`/chat/${chatId}`);
    };

    const handleChatAction = async (action, chatId) => {
        if (action === 'delete') {
            try {
                await chatAPI.deleteConversation(chatId);
                setChats(chats.filter(chat => chat.id !== chatId));
            } catch (error) {
                console.error("Failed to delete chat", error);
            }
        }
        setShowChatMenu(null);
    };

    // Filter logic
    const filteredChats = chats.filter(chat => {
        // 1. Text search
        const matchesSearch = chat.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            chat.lastMessage.toLowerCase().includes(searchQuery.toLowerCase());

        // 2. Type filter: STRICTLY EXCLUDE RESEARCH
        const isNotResearch = chat.type !== 'research';

        return matchesSearch && isNotResearch;
    });

    const recentChats = filteredChats.filter(chat => chat.category === 'recent');
    const olderChats = filteredChats.filter(chat => chat.category === 'older');

    return (
        <>
            <Navbar />

            <div className="page-wrapper">
                <div className="chat-hub-container">
                    {/* Page Header */}
                    <div className="chat-hub-header-row">
                        <div className="chat-hub-titles">
                            <h1>{t('chatHub.title')}</h1>
                            <p>{t('chatHub.subtitle')}</p>
                        </div>
                        <button className="btn-new-chat" onClick={handleNewChat}>
                            <Plus size={16} /> {t('chatHub.newChat')}
                        </button>
                    </div>

                    {/* Controls */}
                    <div className="chat-hub-controls">
                        <div className="search-bar">
                            <span className="search-icon"><Search size={16} /></span>
                            <input
                                type="text"
                                placeholder={t('chatHub.searchPlaceholder')}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>

                        <div className="filter-wrapper" style={{ position: 'relative' }}>
                            <button
                                className={`filter-btn ${showFilterMenu ? 'active' : ''}`}
                                onClick={() => setShowFilterMenu(!showFilterMenu)}
                            >
                                {t('chatHub.filter')} {filterType !== 'all' && `(${t('chatHub.filterRecent')})`}
                            </button>

                            {showFilterMenu && (
                                <div className="filter-dropdown">
                                    <div className="filter-item" onClick={() => { setFilterType('all'); setShowFilterMenu(false); }}>
                                        {t('chatHub.filterAll')}
                                    </div>
                                    <div className="filter-item" onClick={() => { setFilterType('recent'); setShowFilterMenu(false); }}>
                                        {t('chatHub.filterRecent')}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Chat List */}
                    {loading ? (
                        <div className="loading-state">
                            <div className="loader"></div>
                            <p>{t('chatHub.loading')}</p>
                        </div>
                    ) : (
                        <motion.div
                            className="chat-list"
                            initial="hidden"
                            animate="show"
                            variants={staggerContainer}
                        >
                            {recentChats.length > 0 && (
                                <div className="chat-section">
                                    <h3 className="section-title">{t('chatHub.recentSection')}</h3>
                                    {recentChats.map((chat) => (
                                        <motion.div
                                            key={chat.id}
                                            variants={fadeInUp}
                                            className="chat-item"
                                            onClick={() => handleChatClick(chat.id)}
                                        >
                                            <div className="chat-icon"><MessageCircle size={18} /></div>
                                            <div className="chat-content">
                                                <h4>{chat.title}</h4>
                                                <p>{chat.lastMessage}</p>
                                            </div>
                                            <div className="chat-meta">
                                                <span className="chat-time">{chat.timestamp}</span>
                                                <button
                                                    className="chat-menu-btn"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setShowChatMenu(showChatMenu === chat.id ? null : chat.id);
                                                    }}
                                                >
                                                    <MoreVertical size={16} />
                                                </button>
                                                {showChatMenu === chat.id && (
                                                    <div className="chat-menu">
                                                        <button onClick={(e) => { e.stopPropagation(); setShowChatMenu(null); }}>
                                                            {t('chatHub.rename')}
                                                        </button>
                                                        <button onClick={(e) => { e.stopPropagation(); handleChatAction('delete', chat.id); }} className="delete-btn">
                                                            {t('chatHub.delete')}
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            )}

                            {olderChats.length > 0 && (
                                <div className="chat-section">
                                    <h3 className="section-title">{t('chatHub.olderSection')}</h3>
                                    {olderChats.map((chat) => (
                                        <motion.div
                                            key={chat.id}
                                            variants={fadeInUp}
                                            className="chat-item"
                                            onClick={() => handleChatClick(chat.id)}
                                        >
                                            <div className="chat-icon"><MessageCircle size={18} /></div>
                                            <div className="chat-content">
                                                <h4>{chat.title}</h4>
                                                <p>{chat.lastMessage}</p>
                                            </div>
                                            <div className="chat-meta">
                                                <span className="chat-time">{chat.timestamp}</span>
                                                <button
                                                    className="chat-menu-btn"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setShowChatMenu(showChatMenu === chat.id ? null : chat.id);
                                                    }}
                                                >
                                                    <MoreVertical size={16} />
                                                </button>
                                                {showChatMenu === chat.id && (
                                                    <div className="chat-menu">
                                                        <button onClick={(e) => { e.stopPropagation(); setShowChatMenu(null); }}>
                                                            {t('chatHub.rename')}
                                                        </button>
                                                        <button onClick={(e) => { e.stopPropagation(); handleChatAction('delete', chat.id); }} className="delete-btn">
                                                            {t('chatHub.delete')}
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            )}

                            {filteredChats.length === 0 && (
                                <div className="empty-state">
                                    <div className="empty-icon"><MessageCircle size={32} /></div>
                                    <p>{t('chatHub.noChats')}</p>
                                    <button className="btn-new-chat" onClick={handleNewChat}>
                                        {t('chatHub.startNew')}
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    )}
                </div>
            </div>

            <AnimatePresence>
                {showOnboarding && (
                    <motion.div
                        className="chatbot-onboarding-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        dir={i18n.language === 'ar' ? 'rtl' : 'ltr'}
                    >
                        <div className="onboarding-content">
                            <div className="onboarding-character">
                                <img src={chatbotCharacter} alt="Chatbot Character" />
                            </div>
                            <div className="onboarding-text">
                                <h1>{t('chat.onboarding.title')}</h1>
                                <p>{t('chat.onboarding.description')}</p>
                                <button className="onboarding-btn" onClick={completeOnboarding}>
                                    {t('chat.onboarding.getStarted')}
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}

export default ChatHub;
