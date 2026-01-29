import Document from '../models/Document.js';

/**
 * Predict claim approval probability based on diagnosis and policy text
 * @desc    Predict claim approval
 * @route   POST /api/claim-predictor/predict
 * @access  Private
 */
export const predictClaim = async (req, res) => {
    try {
        const { policyId, diagnosis, treatment, estimatedAmount } = req.body;

        if (!diagnosis) {
            return res.status(400).json({
                success: false,
                message: 'Diagnosis is required'
            });
        }

        let policyText = '';
        let policyName = 'Insurance Policy';

        // 1. Get policy text (from Document)
        if (policyId) {
            const document = await Document.findById(policyId);
            if (document && document.user.toString() === req.user._id.toString()) {
                policyText = document.ocrText || '';
                policyName = document.originalName;
            }
        }

        // 2. Simple Rules-Based Prediction Engine
        const prediction = calculateProbability(policyText, diagnosis, treatment, estimatedAmount);

        res.json({
            success: true,
            data: {
                policyName,
                diagnosis,
                treatment,
                estimatedAmount,
                ...prediction
            }
        });

    } catch (error) {
        console.error('Claim prediction error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to predict claim approval',
            error: error.message
        });
    }
};

/**
 * Enhanced calculation logic for claim approval probability
 */
const calculateProbability = (policyText, diagnosis, treatment, amount) => {
    const text = (policyText || '').toLowerCase();
    const d = diagnosis.toLowerCase();
    const t = (treatment || '').toLowerCase();

    let score = 70; // Base score for valid policies
    let reasons = [];
    let risks = [];

    // Check for explicit exclusions
    const exclusions = [
        'cosmetic', 'plastic surgery', 'dental', 'obesity', 'aesthetic',
        'experimental', 'alternative medicine', 'ayush', 'substance abuse',
        'alcohol', 'self inflicted', 'suicide', 'war', 'nuclear'
    ];

    for (const ex of exclusions) {
        if (d.includes(ex) || t.includes(ex)) {
            score -= 50;
            risks.push(`Treatment contains excluded category: ${ex}`);
        }
    }

    // Check if diagnosis is specifically mentioned in policy (if text available)
    if (text) {
        if (text.includes(d) || text.includes(t)) {
            score += 15;
            reasons.push('Diagnosis/Treatment mentioned in covered sections');
        }

        // Check for waiting periods
        if (text.includes('waiting period') || text.includes('pre-existing')) {
            score -= 10;
            risks.push('Policy has waiting periods for pre-existing conditions');
        }

        // Check for room rent capping
        if (text.includes('room rent limit') || text.includes('capping')) {
            risks.push('Possible room rent capping may apply');
        }
    } else {
        reasons.push('General coverage applied (Full policy text not provided)');
    }

    // Amount based risks
    if (amount > 500000) {
        risks.push('High claim amount may trigger manual audit');
    }

    // Normalize score
    score = Math.max(5, Math.min(95, score));

    let status = 'Medium';
    if (score >= 80) status = 'High';
    if (score <= 40) status = 'Low';

    return {
        probability: score,
        status,
        reasons: reasons.length > 0 ? reasons : ['Diagnosis qualifies for standard hospitalization coverage'],
        risks: risks.length > 0 ? risks : ['Routine claim verification required']
    };
};

export default {
    predictClaim
};
