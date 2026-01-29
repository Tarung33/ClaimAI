import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    FiFileText,
    FiUpload,
    FiShield,
    FiSearch,
    FiTrendingUp,
    FiHeart,
    FiCopy,
    FiCheck
} from 'react-icons/fi';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { mockStats } from '../services/mockData';
import './Dashboard.css';

const Dashboard = () => {
    const { user } = useAuth();
    const [copied, setCopied] = useState(false);

    const copyId = () => {
        navigator.clipboard.writeText(user?.appInsuranceId);
        setCopied(true);
        toast.success('Insurance ID copied!');
        setTimeout(() => setCopied(false), 2000);
    };

    const features = [
        {
            icon: FiUpload,
            title: 'Upload Documents',
            description: 'Upload policy documents, bills, and prescriptions for analysis',
            link: '/documents',
            color: 'primary'
        },
        {
            icon: FiSearch,
            title: 'Policy Analyzer',
            description: 'Get AI-powered insights on your insurance policies',
            link: '/policy-analyzer',
            color: 'accent'
        },
        {
            icon: FiTrendingUp,
            title: 'Claim Predictor',
            description: 'Check claim approval probability before filing',
            link: '/claim-predictor',
            color: 'success'
        },
        {
            icon: FiHeart,
            title: 'Pre-Treatment Analyzer',
            description: 'Estimate coverage before getting treatment',
            link: '/pre-treatment',
            color: 'warning'
        }
    ];

    const stats = [
        { label: 'Documents', value: mockStats.documents.toString(), icon: FiFileText },
        { label: 'Policies', value: mockStats.policies.toString(), icon: FiShield },
        { label: 'Claims', value: mockStats.claims.toString(), icon: FiTrendingUp }
    ];

    return (
        <div className="dashboard">
            <div className="container">
                {/* Welcome Section */}
                <div className="welcome-section animate-slide-up">
                    <div className="welcome-content">
                        <h1 className="welcome-title">
                            Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0]}</span>! 👋
                        </h1>
                        <p className="welcome-subtitle">
                            Your AI-powered insurance assistant is ready to help
                        </p>
                    </div>

                    <div className="insurance-id-card">
                        <span className="id-label">Your Insurance ID</span>
                        <div className="id-value">
                            <code>{user?.appInsuranceId}</code>
                            <button onClick={copyId} className="copy-btn">
                                {copied ? <FiCheck /> : <FiCopy />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Stats Section */}
                <div className="stats-grid">
                    {stats.map((stat, index) => (
                        <div key={index} className="stat-card">
                            <div className="stat-icon">
                                <stat.icon />
                            </div>
                            <div className="stat-info">
                                <span className="stat-value">{stat.value}</span>
                                <span className="stat-label">{stat.label}</span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Features Grid */}
                <h2 className="section-title">What would you like to do?</h2>
                <div className="features-grid">
                    {features.map((feature, index) => (
                        <Link
                            key={index}
                            to={feature.link}
                            className={`feature-card ${feature.color}`}
                            style={{ animationDelay: `${index * 0.1}s` }}
                        >
                            {feature.badge && (
                                <span className="feature-badge">{feature.badge}</span>
                            )}
                            <div className="feature-icon">
                                <feature.icon />
                            </div>
                            <h3 className="feature-title">{feature.title}</h3>
                            <p className="feature-description">{feature.description}</p>
                        </Link>
                    ))}
                </div>

                {/* Quick Tips */}
                <div className="tips-section">
                    <h2 className="section-title">💡 Quick Tips</h2>
                    <div className="tips-grid">
                        <div className="tip-card">
                            <strong>Upload your policy</strong>
                            <p>Start by uploading your insurance policy PDF for AI analysis</p>
                        </div>
                        <div className="tip-card">
                            <strong>Keep documents ready</strong>
                            <p>Medical bills, prescriptions, and discharge summaries help with claims</p>
                        </div>
                        <div className="tip-card">
                            <strong>Check before treatment</strong>
                            <p>Use Pre-Treatment Analyzer to know coverage before hospitalization</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
