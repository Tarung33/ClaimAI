import Document from '../models/Document.js';

/**
 * Analyze pre-treatment coverage and estimate out-of-pocket expenses
 * @desc    Get pre-treatment analysis
 * @route   POST /api/pre-treatment/analyze
 * @access  Private
 */
export const analyzePreTreatment = async (req, res) => {
    try {
        const { policyId, treatment, hospitalTier, roomType, estimatedTotal, stayDays } = req.body;

        let policyText = '';

        // 1. Get policy text if provided
        if (policyId) {
            const document = await Document.findById(policyId);
            if (document && document.user.toString() === req.user._id.toString()) {
                policyText = document.ocrText || '';
            }
        }

        // 2. Extraction & Estimation Engine
        const analysis = calculateEstimate(policyText, {
            treatment,
            hospitalTier,
            roomType,
            totalAmt: parseFloat(estimatedTotal) || 0,
            days: parseInt(stayDays) || 1
        });

        res.json({
            success: true,
            data: analysis
        });

    } catch (error) {
        console.error('Pre-treatment analysis error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to analyze pre-treatment coverage',
            error: error.message
        });
    }
};

/**
 * Logic to extract limits and calculate coverage breakdown
 */
const calculateEstimate = (policyText, input) => {
    const text = (policyText || '').toLowerCase();

    // Default Limits (Conservative fallback)
    let limits = {
        roomRent: Infinity, // No limit by default
        coPay: 0,
        icuRent: Infinity,
        ambulance: 2000
    };

    let alerts = [];

    // Analyze policy text for specific limits
    // Room Rent Capping (e.g., "1% of sum insured")
    if (text.includes('1%') && (text.includes('room rent') || text.includes('rent limit'))) {
        limits.roomRent = 10000; // Assume 10k for demo if match found
        alerts.push('Room Rent capped at 1% of Sum Insured detected');
    } else if (text.includes('no room rent limit') || text.includes('no capping')) {
        limits.roomRent = Infinity;
        alerts.push('Premium "No Room Rent Limit" policy detected');
    }

    // Co-payment
    const copayMatch = text.match(/(\d+)\s*%\s*(?:co-pay|copay|co-payment)/i);
    if (copayMatch) {
        limits.coPay = parseInt(copayMatch[1]);
        alerts.push(`${limits.coPay}% Co-payment will be applicable on total claim`);
    }

    // ICU renting
    if (text.includes('2%') && text.includes('icu')) {
        limits.icuRent = 20000; // Assume 20k for demo
        alerts.push('ICU Rent capped at 2% of Sum Insured detected');
    }

    // Calculation Breakdown
    const total = input.totalAmt;
    const roomCostPerDay = input.roomType === 'Private' ? 12000 : (input.roomType === 'Semi-Private' ? 6000 : 3000);
    const actualRoomTotal = roomCostPerDay * input.days;

    // Room Rent Deduction
    let roomDeduction = 0;
    if (roomCostPerDay > limits.roomRent) {
        roomDeduction = (roomCostPerDay - limits.roomRent) * input.days;
        alerts.push(`Room rent (${roomCostPerDay}) exceeds policy limit (${limits.roomRent}). Out-of-pocket: ₹${roomDeduction}`);
    }

    // Non-medical expenses (Standard 5-10%)
    const nonMedical = total * 0.05;

    // Co-pay calculation
    const amountAfterRoomDeduction = total - roomDeduction - nonMedical;
    const copayAmount = (amountAfterRoomDeduction * (limits.coPay / 100));

    const totalCovered = amountAfterRoomDeduction - copayAmount;
    const totalPatientShare = roomDeduction + nonMedical + copayAmount;

    return {
        breakdown: {
            totalEstimated: total,
            insuranceCovered: Math.max(0, totalCovered),
            patientShare: totalPatientShare,
            details: [
                { category: 'Room & Board', actual: actualRoomTotal, covered: Math.max(0, actualRoomTotal - roomDeduction), status: roomDeduction > 0 ? 'Partial' : 'Full' },
                { category: 'Treatment & Fees', actual: total - actualRoomTotal, covered: (total - actualRoomTotal) * (1 - limits.coPay / 100), status: limits.coPay > 0 ? 'Partial (Co-pay)' : 'Full' },
                { category: 'Non-Medical/Consumables', actual: nonMedical, covered: 0, status: 'Not Covered' }
            ]
        },
        limits,
        alerts,
        status: totalPatientShare > (total * 0.3) ? 'High Out-of-Pocket' : 'Well Covered'
    };
};

export default {
    analyzePreTreatment
};
