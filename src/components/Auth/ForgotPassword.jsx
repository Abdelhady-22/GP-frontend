import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { authAPI } from '../../services/api';
import { useTheme } from '../../context/ThemeContext';
import PageTransition from '../Utility/PageTransition';
import { Sun, Moon, Globe, AlertTriangle, CheckCircle } from 'lucide-react';

function ForgotPassword() {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { theme, changeTheme } = useTheme();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await authAPI.forgotPassword(email);
      setSuccess(response.message || t('auth.forgotPassword.success'));

      // Navigate to verification page after 2 seconds
      setTimeout(() => {
        navigate('/verification', { state: { email } });
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'ar' : 'en';
    i18n.changeLanguage(newLang);
  };

  const handleToggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    changeTheme(newTheme);
  };

  return (
    <PageTransition>
      <div className="auth-container">
        {/* Floating Controls */}
        <div className="auth-floating-controls">
          <button
            type="button"
            className="floating-control-btn"
            onClick={handleToggleTheme}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button
            type="button"
            className="floating-control-btn"
            onClick={toggleLanguage}
            title={i18n.language === 'en' ? 'Switch to Arabic' : 'Switch to English'}
          >
            <Globe size={20} />
            <span>{i18n.language === 'en' ? 'AR' : 'EN'}</span>
          </button>
        </div>

        <div className="auth-card">
          {/* MAISYS Logo */}
          <div className="auth-logo-text">
            <img
              src={theme === 'light' ? "/assets/images/logo-light.png" : "/assets/images/uploaded_image_1_1768681292232.png"}
              alt="MAISYS Logo"
            />
          </div>

          <h1 className="auth-title">{t('auth.forgotPassword.title')}</h1>
          <p className="auth-subtitle">
            {t('auth.forgotPassword.subtitle')}
          </p>

          <div className="auth-body">
            {error && (
              <div className="alert alert-danger">
                <AlertTriangle size={16} /> {error}
              </div>
            )}

            {success && (
              <div className="alert alert-success">
                <CheckCircle size={16} /> {success}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">{t('auth.login.emailLabel')}</label>
                <input
                  type="email"
                  className="form-control"
                  placeholder={t('auth.login.emailLabel')} // Or a specific placeholder key
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading || success}
                />
              </div>

              <button
                type="submit"
                className="btn-auth"
                disabled={loading || success}
              >
                {loading ? t('common.loading') : success ? t('auth.forgotPassword.codeSent') : t('auth.forgotPassword.submit')}
              </button>
            </form>

            <div style={{ textAlign: 'center', marginTop: '24px' }}>
              <Link to="/login" className="back-link" style={{ color: '#00D4FF', textDecoration: 'none', fontSize: '14px' }}>
                ← {t('auth.forgotPassword.backToLogin')}
              </Link>
            </div>



            <div style={{ textAlign: 'center', marginTop: '32px', fontSize: '13px', color: 'var(--color-text-secondary-dark)' }}>
              <Link to="/terms" style={{ color: 'inherit', textDecoration: 'none', marginRight: '16px' }}>
                Privacy Policy
              </Link>
              <Link to="/terms" style={{ color: 'inherit', textDecoration: 'none' }}>
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

export default ForgotPassword;