import { useState, useEffect } from 'react';
import { FiHeart, FiActivity, FiBriefcase, FiAlertCircle, FiTrendingDown, FiPieChart, FiDollarSign } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../services/api';
import './PreTreatmentAnalyzer.css';

const PreTreatmentAnalyzer = () => {
    const [loading, setLoading] = useState(false);
    const [analyzing, setAnalyzing] = useState(false);
    const [analysis, setAnalysis] = useState(null);
    const [policies, setPolicies] = useState([]);

    const [formData, setFormData] = useState({
        policyId: '',
        treatment: '',
        hospitalTier: 'Tier 1 (Metro)',
        roomType: 'Private',
        estimatedTotal: '',
        stayDays: '1'
    });

    useEffect(() => {
        fetchPolicies();
    }, []);

    const fetchPolicies = async () => {
        setLoading(true);
        try {
            const response = await api.get('/documents?type=policy');
            setPolicies(response.data.data || []);
        } catch (error) {
            console.error('Failed to fetch policies');
        } finally {
            setLoading(false);
        }
    };

    const handleAnalyze = async (e) => {
        e.preventDefault();
        if (!formData.estimatedTotal) {
            toast.error('Please enter estimated total bill');
            return;
        }

        setAnalyzing(true);
        setAnalysis(null);

        try {
            const response = await api.post('/pre-treatment/analyze', formData);
            setAnalysis(response.data.data);
            toast.success('Analysis complete!');
        } catch (error) {
            toast.error('Analysis failed. Showing demo estimate.');
            setAnalysis({
                breakdown: {
                    totalEstimated: formData.estimatedTotal,
                    insuranceCovered: formData.estimatedTotal * 0.85,
                    patientShare: formData.estimatedTotal * 0.15,
                    details: [
                        { category: 'Room & Board', actual: 15000, covered: 12000, status: 'Partial' },
                        { category: 'Treatment & Fees', actual: formData.estimatedTotal - 20000, covered: (formData.estimatedTotal - 20000) * 0.9, status: 'Full' },
                        { category: 'Non-Medical', actual: 5000, covered: 0, status: 'Not Covered' }
                    ]
                },
                alerts: ['Room rent cap may apply', '5% Non-medical deduction estimated'],
                status: 'Well Covered'
            });
        } finally {
            setAnalyzing(false);
        }
    };

    return (
        <div className="pre-treatment-page">
            <div className="container">
                <div className="page-header">
                    <h1 className="page-title"><FiHeart /> Pre-Treatment Analyzer</h1>
                    <p className="page-subtitle">Estimate your medical coverage and out-of-pocket costs before admission</p>
                </div>

                <div className="analyzer-main-grid">
                    {/* Input Card */}
                    <div className="card analyzer-form-card">
                        <h3><FiActivity /> Treatment Details</h3>
                        <form onSubmit={handleAnalyze}>
                            <div className="form-group">
                                <label className="form-label">Select Policy</label>
                                <select
                                    className="form-input form-select"
                                    value={formData.policyId}
                                    onChange={(e) => setFormData({ ...formData, policyId: e.target.value })}
                                >
                                    <option value="">-- Generic Analysis --</option>
                                    {policies.map(policy => (
                                        <option key={policy._id} value={policy._id}>
                                            {policy.originalName}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Estimated Total Bill (₹)</label>
                                <input
                                    type="number"
                                    className="form-input"
                                    placeholder="e.g. 150000"
                                    value={formData.estimatedTotal}
                                    onChange={(e) => setFormData({ ...formData, estimatedTotal: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="form-row">
                                <div className="form-group flex-1">
                                    <label className="form-label">Room Type</label>
                                    <select
                                        className="form-input form-select"
                                        value={formData.roomType}
                                        onChange={(e) => setFormData({ ...formData, roomType: e.target.value })}
                                    >
                                        <option value="Private">Private AC</option>
                                        <option value="Semi-Private">Semi-Private</option>
                                        <option value="General">General Ward</option>
                                    </select>
                                </div>
                                <div className="form-group flex-1">
                                    <label className="form-label">Days of Stay</label>
                                    <input
                                        type="number"
                                        className="form-input"
                                        value={formData.stayDays}
                                        onChange={(e) => setFormData({ ...formData, stayDays: e.target.value })}
                                        min="1"
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Hospital Category</label>
                                <select
                                    className="form-input form-select"
                                    value={formData.hospitalTier}
                                    onChange={(e) => setFormData({ ...formData, hospitalTier: e.target.value })}
                                >
                                    <option value="Tier 1 (Metro)">Tier 1 (Metro)</option>
                                    <option value="Tier 2 (City)">Tier 2 (Non-Metro)</option>
                                </select>
                            </div>

                            <button className="btn btn-primary analyze-submit-btn" disabled={analyzing}>
                                {analyzing ? <><div className="spinner"></div> Calculating...</> : <><FiPieChart /> Analyze Coverage</>}
                            </button>
                        </form>
                    </div>

                    {/* Results Area */}
                    <div className="analyzer-results-area">
                        {analysis ? (
                            <div className="analysis-breakdown-content">
                                {/* Summary Scorecards */}
                                <div className="summary-cards-grid">
                                    <div className="summary-card-small covered">
                                        <span className="summary-label">Insurance Covers</span>
                                        <span className="summary-amount">₹{Math.round(analysis.breakdown.insuranceCovered).toLocaleString()}</span>
                                    </div>
                                    <div className="summary-card-small patient">
                                        <span className="summary-label">You Pay (Est.)</span>
                                        <span className="summary-amount">₹{Math.round(analysis.breakdown.patientShare).toLocaleString()}</span>
                                    </div>
                                    <div className="summary-card-small total">
                                        <span className="summary-label">Total Bill</span>
                                        <span className="summary-amount">₹{parseInt(analysis.breakdown.totalEstimated).toLocaleString()}</span>
                                    </div>
                                </div>

                                {/* Table Breakdown */}
                                <div className="card breakdown-table-card">
                                    <h3>Detailed Breakdown</h3>
                                    <div className="table-responsive">
                                        <table className="analysis-table">
                                            <thead>
                                                <tr>
                                                    <th>Category</th>
                                                    <th>Estimated Actual</th>
                                                    <th>Amount Covered</th>
                                                    <th>Status</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {analysis.breakdown.details.map((item, i) => (
                                                    <tr key={i}>
                                                        <td>{item.category}</td>
                                                        <td>₹{item.actual.toLocaleString()}</td>
                                                        <td className="covered-val">₹{Math.round(item.covered).toLocaleString()}</td>
                                                        <td>
                                                            <span className={`status-pill ${item.status.toLowerCase().replace(' ', '-')}`}>
                                                                {item.status}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                {/* Alerts & Tips */}
                                {analysis.alerts.length > 0 && (
                                    <div className="card alerts-card">
                                        <h3><FiAlertCircle /> Critical Observations</h3>
                                        <ul className="alerts-list">
                                            {analysis.alerts.map((alert, i) => (
                                                <li key={i}>{alert}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                <div className="tip-box">
                                    <FiAlertCircle />
                                    <span>Tip: Showing hospital in network can waive off co-pay in many modern policies. Check network status for 100% cashless.</span>
                                </div>
                            </div>
                        ) : (
                            <div className="empty-results card">
                                <FiBriefcase className="empty-icon" />
                                <h3>Plan Your Treatment</h3>
                                <p>Enter the estimated bill and hospital details to see your coverage breakdown.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PreTreatmentAnalyzer;
