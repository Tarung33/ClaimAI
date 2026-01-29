import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { FiUser, FiMail, FiPhone, FiMapPin, FiBriefcase, FiPlus, FiTrash2, FiSave } from 'react-icons/fi';
import toast from 'react-hot-toast';
import './Profile.css';

const Profile = () => {
    const { user, updateProfile } = useAuth();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: user?.name || '',
        phone: user?.phone || '',
        age: user?.age || '',
        gender: user?.gender || '',
        income: user?.income || '',
        language: user?.language || 'en',
        state: user?.state || '',
        occupation: user?.occupation || ''
    });
    const [medicalHistory, setMedicalHistory] = useState(user?.medicalHistory || []);
    const [newCondition, setNewCondition] = useState({
        condition: '',
        diagnosedYear: '',
        currentStatus: 'active'
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const result = await updateProfile({
            ...formData,
            age: formData.age ? parseInt(formData.age) : undefined,
            income: formData.income ? parseInt(formData.income) : undefined,
            medicalHistory
        });

        if (result.success) {
            toast.success('Profile updated successfully!');
        } else {
            toast.error(result.error);
        }

        setLoading(false);
    };

    const addMedicalCondition = () => {
        if (!newCondition.condition) {
            toast.error('Please enter a condition');
            return;
        }
        setMedicalHistory([...medicalHistory, { ...newCondition }]);
        setNewCondition({ condition: '', diagnosedYear: '', currentStatus: 'active' });
        toast.success('Condition added');
    };

    const removeCondition = (index) => {
        setMedicalHistory(medicalHistory.filter((_, i) => i !== index));
        toast.success('Condition removed');
    };

    const languages = [
        { code: 'en', name: 'English' },
        { code: 'hi', name: 'हिंदी (Hindi)' },
        { code: 'ta', name: 'தமிழ் (Tamil)' },
        { code: 'te', name: 'తెలుగు (Telugu)' },
        { code: 'bn', name: 'বাংলা (Bengali)' },
        { code: 'mr', name: 'मराठी (Marathi)' },
        { code: 'gu', name: 'ગુજરાતી (Gujarati)' },
        { code: 'kn', name: 'ಕನ್ನಡ (Kannada)' },
        { code: 'ml', name: 'മലയാളം (Malayalam)' },
        { code: 'pa', name: 'ਪੰਜਾਬੀ (Punjabi)' }
    ];

    return (
        <div className="profile-page">
            <div className="container">
                <div className="page-header">
                    <h1 className="page-title">Your Profile</h1>
                    <p className="page-subtitle">Manage your account and medical information</p>
                </div>

                <div className="profile-grid">
                    {/* Profile Info Card */}
                    <div className="card profile-card">
                        <div className="profile-header">
                            <div className="profile-avatar">
                                <FiUser />
                            </div>
                            <div>
                                <h2 className="profile-name">{user?.name}</h2>
                                <p className="profile-email">{user?.email}</p>
                                <span className="profile-id">{user?.appInsuranceId}</span>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="profile-form">
                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">
                                        <FiUser className="label-icon" /> Full Name
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        className="form-input"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">
                                        <FiPhone className="label-icon" /> Phone
                                    </label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        className="form-input"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        placeholder="+91 9876543210"
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Age</label>
                                    <input
                                        type="number"
                                        name="age"
                                        className="form-input"
                                        value={formData.age}
                                        onChange={handleChange}
                                        min="1"
                                        max="120"
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Gender</label>
                                    <select
                                        name="gender"
                                        className="form-input form-select"
                                        value={formData.gender}
                                        onChange={handleChange}
                                    >
                                        <option value="">Select Gender</option>
                                        <option value="male">Male</option>
                                        <option value="female">Female</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">
                                        <FiBriefcase className="label-icon" /> Occupation
                                    </label>
                                    <input
                                        type="text"
                                        name="occupation"
                                        className="form-input"
                                        value={formData.occupation}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Annual Income (₹)</label>
                                    <input
                                        type="number"
                                        name="income"
                                        className="form-input"
                                        value={formData.income}
                                        onChange={handleChange}
                                        min="0"
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">
                                        <FiMapPin className="label-icon" /> State
                                    </label>
                                    <input
                                        type="text"
                                        name="state"
                                        className="form-input"
                                        value={formData.state}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Preferred Language</label>
                                    <select
                                        name="language"
                                        className="form-input form-select"
                                        value={formData.language}
                                        onChange={handleChange}
                                    >
                                        {languages.map(lang => (
                                            <option key={lang.code} value={lang.code}>{lang.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <button type="submit" className="btn btn-primary" disabled={loading}>
                                {loading ? (
                                    <>
                                        <div className="spinner"></div>
                                        <span>Saving...</span>
                                    </>
                                ) : (
                                    <>
                                        <FiSave />
                                        <span>Save Changes</span>
                                    </>
                                )}
                            </button>
                        </form>
                    </div>

                    {/* Medical History Card */}
                    <div className="card medical-card">
                        <div className="card-header">
                            <h2 className="card-title">Medical History</h2>
                            <p className="card-description">Add any pre-existing conditions for accurate policy matching</p>
                        </div>

                        <div className="add-condition">
                            <div className="condition-inputs">
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder="Condition (e.g., Diabetes)"
                                    value={newCondition.condition}
                                    onChange={(e) => setNewCondition({ ...newCondition, condition: e.target.value })}
                                />
                                <input
                                    type="number"
                                    className="form-input"
                                    placeholder="Year diagnosed"
                                    min="1950"
                                    max={new Date().getFullYear()}
                                    value={newCondition.diagnosedYear}
                                    onChange={(e) => setNewCondition({ ...newCondition, diagnosedYear: e.target.value })}
                                />
                                <select
                                    className="form-input form-select"
                                    value={newCondition.currentStatus}
                                    onChange={(e) => setNewCondition({ ...newCondition, currentStatus: e.target.value })}
                                >
                                    <option value="active">Active</option>
                                    <option value="managed">Managed</option>
                                    <option value="resolved">Resolved</option>
                                </select>
                            </div>
                            <button type="button" className="btn btn-secondary" onClick={addMedicalCondition}>
                                <FiPlus />
                                <span>Add</span>
                            </button>
                        </div>

                        <div className="conditions-list">
                            {medicalHistory.length === 0 ? (
                                <p className="no-conditions">No medical conditions added yet</p>
                            ) : (
                                medicalHistory.map((condition, index) => (
                                    <div key={index} className="condition-item">
                                        <div className="condition-info">
                                            <span className="condition-name">{condition.condition}</span>
                                            <div className="condition-meta">
                                                {condition.diagnosedYear && (
                                                    <span>Since {condition.diagnosedYear}</span>
                                                )}
                                                <span className={`badge badge-${condition.currentStatus === 'resolved' ? 'success' : condition.currentStatus === 'managed' ? 'warning' : 'error'}`}>
                                                    {condition.currentStatus}
                                                </span>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            className="btn btn-ghost remove-btn"
                                            onClick={() => removeCondition(index)}
                                        >
                                            <FiTrash2 />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>

                        <div className="medical-note">
                            <strong>⚠️ Important:</strong> This information helps AI provide accurate policy recommendations and claim predictions. Your data is kept confidential.
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
