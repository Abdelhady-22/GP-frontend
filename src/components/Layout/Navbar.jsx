import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { authAPI } from '../../services/api';
import { useTheme } from '../../context/ThemeContext';
import { Home, MessageCircle, Map, Settings, Sun, Moon, LogOut } from 'lucide-react';
import './Navbar.css';

function Navbar({ greeting }) {
    const navigate = useNavigate();
    const location = useLocation();
    const { t } = useTranslation();
    const { theme, changeTheme } = useTheme();
    const user = authAPI.getCurrentUser();

    const getUserInitials = () => {
        if (!user) return '?';
        return `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase();
    };

    const isActive = (path) => {
        return location.pathname === path ? 'active' : '';
    };

    const handleToggleTheme = () => {
        const newTheme = theme === 'dark' ? 'light' : 'dark';
        changeTheme(newTheme);
    };

    const handleLogout = () => {
        authAPI.logout();
        navigate('/login');
    };

    return (
        <nav className="maisys-navbar">
            {/* Left: Logo & Optional Greeting */}
            <div className="maisys-navbar-left">
                <div className="maisys-navbar-logo" onClick={() => navigate('/dashboard')}>
                    <img
                        src="/assets/images/uploaded_image_1_1768681292232.png"
                        alt="MAISYS"
                    />
                </div>
            </div>

            {/* Center: Links */}
            <div className="maisys-navbar-center">
                <ul className="maisys-navbar-menu">
                    <li>
                        <Link to="/dashboard" className={`maisys-navbar-link ${isActive('/dashboard')}`}>
                            <Home size={18} className="nav-icon" /> {t('nav.home', 'Home')}
                        </Link>
                    </li>
                    <li>
                        <Link to="/chat" className={`maisys-navbar-link ${isActive('/chat')}`}>
                            <MessageCircle size={18} className="nav-icon" /> {t('nav.chat', 'Chat')}
                        </Link>
                    </li>
                    <li>
                        <Link to="/routes" className={`maisys-navbar-link ${isActive('/routes')}`}>
                            <Map size={18} className="nav-icon" /> {t('nav.navigator')}
                        </Link>
                    </li>
                    <li>
                        <Link to="/settings" className={`maisys-navbar-link ${isActive('/settings')}`}>
                            <Settings size={18} className="nav-icon" /> {t('nav.settings', 'Settings')}
                        </Link>
                    </li>
                </ul>
            </div>

            {/* Right: User & Theme */}
            <div className="maisys-navbar-right-actions">
                <button
                    className={`theme-toggle-btn-modern ${theme}`}
                    onClick={handleToggleTheme}
                    title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                >
                    {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                </button>

                <div className="maisys-divider-vertical"></div>

                <div className="maisys-navbar-user">
                    <div
                        className="maisys-navbar-avatar"
                        onClick={() => navigate('/profile')}
                        style={user?.photoUrl ? {
                            backgroundImage: `url(${user.photoUrl})`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                            color: 'transparent'
                        } : {}}
                    >
                        {!user?.photoUrl && getUserInitials()}
                    </div>
                    <button
                        className="btn-logout-nav-modern"
                        onClick={handleLogout}
                        title={t('nav.logout', 'Logout')}
                    >
                        <LogOut size={16} /> <span>Logout</span>
                    </button>

                </div>
            </div>
        </nav>
    );
}

export default Navbar;
