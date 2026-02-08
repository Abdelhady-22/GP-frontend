import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { staggerContainer, fadeInUp } from '../../utils/medical-motion';
import { authAPI, chatAPI } from '../../services/api';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { useVoiceRecorder, useFileUpload } from '../../hooks/useChatFeatures';
import Navbar from '../Layout/Navbar';
import ToolOverlay from '../Utility/ToolOverlay';
import './ChatInterface.css';
import '../../utils/animations.css';
import chatbotCharacter from '../../assets/images/chatbot-character.png';
import {
  Stethoscope, Droplet, Pill, FlaskConical, Apple, Moon as MoonIcon,
  Copy, ThumbsUp, ThumbsDown, Paperclip, Mic, Trash2, Download, Library,
  Home, Sun, MoreVertical, ArrowLeft, Info, FileText, Bot, BookOpen
} from 'lucide-react';

function ChatInterface() {
  const { t, i18n } = useTranslation();
  const { id: chatId } = useParams();
  const navigate = useNavigate();
  const { theme, changeTheme } = useTheme();
  const { showToast } = useToast();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [user, setUser] = useState(null);
  const [showActionsMenu, setShowActionsMenu] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [messageReactions, setMessageReactions] = useState({}); // { msgId: 'liked' | 'disliked' | null }

  useEffect(() => {
    const userData = authAPI.getCurrentUser();
    if (userData) {
      const hasCompletedOnboarding = localStorage.getItem(`chatbot_onboarding_completed_${userData._id || userData.id}`);
      if (!hasCompletedOnboarding) {
        setShowOnboarding(true);
      }
    }
  }, []);

  const completeOnboarding = () => {
    const userData = authAPI.getCurrentUser();
    if (userData) {
      localStorage.setItem(`chatbot_onboarding_completed_${userData._id || userData.id}`, 'true');
    }
    setShowOnboarding(false);
  };

  // Use custom hooks
  const { isRecording, transcript, toggleRecording } = useVoiceRecorder();
  const { selectedFile, filePreview, handleFileSelect, clearFile } = useFileUpload();

  const suggestedPrompts = [
    { icon: <Droplet size={20} />, text: 'What causes high blood pressure?' },
    { icon: <Pill size={20} />, text: 'Are these medications safe together?' },
    { icon: <FlaskConical size={20} />, text: 'Explain my lab test results' },
    { icon: <Apple size={20} />, text: 'What are symptoms of diabetes?' },
    { icon: <MoonIcon size={20} />, text: 'How can I improve my sleep quality?' },
  ];

  useEffect(() => {
    const userData = authAPI.getCurrentUser();
    setUser(userData);

    if (chatId && chatId !== 'new') {
      loadConversation(chatId);
    }
  }, [chatId]);

  // Sync voice transcript to input
  useEffect(() => {
    if (transcript) {
      setInput(transcript);
    }
  }, [transcript]);

  const loadConversation = async (id) => {
    try {
      const data = await chatAPI.getConversation(id);
      if (data.success && data.chat) {
        const mappedMessages = data.chat.messages.map(m => ({
          id: m._id || Date.now() + Math.random(),
          text: m.content,
          sender: m.role === 'assistant' ? 'bot' : 'user',
          timestamp: m.createdAt || new Date().toISOString()
        }));
        setMessages(mappedMessages);
      }
    } catch (error) {
      console.error("Failed to load conversation", error);
    }
  };

  const messagesContainerRef = useRef(null);

  const scrollToBottom = (instant = false) => {
    if (messagesContainerRef.current) {
      const container = messagesContainerRef.current;
      const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 200;

      if (isNearBottom || messages.length <= 2 || instant) {
        container.scrollTo({
          top: container.scrollHeight,
          behavior: (instant || messages.length <= 2) ? 'auto' : 'smooth'
        });
      }
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (messageText = input) => {
    if (!messageText.trim() && !selectedFile) return;

    const tempId = Date.now();

    // Create message with text and/or file
    const newMsg = {
      id: tempId,
      text: messageText,
      sender: 'user',
      timestamp: new Date().toISOString(),
      file: selectedFile ? {
        name: selectedFile.name,
        type: selectedFile.type,
        preview: filePreview
      } : null
    };

    setMessages(prev => [...prev, newMsg]);
    setInput('');
    const fileToSend = selectedFile;
    clearFile();
    setIsTyping(true);

    try {
      // If there's a file, upload it first
      let fileUrl = null;
      if (fileToSend) {
        const formData = new FormData();
        formData.append('file', fileToSend);
        // TODO: Implement file upload API
        console.log('Uploading file:', fileToSend.name);
        // fileUrl = await chatAPI.uploadFile(formData);
      }

      const data = await chatAPI.sendMessage(messageText, chatId !== 'new' ? chatId : null);
      setIsTyping(false);

      if (data.success && data.chat) {
        const lastMessage = data.chat.messages[data.chat.messages.length - 1];
        const botMsg = {
          id: lastMessage._id || Date.now(),
          text: lastMessage.content,
          sender: 'bot',
          timestamp: lastMessage.createdAt || new Date().toISOString(),
          sources: lastMessage.sources || []
        };
        setMessages(prev => [...prev, botMsg]);

        if (chatId === 'new' && data.chat._id) {
          navigate(`/chat/${data.chat._id}`, { replace: true });
        }
      }
    } catch (error) {
      setIsTyping(false);
      console.error("Error sending message:", error);
    }
  };

  const handlePromptClick = (promptText) => {
    setInput(promptText);
    handleSend(promptText);
  };

  const onFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };



  const handleClearChat = () => {
    setMessages([]);
    setShowActionsMenu(false);
  };

  const handleExportChat = () => {
    // TODO: Implement export functionality
    console.log('Export chat');
    setShowActionsMenu(false);
  };

  const handleViewSources = () => {
    // TODO: Implement view sources  
    console.log('View sources');
    setShowActionsMenu(false);
  };

  // Message action handlers
  const handleCopyMessage = (text) => {
    navigator.clipboard.writeText(text);
    showToast('Message copied to clipboard', 'success');
  };

  const handleLikeMessage = (msgId) => {
    setMessageReactions(prev => ({
      ...prev,
      [msgId]: prev[msgId] === 'liked' ? null : 'liked'
    }));
  };

  const handleDislikeMessage = (msgId) => {
    setMessageReactions(prev => ({
      ...prev,
      [msgId]: prev[msgId] === 'disliked' ? null : 'disliked'
    }));
  };

  const formatMessageTime = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getUserInitials = () => {
    if (!user) return '?';
    return `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase();
  };
  const handleToggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    changeTheme(newTheme);
  };

  const isEmptyChat = messages.length === 0 && !isTyping;

  return (
    <div className="chat-interface">
      <ToolOverlay toolId="chatbot" characterId={3} />
      {/* Header */}
      <div className="chat-header">
        <div className="chat-header-left">
          <button className="back-btn" onClick={() => navigate('/dashboard', { state: { activeTab: 'tools' } })}>
            ←
          </button>
          <div className="chat-title-section">
            <h2>{messages.length > 0 ? (messages[0].text.substring(0, 30) + "...") : t('chat.title')}</h2>
            <div className="chat-subtitle">
              <span className="bot-indicator"><Bot size={14} /> {t('chat.botStatus')}</span>
              <span className="separator">•</span>
              <span className="verified-badge-small">✓ {t('chat.verifiedSources')}</span>
            </div>
          </div>
        </div>
        <div className="chat-header-right">
          <div className="chat-header-actions">

            <button className="actions-menu-btn" onClick={() => navigate('/dashboard')} title="Dashboard">
              <Home size={20} />
            </button>
            <button className="actions-menu-btn" onClick={() => setShowActionsMenu(!showActionsMenu)}>
              <MoreVertical size={20} />
            </button>
          </div>
          {showActionsMenu && (
            <div className="actions-menu">
              <button onClick={handleClearChat}><Trash2 size={16} /> {t('chat.actions.clear')}</button>
              <button onClick={handleExportChat}><Download size={16} /> {t('chat.actions.export')}</button>
              <button onClick={handleViewSources}><BookOpen size={16} /> {t('chat.actions.viewSources')}</button>
            </div>
          )}
        </div>
      </div>

      {/* Messages Container */}
      <div className="messages-container" ref={messagesContainerRef}>
        {isEmptyChat ? (
          <motion.div
            className="empty-chat-state"
            initial="hidden"
            animate="show"
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} className="empty-chat-icon">
              <Stethoscope size={48} />
            </motion.div>
            <motion.h2 variants={fadeInUp}>{t('chat.emptyState.title')}</motion.h2>
            <motion.p variants={fadeInUp} className="empty-chat-subtitle">
              {t('chat.emptyState.subtitle')}
            </motion.p>

            <motion.div variants={fadeInUp} className="medical-info-notice" style={{ maxWidth: '500px' }}>
              <Info size={20} />
              <div>
                <strong>{t('chat.emptyState.disclaimerTitle')}</strong>
                <p style={{ margin: '8px 0 0 0' }}>{t('chat.emptyState.disclaimerText')}</p>
              </div>
            </motion.div>

            <motion.div variants={fadeInUp} className="suggested-prompts-section">
              <h3>{t('chat.emptyState.suggestedPrompts')}</h3>
              <div className="prompts-grid">
                {suggestedPrompts.map((prompt, index) => (
                  <motion.button
                    key={index}
                    variants={fadeInUp}
                    className="prompt-card"
                    onClick={() => handlePromptClick(prompt.text)}
                  >
                    <span className="prompt-icon">{prompt.icon}</span>
                    <span className="prompt-text">{prompt.text}</span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        ) : (
          <>
            <div className="messages-list">
              {messages.map((msg) => (
                <div key={msg.id} className={`message ${msg.sender === 'bot' ? 'bot-message' : 'user-message'}`}>
                  {msg.sender === 'bot' && (
                    <div className="bot-avatar"><Stethoscope size={20} /></div>
                  )}
                  <div className="message-content">
                    {msg.file && msg.file.preview && (
                      <div className="message-image-preview">
                        <img src={msg.file.preview} alt={msg.file.name} />
                      </div>
                    )}
                    {msg.file && !msg.file.preview && (
                      <div className="message-file-indicator">
                        <FileText size={16} /> {msg.file.name}
                      </div>
                    )}
                    <p>{msg.text}</p>
                    {msg.sender === 'bot' && msg.sources && msg.sources.length > 0 && (
                      <div className="message-sources">
                        <small>Sources: {msg.sources.join(', ')}</small>
                      </div>
                    )}
                    {/* Message Actions */}
                    <div className="message-actions">
                      <button className="action-btn" onClick={() => handleCopyMessage(msg.text)} title="Copy">
                        <Copy size={14} />
                      </button>
                      {msg.sender === 'bot' && (
                        <>
                          <button
                            className={`action-btn ${messageReactions[msg.id] === 'liked' ? 'active' : ''}`}
                            onClick={() => handleLikeMessage(msg.id)}
                            title="Like"
                          >
                            <ThumbsUp size={14} />
                          </button>
                          <button
                            className={`action-btn ${messageReactions[msg.id] === 'disliked' ? 'active' : ''}`}
                            onClick={() => handleDislikeMessage(msg.id)}
                            title="Dislike"
                          >
                            <ThumbsDown size={14} />
                          </button>
                        </>
                      )}
                      <span className="message-time">{formatMessageTime(msg.timestamp)}</span>
                    </div>
                  </div>
                  {msg.sender === 'user' && (
                    <div className="user-avatar">{getUserInitials()}</div>
                  )}
                </div>
              ))}
              {isTyping && (
                <div className="message bot-message">
                  <div className="bot-avatar"><Stethoscope size={20} /></div>
                  <div className="message-content typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </>
        )}
      </div>

      {/* Input Container */}
      <div className="input-container">
        <input
          type="file"
          ref={fileInputRef}
          style={{ display: 'none' }}
          onChange={onFileSelect}
          accept="image/*,.pdf,.doc,.docx"
        />

        <div className="input-box">
          <button
            className="input-icon-btn"
            onClick={() => fileInputRef.current.click()}
            title="Attach file"
          >
            <Paperclip size={18} />
          </button>
          <button
            className={`input-icon-btn ${isRecording ? 'recording' : ''}`}
            onClick={toggleRecording}
            title={isRecording ? "Stop recording" : "Voice message"}
          >
            <Mic size={18} />
          </button>
          <input
            type="text"
            placeholder={isRecording ? t('chat.voiceRecording') : t('chat.placeholder')}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          />
          <button className="send-btn" onClick={() => handleSend()}>
            {t('chat.send')}
          </button>
        </div>

        {selectedFile && (
          <div className="selected-file-preview">
            {filePreview && (
              <img src={filePreview} alt="Preview" className="file-preview-image" />
            )}
            <span><FileText size={16} /> {selectedFile.name}</span>
            <button onClick={clearFile}>✕</button>
          </div>
        )}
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
              <div className="onboarding-text">
                <h1>{t('chat.onboarding.title')}</h1>
                <p>{t('chat.onboarding.description')}</p>
                <button className="onboarding-btn" onClick={completeOnboarding}>
                  {t('chat.onboarding.getStarted')}
                </button>
              </div>
              <div className="onboarding-character">
                <img src={chatbotCharacter} alt="Chatbot Character" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ChatInterface;