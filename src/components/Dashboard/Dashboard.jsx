import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { staggerContainer, fadeInUp, cardHover } from '../../utils/medical-motion';
import { useTranslation } from 'react-i18next';
import { authAPI, toolsAPI } from '../../services/api';
import { useTheme } from '../../context/ThemeContext';
import PageTransition from '../Utility/PageTransition';
import Navbar from '../Layout/Navbar';
import './Dashboard.css';
import {
  MessageCircle, Pill, FlaskConical, Stethoscope,
  FileText, Upload, Library, Zap
} from 'lucide-react';

function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('overview'); // overview, tools, activity

  useEffect(() => {
    if (location.state?.activeTab) {
      setActiveTab(location.state.activeTab);
    }
  }, [location.state]);

  useEffect(() => {
    const userData = authAPI.getCurrentUser();
    setUser(userData);
  }, []);

  const handleLogout = () => {
    authAPI.logout();
    navigate('/login');
  };

  const getUserInitials = () => {
    if (!user) return '?';
    return `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase();
  };

  const medicalTools = [
    {
      id: 'chatbot',
      icon: <MessageCircle size={24} />,
      title: t('dashboard.tools.chatbot.title'),
      description: t('dashboard.tools.chatbot.desc'),
      route: '/chat'
    },
    {
      id: 'drug-checker',
      icon: <Pill size={24} />,
      title: t('dashboard.tools.drugChecker.title'),
      description: t('dashboard.tools.drugChecker.desc'),
      route: '/drug-checker'
    },
    {
      id: 'lab-explainer',
      icon: <FlaskConical size={24} />,
      title: t('dashboard.tools.labExplainer.title'),
      description: t('dashboard.tools.labExplainer.desc'),
      route: '/lab-explainer'
    },
    {
      id: 'symptom-checker',
      icon: <Stethoscope size={24} />,
      title: t('dashboard.tools.symptomChecker.title'),
      description: t('dashboard.tools.symptomChecker.desc'),
      route: '/symptom-checker'
    },
    {
      id: 'research-assistant',
      icon: <FileText size={24} />,
      title: t('dashboard.tools.researchAssistant.title'),
      description: t('dashboard.tools.researchAssistant.desc'),
      route: '/research'
    },
    {
      id: 'file-upload',
      icon: <Upload size={24} />,
      title: t('dashboard.tools.fileUpload.title'),
      description: t('dashboard.tools.fileUpload.desc'),
      route: '/upload'
    }
  ];

  const quickActions = [
    { icon: <MessageCircle size={24} />, title: t('dashboard.tools.chatbot.title'), description: t('dashboard.tools.chatbot.desc'), route: '/chat' },
    { icon: <Pill size={24} />, title: t('dashboard.tools.drugChecker.title'), description: t('dashboard.tools.drugChecker.desc'), route: '/drug-checker' },
    { icon: <FlaskConical size={24} />, title: t('dashboard.tools.labExplainer.title'), description: t('dashboard.tools.labExplainer.desc'), route: '/lab-explainer' }
  ];

  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await toolsAPI.getDashboardStats();
        if (data.success && data.stats && data.stats.recentActivity) {
          setRecentActivity(data.stats.recentActivity);
        }
      } catch (error) {
        console.error("Failed to load dashboard stats", error);
      }
    };
    fetchStats();
  }, []);

  const getTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);

    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const getToolIcon = (toolName) => {
    switch (toolName) {
      case 'Chatbot': return <MessageCircle size={20} />;
      case 'Symptom Checker': return <Stethoscope size={20} />;
      case 'Drug Interaction': return <Pill size={20} />;
      case 'Lab Explainer': return <FlaskConical size={20} />;
      case 'Research Assistant': return <Library size={20} />;
      default: return <Zap size={20} />;
    }
  };

  const getToolRoute = (toolName) => {
    switch (toolName) {
      case 'Chatbot': return '/chat';
      case 'Symptom Checker': return '/chat?mode=symptom';
      case 'Drug Interaction': return '/chat?mode=drug';
      case 'Lab Explainer': return '/lab-explainer'; // Assuming this route exists or via chat
      case 'Research Assistant': return '/research';
      default: return '/dashboard';
    }
  };

  return (
    <div className="maisys-dashboard">
      <Navbar greeting={t('dashboard.hero.greeting')} />

      <PageTransition>
        <motion.div
          initial="hidden"
          animate="show"
          variants={staggerContainer}
          className="maisys-content-wrapper"
        >
          {/* Hero Section */}
          <motion.div variants={fadeInUp} className="maisys-hero medical-ambient-glow">
            <div className="hero-visual">
              <img
                src="/assets/images/running_doctor.png"
                alt="Running Medical Assistant"
                className="hero-running-doctor"
              />
              <div className="hero-glow"></div>
            </div>
            <h1 className="maisys-hero-title">
              {t('dashboard.hero.title')} <span className="ai-text">{t('dashboard.hero.titleHighlight')}</span>
            </h1>
            <p className="maisys-hero-subtitle">
              {t('dashboard.hero.subtitle')}
            </p>
            <p className="maisys-hero-tagline">
              {t('dashboard.hero.greeting')}
            </p>
          </motion.div>

          {/* Tabs */}
          <motion.div variants={fadeInUp} className="maisys-tabs">
            <button
              className={`maisys-tab ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              {t('dashboard.tabs.overview')}
            </button>
            <button
              className={`maisys-tab ${activeTab === 'tools' ? 'active' : ''}`}
              onClick={() => setActiveTab('tools')}
            >
              {t('dashboard.tabs.tools')}
            </button>
            <button
              className={`maisys-tab ${activeTab === 'activity' ? 'active' : ''}`}
              onClick={() => setActiveTab('activity')}
            >
              {t('dashboard.tabs.activity')}
            </button>
          </motion.div>

          {/* Content */}
          <div className="maisys-content">
            {activeTab === 'overview' && (
              <motion.div variants={staggerContainer} initial="hidden" animate="show">
                <motion.div variants={fadeInUp} className="maisys-section-title">{t('dashboard.quickActions')}</motion.div>
                <div className="maisys-quick-actions">
                  {quickActions.map((action, index) => (
                    <motion.div
                      key={index}
                      variants={fadeInUp}
                      whileHover="hover"
                      initial="rest"
                      animate="rest"
                      custom={cardHover}
                      className="maisys-quick-card medical-card-glow"
                      onClick={() => navigate(action.route)}
                    >
                      <div className="maisys-quick-icon">{action.icon}</div>
                      <div className="maisys-quick-content">
                        <h4>{action.title}</h4>
                        <p>{action.description}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <motion.div variants={fadeInUp} className="maisys-section-title" style={{ marginTop: '48px' }}>
                  {t('dashboard.recentActivity')}
                </motion.div>

                <div className="maisys-activity-list">
                  {recentActivity.length === 0 ? (
                    <div style={{ padding: '20px', color: 'var(--current-text-secondary)' }}>
                      <p>No activity yet. Start using tools to see your history.</p>
                    </div>
                  ) : (
                    recentActivity.slice(0, 3).map((activity, index) => (
                      <motion.div
                        key={activity.id || index}
                        variants={fadeInUp}
                        className="maisys-activity-item medical-card-glow"
                      >
                        <div className="maisys-activity-left">
                          <div className="maisys-activity-icon">{getToolIcon(activity.toolName)}</div>
                          <div className="maisys-activity-content">
                            <h4>{activity.action}</h4>
                            <p className="activity-details">
                              {activity.toolName} • {getTimeAgo(activity.timestamp)}
                            </p>
                          </div>
                        </div>
                        <a href={getToolRoute(activity.toolName)} className="maisys-activity-link">
                          {t('dashboard.tools.resumeBtn')} →
                        </a>
                      </motion.div>
                    ))
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'tools' && (
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="show"
              >
                <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <button
                    onClick={() => setActiveTab('overview')}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--current-text-secondary)',
                      fontSize: '16px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '8px 0'
                    }}
                    className="hover-text-primary"
                  >
                    ← {t('common.back', 'Back')}
                  </button>
                  <h2 className="maisys-section-title" style={{ margin: 0 }}>{t('dashboard.tabs.tools')}</h2>
                </div>

                <div className="maisys-tools-grid">
                  {medicalTools.map((tool) => (
                    <motion.div
                      key={tool.id}
                      variants={fadeInUp}
                      whileHover="hover"
                      initial="rest"
                      animate="rest"
                      custom={cardHover}
                      className="maisys-tool-card medical-card-glow"
                    >
                      <div className="maisys-tool-icon">{tool.icon}</div>
                      <h3 className="maisys-tool-title">{tool.title}</h3>
                      <p className="maisys-tool-description">{tool.description}</p>
                      <button
                        className="maisys-btn-tool"
                        onClick={() => navigate(tool.route)}
                      >
                        {t('dashboard.tools.accessBtn')}
                      </button>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'activity' && (
              <motion.div variants={staggerContainer} initial="hidden" animate="show">
                <motion.div variants={fadeInUp} className="maisys-section-title">{t('dashboard.activityHistory')}</motion.div>
                <div className="maisys-activity-list">
                  {recentActivity.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: 'var(--current-text-secondary)' }}>
                      <p>No recent activity found.</p>
                    </div>
                  ) : (
                    recentActivity.map((activity, index) => (
                      <motion.div
                        key={activity.id || index}
                        variants={fadeInUp}
                        className="maisys-activity-item medical-card-glow"
                      >
                        <div className="maisys-activity-left">
                          <div className="maisys-activity-icon">{getToolIcon(activity.toolName)}</div>
                          <div className="maisys-activity-content">
                            <h4>{activity.action}</h4>
                            <p className="activity-details">
                              {activity.toolName} • {activity.details?.title || activity.details?.filename || 'View details'}
                            </p>
                            <span className="activity-time">{getTimeAgo(activity.timestamp)}</span>
                          </div>
                        </div>
                        <a href={getToolRoute(activity.toolName)} className="maisys-activity-link">
                          {t('dashboard.tools.resumeBtn')} →
                        </a>
                      </motion.div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      </PageTransition>
    </div>
  );
}

export default Dashboard;
