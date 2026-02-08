import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { authAPI } from '../../services/api';
import { useTheme } from '../../context/ThemeContext';

function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme } = useTheme();
  const email = location.state?.email || '';
  const resetToken = location.state?.resetToken || '';

  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // In production, we'd enable this check
    // if (!email || !resetToken) {
    //   navigate('/forgot-password');
    // }
  }, [email, resetToken, navigate]);

  const getPasswordStrength = () => {
    const password = formData.password;
    if (!password) return null;

    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;

    if (strength <= 2) return 'weak';
    if (strength === 3) return 'medium';
    return 'strong';
  };

  const strength = getPasswordStrength();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      await authAPI.resetPassword(email, resetToken, formData.password);
      // Success
      alert('Password reset successfully! Please login with your new password.');
      navigate('/login');

    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        {/* MAISYS Logo */}
        <div className="auth-logo-text">
          <img
            src={theme === 'light' ? "/assets/images/logo-light.png" : "/assets/images/uploaded_image_1_1768681292232.png"}
            alt="MAISYS Logo"
          />
        </div>

        <h1 className="auth-title">Set New Password</h1>
        <p className="auth-subtitle">Create a strong password for your account</p>

        <div className="auth-body">
          {error && (
            <div className="alert alert-danger">
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">New Password</label>
              <input
                type="password"
                name="password"
                className="form-control"
                placeholder="Enter new password"
                value={formData.password}
                onChange={handleChange}
                required
                disabled={loading}
              />
              {strength && (
                <div className="password-strength" style={{ marginTop: '8px' }}>
                  <div className="strength-bar" style={{ height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px', overflow: 'hidden' }}>
                    <div
                      className={`strength-fill ${strength}`}
                      style={{
                        width: strength === 'weak' ? '33%' : strength === 'medium' ? '66%' : '100%',
                        height: '100%',
                        background: strength === 'weak' ? '#EF4444' : strength === 'medium' ? '#F59E0B' : '#10B981',
                        transition: 'all 0.3s ease'
                      }}
                    ></div>
                  </div>
                  <div
                    className={`strength-text ${strength}`}
                    style={{
                      fontSize: '12px',
                      marginTop: '4px',
                      color: strength === 'weak' ? '#EF4444' : strength === 'medium' ? '#F59E0B' : '#10B981',
                      textAlign: 'right'
                    }}
                  >
                    Strength: {strength.charAt(0).toUpperCase() + strength.slice(1)}
                  </div>
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input
                type="password"
                name="confirmPassword"
                className="form-control"
                placeholder="Confirm new password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              className="btn-auth"
              disabled={loading}
            >
              {loading ? 'Resetting...' : 'RESET PASSWORD'}
            </button>
          </form>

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
  );
}

export default ResetPassword;