import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiMenu, FiX, FiHome, FiUser, FiFileText, FiLogOut, FiShield, FiSearch } from 'react-icons/fi';
import './Navbar.css';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navLinks = [
        { to: '/dashboard', label: 'Dashboard', icon: FiHome },
        { to: '/documents', label: 'Documents', icon: FiFileText },
        { to: '/policy-analyzer', label: 'Analyzer', icon: FiSearch },
        { to: '/profile', label: 'Profile', icon: FiUser }
    ];

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/dashboard" className="navbar-brand">
                    <div className="brand-icon">
                        <FiShield />
                    </div>
                    <span className="brand-text">ClaimAI</span>
                </Link>

                {/* Desktop Navigation */}
                <div className="navbar-nav desktop-nav">
                    {navLinks.map(({ to, label, icon: Icon }) => (
                        <NavLink
                            key={to}
                            to={to}
                            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                        >
                            <Icon className="nav-icon" />
                            <span>{label}</span>
                        </NavLink>
                    ))}
                </div>

                {/* User Menu */}
                <div className="navbar-user desktop-nav">
                    <div className="user-info">
                        <span className="user-name">{user?.name}</span>
                        <span className="user-id">{user?.appInsuranceId}</span>
                    </div>
                    <button onClick={handleLogout} className="btn btn-ghost logout-btn">
                        <FiLogOut />
                        <span>Logout</span>
                    </button>
                </div>

                {/* Mobile Menu Button */}
                <button
                    className="mobile-menu-btn"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                >
                    {mobileMenuOpen ? <FiX /> : <FiMenu />}
                </button>
            </div>

            {/* Mobile Navigation */}
            {mobileMenuOpen && (
                <div className="mobile-nav">
                    <div className="mobile-user-info">
                        <span className="user-name">{user?.name}</span>
                        <span className="user-id">{user?.appInsuranceId}</span>
                    </div>
                    {navLinks.map(({ to, label, icon: Icon }) => (
                        <NavLink
                            key={to}
                            to={to}
                            className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
                            onClick={() => setMobileMenuOpen(false)}
                        >
                            <Icon className="nav-icon" />
                            <span>{label}</span>
                        </NavLink>
                    ))}
                    <button onClick={handleLogout} className="mobile-nav-link logout">
                        <FiLogOut className="nav-icon" />
                        <span>Logout</span>
                    </button>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
