import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer, buttonTap } from '../../utils/medical-motion';
import { useTranslation } from 'react-i18next';
import { authAPI } from '../../services/api';
import { useTheme } from '../../context/ThemeContext';
import PageTransition from '../Utility/PageTransition';
import { Sun, Moon, Globe, Info, Check } from 'lucide-react';

function SignUp() {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { theme, changeTheme } = useTheme();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreeToTerms: false
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const checkPasswordRequirements = () => {
    const password = formData.password;
    return {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };
  };

  const requirements = checkPasswordRequirements();

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({
      ...formData,
      [e.target.name]: value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError(t('auth.signup.passwordsMismatch'));
      return;
    }

    if (!requirements.length || !requirements.uppercase || !requirements.number) {
      setError(t('auth.signup.passwordRequirementsError'));
      return;
    }

    if (!formData.agreeToTerms) {
      setError(t('auth.signup.termsError'));
      return;
    }

    setLoading(true);

    try {
      await authAPI.signup({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        confirmPassword: formData.confirmPassword
      });
      // Redirect to onboarding for new users
      navigate('/onboarding');
    } catch (err) {
      setError(err.response?.data?.message || t('auth.signup.error'));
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
        {/* Floating Controls - Outside Auth Card */}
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
        <div className="auth-layout">
          {/* Character Section */}
          <motion.div
            className="auth-character-section"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <img
              src="/assets/images/auth_doctor_final.png"
              alt="Medical Assistant"
              className="auth-floating-img"
            />
            <div className="auth-character-text">
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.6 }}
              >
                {t('auth.signup.joinMaisys', 'Join MAISYS Today')}
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.8 }}
              >
                {t('auth.signup.characterTagline', 'Experience personalized health AI at your fingertips.')}
              </motion.p>
            </div>
          </motion.div>

          <motion.div
            className="auth-card medical-card-glow"
            initial="hidden"
            animate="show"
            variants={staggerContainer}
          >
            {/* MAISYS Logo */}
            <motion.div variants={fadeInUp} className="auth-logo-text">
              <img
                src={theme === 'light' ? "/assets/images/logo-light.png" : "/assets/images/uploaded_image_1_1768681292232.png"}
                alt="MAISYS Logo"
              />
            </motion.div>

            <motion.h1 variants={fadeInUp} className="auth-title">{t('auth.signup.title')}</motion.h1>
            <motion.p variants={fadeInUp} className="auth-subtitle">{t('auth.signup.subtitle')}</motion.p>

            <div className="auth-body">
              {error && (
                <motion.div variants={fadeInUp} className="alert alert-danger">
                  ⚠️ {error}
                </motion.div>
              )}

              <form onSubmit={handleSubmit}>
                <motion.div variants={fadeInUp} className="form-row">
                  <div className="form-group">
                    <label className="form-label">{t('auth.signup.firstName')}</label>
                    <input
                      type="text"
                      name="firstName"
                      className="form-control medical-input-focus"
                      placeholder={t('auth.signup.firstName')}
                      value={formData.firstName}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">{t('auth.signup.lastName')}</label>
                    <input
                      type="text"
                      name="lastName"
                      className="form-control medical-input-focus"
                      placeholder={t('auth.signup.lastName')}
                      value={formData.lastName}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </motion.div>

                <motion.div variants={fadeInUp} className="form-group">
                  <label className="form-label">{t('auth.login.emailLabel')}</label>
                  <input
                    type="email"
                    name="email"
                    className="form-control medical-input-focus"
                    placeholder={t('auth.login.emailLabel')}
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </motion.div>

                <motion.div variants={fadeInUp} className="form-group">
                  <label className="form-label">{t('auth.login.passwordLabel')}</label>
                  <input
                    type="password"
                    name="password"
                    className="form-control medical-input-focus"
                    placeholder={t('auth.signup.passwordPlaceholder')}
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                  {formData.password && (
                    <div className="password-requirements">
                      <div className={`requirement ${requirements.length ? 'met' : 'unmet'}`}>
                        <span className="requirement-icon">{requirements.length ? '✓' : '○'}</span>
                        <span>8+ characters</span>
                      </div>
                      <div className={`requirement ${requirements.uppercase ? 'met' : 'unmet'}`}>
                        <span className="requirement-icon">{requirements.uppercase ? '✓' : '○'}</span>
                        <span>Uppercase letter</span>
                      </div>
                      <div className={`requirement ${requirements.number ? 'met' : 'unmet'}`}>
                        <span className="requirement-icon">{requirements.number ? '✓' : '○'}</span>
                        <span>One number</span>
                      </div>
                      <div className={`requirement ${requirements.special ? 'met' : 'unmet'}`}>
                        <span className="requirement-icon">{requirements.special ? '✓' : '○'}</span>
                        <span>Special character</span>
                      </div>
                    </div>
                  )}
                </motion.div>

                <motion.div variants={fadeInUp} className="form-group">
                  <label className="form-label">{t('auth.signup.confirmPassword')}</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    className="form-control medical-input-focus"
                    placeholder={t('auth.signup.confirmPassword')}
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                  />
                </motion.div>

                <motion.div variants={fadeInUp} className="terms-checkbox-improved">
                  <div
                    className={`custom-checkbox ${formData.agreeToTerms ? 'checked' : ''}`}
                    onClick={() => handleChange({ target: { name: 'agreeToTerms', type: 'checkbox', checked: !formData.agreeToTerms } })}
                  >
                    {formData.agreeToTerms && <Check size={14} />}
                  </div>
                  <label htmlFor="agreeToTerms" onClick={() => handleChange({ target: { name: 'agreeToTerms', type: 'checkbox', checked: !formData.agreeToTerms } })}>
                    {t('auth.signup.agreeTo')} <Link to="/terms" onClick={(e) => e.stopPropagation()}>{t('auth.signup.terms')}</Link> {t('common.and')} <Link to="/terms" onClick={(e) => e.stopPropagation()}>{t('auth.signup.privacy')}</Link>
                  </label>
                </motion.div>

                <motion.div variants={fadeInUp} className="medical-info-notice">
                  <Info size={18} />
                  <span>{t('footer.disclaimer')}</span>
                </motion.div>

                <motion.button
                  variants={fadeInUp}
                  whileTap={buttonTap}
                  type="submit"
                  className="btn-auth"
                  disabled={loading}
                >
                  {loading ? t('common.loading') : t('auth.signup.submit')}
                </motion.button>

                <div className="auth-divider">
                  <span>{t('common.or', 'OR')}</span>
                </div>

                <motion.button
                  variants={fadeInUp}
                  whileTap={buttonTap}
                  type="button"
                  className="btn-google"
                  onClick={() => console.log('Google auth - implement with Firebase')}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  {t('auth.signup.googleLogin')}
                </motion.button>
              </form>

              <motion.div variants={fadeInUp} className="auth-footer">
                {t('auth.signup.haveAccount')}
                <Link to="/login" className="auth-link">
                  {t('auth.login.submit')}
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </PageTransition>
  );
}

export default SignUp;