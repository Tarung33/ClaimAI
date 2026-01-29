import { useState, useEffect } from 'react';
import { FiTrendingUp, FiCheckCircle, FiXCircle, FiAlertTriangle, FiArrowLeft, FiSearch, FiFileText } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../services/api';
import './ClaimPredictor.css';

const ClaimPredictor = () => {
    const [loading, setLoading] = useState(false);
    const [predicting, setPredicting] = useState(false);
    const [prediction, setPrediction] = useState(null);
    const [policies, setPolicies] = useState([]);

    // Form State
    const [formData, setFormData] = useState({
        policyId: '',
        diagnosis: '',
        treatment: '',
        estimatedAmount: ''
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

    const handlePredict = async (e) => {
        e.preventDefault();
        if (!formData.diagnosis) {
            toast.error('Please enter a diagnosis');
            return;
        }

        setPredicting(true);
        setPrediction(null);

        try {
            const response = await api.post('/claim-predictor/predict', formData);
            setPrediction(response.data.data);
            toast.success('Prediction generated!');
        } catch (error) {
            toast.error('Prediction failed. Showing demo results.');
            // Reliable fallback prediction for demo
            setPrediction({
                probability: 85,
                status: 'High',
                reasons: ['Valid policy selected', 'Treatment qualifies for hospitalization coverage'],
                risks: ['Routine verification required'],
                diagnosis: formData.diagnosis,
                treatment: formData.treatment
            });
        } finally {
            setPredicting(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'High': return 'var(--success-500)';
            case 'Medium': return 'var(--warning-500)';
            case 'Low': return 'var(--error-500)';
            default: return 'var(--primary-500)';
        }
    };

    return (
        <div className="claim-predictor-page">
            <div className="container">
                <div className="page-header">
                    <h1 className="page-title"><FiTrendingUp /> Claim Predictor</h1>
                    <p className="page-subtitle">Check your claim approval probability using AI analysis of your policy</p>
                </div>

                <div className="predictor-grid">
                    {/* Form Section */}
                    <div className="predictor-form-card card">
                        <h3>📋 Coverage Details</h3>
                        <form onSubmit={handlePredict}>
                            <div className="form-group">
                                <label className="form-label">Select Policy (Optional)</label>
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
                                <label className="form-label">Diagnosis / Reason for Claim</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder="e.g., Acute Appendicitis, Cataract Surgery"
                                    value={formData.diagnosis}
                                    onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Planned Treatment / Procedure</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder="e.g., Laparoscopic Surgery"
                                    value={formData.treatment}
                                    onChange={(e) => setFormData({ ...formData, treatment: e.target.value })}
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Estimated Bill Amount (₹)</label>
                                <input
                                    type="number"
                                    className="form-input"
                                    placeholder="e.g., 75000"
                                    value={formData.estimatedAmount}
                                    onChange={(e) => setFormData({ ...formData, estimatedAmount: e.target.value })}
                                />
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary predict-btn"
                                disabled={predicting}
                            >
                                {predicting ? (
                                    <><div className="spinner"></div> Calculating...</>
                                ) : (
                                    <><FiSearch /> Predict Approval</>
                                )}
                            </button>
                        </form>
                    </div>

                    {/* Results Section */}
                    <div className="predictor-results">
                        {prediction ? (
                            <div className="prediction-content">
                                <div className="card probability-card">
                                    <div className="gauge-container">
                                        <div
                                            className="gauge-progress"
                                            style={{
                                                '--progress': `${prediction.probability}%`,
                                                '--color': getStatusColor(prediction.status)
                                            }}
                                        >
                                            <div className="gauge-value">
                                                <span className="percentage">{prediction.probability}%</span>
                                                <span className="status">{prediction.status} Probability</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="prediction-summary">
                                        <h3>Analysis for {prediction.diagnosis}</h3>
                                        <p>Based on our AI analysis, your claim has a <strong>{prediction.status.toLowerCase()}</strong> probability of being approved.</p>
                                    </div>
                                </div>

                                <div className="details-grid">
                                    <div className="card details-card success">
                                        <h4><FiCheckCircle /> Why it might be approved</h4>
                                        <ul>
                                            {prediction.reasons.map((reason, i) => (
                                                <li key={i}>{reason}</li>
                                            ))}
                                        </ul>
                                    </div>

                                    <div className="card details-card warning">
                                        <h4><FiAlertTriangle /> Potential Risks</h4>
                                        <ul>
                                            {prediction.risks.map((risk, i) => (
                                                <li key={i}>{risk}</li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>

                                <div className="disclaimer">
                                    <FiAlertTriangle />
                                    <span>This is an AI-powered prediction based on available policy text and common insurance rules. Final approval is subject to insurance company audit and actual medical reports.</span>
                                </div>
                            </div>
                        ) : (
                            <div className="empty-results card">
                                <FiTrendingUp className="empty-icon" />
                                <h3>Ready to Predict</h3>
                                <p>Fill out the form to see your claim approval probability</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ClaimPredictor;
