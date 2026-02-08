import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { authAPI } from '../../services/api';
import Navbar from '../Layout/Navbar';
import { User, Pencil, Camera, Trash2, Stethoscope, Lock, AlertTriangle, CheckCircle, Loader, Clock } from 'lucide-react';
import './Profile.css';

function Profile() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Personal Info State
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: 'select'
  });

  // Medical Info State
  const [medicalData, setMedicalData] = useState({
    bloodType: 'select',
    height: '',
    weight: '',
    allergies: '',
    chronicConditions: '',
    medications: ''
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [message, setMessage] = useState({ type: '', text: '' });
  const [stats, setStats] = useState({
    totalChats: 0,
    totalMessages: 0,
    memberSince: '',
    lastActive: ''
  });
  const [photoPreview, setPhotoPreview] = useState(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileInputRef = React.useRef(null);

  useEffect(() => {
    loadUser();
    loadStats();
  }, []);

  const loadUser = async () => {
    try {
      // Try to get fresh data from server
      const data = await authAPI.getMe();
      const userData = data.user;

      setUser(userData);
      setFormData({
        firstName: userData.firstName || '',
        lastName: userData.lastName || '',
        email: userData.email || '',
        phone: userData.phone || '',
        dateOfBirth: userData.dateOfBirth ? userData.dateOfBirth.split('T')[0] : '', // Format date for input
        gender: userData.gender || 'select'
      });
      // Load medical data if exists, otherwise default
      setMedicalData({
        bloodType: userData.medical?.bloodType || 'select',
        height: userData.medical?.height || '',
        weight: userData.medical?.weight || '',
        allergies: userData.medical?.allergies || '',
        chronicConditions: userData.medical?.chronicConditions || '',
        medications: userData.medical?.medications || ''
      });
    } catch (error) {
      // Fallback to local storage if offline or error
      const userData = authAPI.getCurrentUser();
      if (userData) setUser(userData);
    }
  };

  const loadStats = async () => {
    const userData = authAPI.getCurrentUser();
    if (userData) {
      // Initialize with user data
      const initialStats = {
        totalChats: 0,
        totalMessages: 0,
        memberSince: new Date(userData.createdAt || Date.now()).toLocaleDateString('en-US', {
          month: 'long',
          year: 'numeric'
        }),
        lastActive: 'Today'
      };
      setStats(initialStats);

      try {
        // Fetch real stats from backend
        // We can reuse getDashboardStats or call chat history directly
        const dashboardData = await import('../../services/api').then(module => module.toolsAPI.getDashboardStats());
        if (dashboardData.success) {
          // Update chat count from backend
          setStats(prev => ({
            ...prev,
            totalChats: dashboardData.stats.analyzedSymptoms // using this as total chats proxy
          }));
        }
      } catch (error) {
        console.error("Failed to load detailed stats", error);
      }
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleMedicalChange = (e) => {
    setMedicalData({
      ...medicalData,
      [e.target.name]: e.target.value
    });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value
    });
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    try {
      const { firstName, lastName, phone, dateOfBirth, gender } = formData;
      const response = await authAPI.updateProfile({
        firstName,
        lastName,
        phone,
        dateOfBirth,
        gender,
        medical: medicalData
      });

      if (response.success) {
        setUser(response.user);
        setIsEditing(false);
        setMessage({ type: 'success', text: t('profile.saveSuccess') || 'Profile updated successfully!' });
      }
    } catch (error) {
      console.error(error);
      setMessage({ type: 'error', text: error.response?.data?.message || t('common.error') });
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: 'error', text: t('auth.signup.passwordsMismatch') });
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setMessage({ type: 'error', text: t('auth.signup.passwordRequirementsError') });
      return;
    }

    try {
      await authAPI.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });

      setIsChangingPassword(false);
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      setMessage({ type: 'success', text: t('profile.passwordChangeSuccess') || 'Password changed successfully!' });
    } catch (error) {
      console.error(error);
      setMessage({ type: 'error', text: error.response?.data?.message || t('common.error') });
    }
  };

  const handleLogout = () => {
    authAPI.logout();
    navigate('/login');
  };

  const getUserInitials = () => {
    if (!user) return 'U';
    return `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase();
  };

  const handlePhotoClick = () => {
    fileInputRef.current?.click();
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validation
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

    if (!allowedTypes.includes(file.type)) {
      setMessage({ type: 'error', text: t('profile.photoError.invalidType', 'Please select a valid image (JPG, PNG, or WebP)') });
      return;
    }

    if (file.size > maxSize) {
      setMessage({ type: 'error', text: t('profile.photoError.tooLarge', 'Image must be less than 5MB') });
      return;
    }

    // Preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoPreview(reader.result);
    };
    reader.readAsDataURL(file);

    // Upload
    setUploadingPhoto(true);
    setMessage({ type: '', text: '' });

    try {
      const formData = new FormData();
      formData.append('photo', file);

      const response = await authAPI.uploadProfilePhoto(formData);

      if (response.success) {
        const updatedUser = { ...user, photoUrl: response.photoUrl };
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setMessage({ type: 'success', text: t('profile.photoSuccess', 'Profile photo updated successfully!') });
        setPhotoPreview(null);
      }
    } catch (error) {
      console.error('Photo upload error:', error);
      setMessage({ type: 'error', text: error.response?.data?.message || t('profile.photoError.uploadFailed', 'Failed to upload photo. Please try again.') });
      setPhotoPreview(null);
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDeletePhoto = async () => {
    if (!window.confirm(t('profile.photoDeleteConfirm', 'Are you sure you want to delete your profile photo?'))) {
      return;
    }

    setUploadingPhoto(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await authAPI.deleteProfilePhoto();

      if (response.success) {
        const updatedUser = { ...user, photoUrl: null };
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setMessage({ type: 'success', text: t('profile.photoDeleteSuccess', 'Profile photo deleted successfully!') });
      }
    } catch (error) {
      console.error('Photo delete error:', error);
      setMessage({ type: 'error', text: error.response?.data?.message || t('profile.photoError.deleteFailed', 'Failed to delete photo. Please try again.') });
    } finally {
      setUploadingPhoto(false);
    }
  };

  return (
    <div className="profile-container fade-in">
      <Navbar />

      {/* Profile Content */}
      <div className="profile-content">
        <div className="profile-header">
          <h1>{t('profile.title')}</h1>
          <p>{t('profile.subtitle')}</p>
        </div>

        {message.text && (
          <div className={`alert alert-${message.type === 'success' ? 'success' : 'danger'}`} style={{ marginBottom: '24px' }}>
            {message.type === 'success' ? <CheckCircle size={16} style={{ marginRight: '8px' }} /> : <AlertTriangle size={16} style={{ marginRight: '8px' }} />} {message.text}
          </div>
        )}

        <div className="profile-grid">
          {/* Left Column: Profile Card */}
          <div className="profile-card glow-subtle hover-lift">
            <div className="profile-avatar-section">
              <div className="profile-avatar-large" style={photoPreview || user?.photoUrl ? {
                backgroundImage: `url(${photoPreview || user.photoUrl})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                color: 'transparent'
              } : {}}>
                {!photoPreview && !user?.photoUrl && getUserInitials()}
                {uploadingPhoto && (
                  <div className="avatar-uploading-overlay">
                    <div className="spinner"></div>
                  </div>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handlePhotoChange}
                style={{ display: 'none' }}
              />
              <div style={{ display: 'flex', gap: '10px', width: '100%' }}>
                <button
                  className="btn-change-avatar hover-scale"
                  onClick={handlePhotoClick}
                  disabled={uploadingPhoto}
                  style={{ flex: user?.photoUrl ? 1 : 'auto' }}
                >
                  {uploadingPhoto ? <><Loader size={14} className="spin" /> Uploading...</> : <><Camera size={14} /> {t('profile.changePhoto', 'Change Photo')}</>}
                </button>
                {user?.photoUrl && (
                  <button
                    className="btn-delete-avatar hover-scale"
                    onClick={handleDeletePhoto}
                    disabled={uploadingPhoto}
                    style={{ flex: 1 }}
                  >
                    {uploadingPhoto ? <><Loader size={14} className="spin" /> Deleting...</> : <><Trash2 size={14} /> {t('profile.deletePhoto', 'Delete Photo')}</>}
                  </button>
                )}
              </div>
            </div>

            <div className="profile-info-section">
              <h2>{user ? `${user.firstName} ${user.lastName}` : 'User'}</h2>
              <p className="profile-email">{user?.email}</p>
              <p className="profile-member-since">
                {t('profile.memberSince')} {stats.memberSince}
              </p>
            </div>

            <div className="profile-stats">
              <div className="stat-item">
                <div className="stat-value">{stats.totalChats}</div>
                <div className="stat-label">{t('profile.totalChats')}</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">{stats.totalMessages}</div>
                <div className="stat-label">{t('profile.messages')}</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">{stats.lastActive}</div>
                <div className="stat-label">{t('profile.lastActive')}</div>
              </div>
            </div>
          </div>

          {/* Right Column: Forms */}
          <div className="profile-details-column">

            <form onSubmit={handleUpdateProfile}>
              {/* Personal Information */}
              <div className="profile-section">
                <div className="section-header">
                  <h3><User size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} /> {t('profile.personalInfo')}</h3>
                  {!isEditing && (
                    <button
                      type="button"
                      className="btn-edit"
                      onClick={() => setIsEditing(true)}
                    >
                      <Pencil size={14} style={{ marginRight: '6px' }} /> {t('profile.edit')}
                    </button>
                  )}
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">{t('profile.firstName')}</label>
                    <input
                      type="text"
                      name="firstName"
                      className="form-control"
                      value={formData.firstName}
                      onChange={handleChange}
                      disabled={!isEditing}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{t('profile.lastName')}</label>
                    <input
                      type="text"
                      name="lastName"
                      className="form-control"
                      value={formData.lastName}
                      onChange={handleChange}
                      disabled={!isEditing}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">{t('profile.email')}</label>
                    <input
                      type="email"
                      name="email"
                      className="form-control"
                      value={formData.email}
                      onChange={handleChange}
                      disabled={true} // Email cannot be changed
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{t('profile.phone')}</label>
                    <input
                      type="tel"
                      name="phone"
                      className="form-control"
                      value={formData.phone}
                      onChange={handleChange}
                      disabled={!isEditing}
                      placeholder="+1 (234) 567-8900"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">{t('profile.dob')}</label>
                    <input
                      type="date"
                      name="dateOfBirth"
                      className="form-control"
                      value={formData.dateOfBirth}
                      onChange={handleChange}
                      disabled={!isEditing}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{t('profile.gender.label')}</label>
                    <select
                      name="gender"
                      className="form-control"
                      value={formData.gender}
                      onChange={handleChange}
                      disabled={!isEditing}
                    >
                      <option value="select">{t('profile.gender.select')}</option>
                      <option value="male">{t('profile.gender.male')}</option>
                      <option value="female">{t('profile.gender.female')}</option>
                      <option value="other">{t('profile.gender.other')}</option>
                      <option value="prefer-not-to-say">{t('profile.gender.preferNotToSay')}</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Medical Information */}
              <div className="profile-section">
                <div className="section-header">
                  <h3><Stethoscope size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} /> {t('profile.medicalInfo')}</h3>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">{t('profile.bloodType.label')}</label>
                    <select
                      name="bloodType"
                      className="form-control"
                      value={medicalData.bloodType}
                      onChange={handleMedicalChange}
                      disabled={!isEditing}
                    >
                      <option value="select">{t('profile.bloodType.select')}</option>
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">{t('profile.heightWeight')}</label>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <input
                        type="number"
                        name="height"
                        className="form-control"
                        placeholder="Height"
                        value={medicalData.height}
                        onChange={handleMedicalChange}
                        disabled={!isEditing}
                      />
                      <input
                        type="number"
                        name="weight"
                        className="form-control"
                        placeholder="Weight"
                        value={medicalData.weight}
                        onChange={handleMedicalChange}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">{t('profile.allergies')}</label>
                  <textarea
                    name="allergies"
                    className="form-control"
                    placeholder={t('profile.allergiesPlaceholder')}
                    value={medicalData.allergies}
                    onChange={handleMedicalChange}
                    disabled={!isEditing}
                    rows="2"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t('profile.chronicConditions')}</label>
                  <textarea
                    name="chronicConditions"
                    className="form-control"
                    placeholder={t('profile.chronicConditionsPlaceholder')}
                    value={medicalData.chronicConditions}
                    onChange={handleMedicalChange}
                    disabled={!isEditing}
                    rows="2"
                  />
                </div>

                {isEditing && (
                  <div className="form-actions">
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        setIsEditing(false);
                        loadUser();
                      }}
                    >
                      {t('profile.cancel')}
                    </button>
                    <button type="submit" className="btn-primary">
                      {t('profile.save')}
                    </button>
                  </div>
                )}
              </div>
            </form>

            {/* Password Section */}
            <div className="profile-section">
              <div className="section-header">
                <h3><Lock size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} /> {t('profile.security')}</h3>
                {!isChangingPassword && (
                  <button
                    className="btn-edit"
                    onClick={() => setIsChangingPassword(true)}
                  >
                    {t('profile.changePassword')}
                  </button>
                )}
              </div>

              {isChangingPassword ? (
                <form onSubmit={handleChangePassword}>
                  <div className="form-group">
                    <label className="form-label">{t('profile.currentPassword')}</label>
                    <input
                      type="password"
                      name="currentPassword"
                      className="form-control"
                      value={passwordData.currentPassword}
                      onChange={handlePasswordChange}
                      required
                    />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">{t('profile.newPassword')}</label>
                      <input
                        type="password"
                        name="newPassword"
                        className="form-control"
                        value={passwordData.newPassword}
                        onChange={handlePasswordChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">{t('profile.confirmPassword')}</label>
                      <input
                        type="password"
                        name="confirmPassword"
                        className="form-control"
                        value={passwordData.confirmPassword}
                        onChange={handlePasswordChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="form-actions">
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        setIsChangingPassword(false);
                        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
                      }}
                    >
                      {t('profile.cancel')}
                    </button>
                    <button type="submit" className="btn-primary">
                      {t('profile.updatePassword')}
                    </button>
                  </div>
                </form>
              ) : (
                <p style={{ color: '#A0AEC0', fontSize: '14px' }}>
                  {t('profile.2faHint')}
                </p>
              )}
            </div>

            {/* Danger Zone */}
            <div className="profile-section danger-section">
              <div className="section-header">
                <h3 style={{ color: '#EF4444' }}><AlertTriangle size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} /> {t('profile.dangerZone')}</h3>
              </div>
              <p style={{ color: '#A0AEC0', fontSize: '14px', marginBottom: '16px' }}>
                {t('profile.deleteWarning')}
              </p>
              <button className="btn-danger">
                {t('profile.deleteAccount')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;