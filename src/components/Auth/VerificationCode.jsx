import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { authAPI } from '../../services/api';
import { useTheme } from '../../context/ThemeContext';

function VerificationCode() {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme } = useTheme();
  const email = location.state?.email || '';
  const [code, setCode] = useState(['', '', '', '']);
  const [timer, setTimer] = useState(30);
  const [loading, setLoading] = useState(false);
  const inputRefs = [useRef(), useRef(), useRef(), useRef()];

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer(prev => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  const handleChange = (index, value) => {
    if (value.length > 1) value = value[0];

    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    // Auto-focus next input
    if (value && index < 3) {
      inputRefs[index + 1].current.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    // Handle backspace
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs[index - 1].current.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fullCode = code.join('');

    if (fullCode.length === 4) {
      setLoading(true);
      try {
        const response = await authAPI.verifyCode(email, fullCode);
        const resetToken = response.resetToken;
        navigate('/reset-password', { state: { email, resetToken } });
      } catch (error) {
        console.error('Verification failed', error);
        alert(error.response?.data?.message || 'Verification failed');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleResend = async () => {
    try {
      await authAPI.resendCode(email);
      setTimer(30);
      setCode(['', '', '', '']);
      inputRefs[0].current.focus();
    } catch (error) {
      alert('Failed to resend code');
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

        <h1 className="auth-title">Enter Verification Code</h1>
        <p className="auth-subtitle">
          Code sent to: {email}
        </p>

        <div className="auth-body">
          <form onSubmit={handleSubmit}>
            <div className="verification-code" style={{ display: 'flex', gap: '12px', justifyContent: 'center', margin: '32px 0' }}>
              {code.map((digit, index) => (
                <input
                  key={index}
                  ref={inputRefs[index]}
                  type="text"
                  maxLength="1"
                  className="code-input"
                  style={{
                    width: '50px',
                    height: '60px',
                    fontSize: '24px',
                    textAlign: 'center',
                    background: 'rgba(10, 22, 40, 0.6)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px',
                    color: '#FFF',
                    outline: 'none',
                    transition: 'all 0.2s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#00D4FF'}
                  onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
                  value={digit}
                  onChange={(e) => handleChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  placeholder="•"
                />
              ))}
            </div>

            <div className="resend-code" style={{ textAlign: 'center', marginBottom: '24px', color: '#A0AEC0', fontSize: '14px' }}>
              Resend code? {timer > 0 ? (
                <span style={{ color: '#00D4FF', fontWeight: 600 }}>{String(timer).padStart(2, '0')}:00</span>
              ) : (
                <button
                  type="button"
                  onClick={handleResend}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#00D4FF',
                    fontWeight: 600,
                    cursor: 'pointer',
                    textDecoration: 'underline'
                  }}
                >
                  Resend
                </button>
              )}
            </div>

            <button
              type="submit"
              className="btn-auth"
              disabled={loading || code.join('').length < 4}
            >
              {loading ? 'Verifying...' : 'VERIFY'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '24px' }}>
            <Link to="/login" className="back-link" style={{ color: '#00D4FF', textDecoration: 'none', fontSize: '14px' }}>
              ← Back to Login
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
  );
}

export default VerificationCode;