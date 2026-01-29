import Policy from '../models/Policy.js';
import UserPolicy from '../models/UserPolicy.js';
import Document from '../models/Document.js';

/**
 * Policy Explainer Prompt Template
 */
const POLICY_EXPLAINER_PROMPT = `You are an insurance policy expert.

Task:
Analyze the following insurance policy text and convert it into a structured explanation.

Output format:
1. Policy Summary (simple words)
2. What is Covered
3. What is NOT Covered (highlight exclusions clearly)
4. Waiting Periods
5. Claim Conditions
6. Common reasons for rejection
7. Explain like I am 18 years old

Language: {{user_language}}

Policy Text:
{{policy_text}}`;

/**
 * Analyze policy text and extract structured information
 * This is a rule-based analyzer - can be enhanced with AI/ML later
 */
const analyzePolicy = (policyText, language = 'en') => {
    const analysis = {
        summary: '',
        covered: [],
        notCovered: [],
        waitingPeriods: [],
        claimConditions: [],
        rejectionReasons: [],
        highlights: {
            exclusions: [],
            warnings: [],
            benefits: []
        }
    };

    // Convert to lowercase for pattern matching
    const text = policyText.toLowerCase();

    // Extract coverage information
    const coveragePatterns = [
        /(?:covers?|covered|coverage|includes?)\s*[:\-]?\s*([^\n.]+)/gi,
        /(?:benefits?|entitled to)\s*[:\-]?\s*([^\n.]+)/gi
    ];

    coveragePatterns.forEach(pattern => {
        const matches = policyText.matchAll(pattern);
        for (const match of matches) {
            if (match[1] && match[1].length > 10) {
                analysis.covered.push(match[1].trim());
            }
        }
    });

    // Extract exclusions
    const exclusionPatterns = [
        /(?:excludes?|excluded|exclusions?|not covered|does not cover)\s*[:\-]?\s*([^\n.]+)/gi,
        /(?:will not pay|no coverage for|not payable)\s*[:\-]?\s*([^\n.]+)/gi
    ];

    exclusionPatterns.forEach(pattern => {
        const matches = policyText.matchAll(pattern);
        for (const match of matches) {
            if (match[1] && match[1].length > 10) {
                analysis.notCovered.push(match[1].trim());
                analysis.highlights.exclusions.push({
                    text: match[1].trim(),
                    type: 'exclusion'
                });
            }
        }
    });

    // Extract waiting periods
    const waitingPatterns = [
        /(?:waiting period)\s*[:\-]?\s*(\d+)\s*(days?|months?|years?)/gi,
        /(\d+)\s*(days?|months?|years?)\s*(?:waiting period)/gi
    ];

    waitingPatterns.forEach(pattern => {
        const matches = policyText.matchAll(pattern);
        for (const match of matches) {
            analysis.waitingPeriods.push({
                duration: match[1],
                unit: match[2],
                condition: 'General'
            });
        }
    });

    // Extract common insurance terms and conditions
    const conditionPatterns = [
        /(?:condition|requirement|subject to)\s*[:\-]?\s*([^\n.]+)/gi
    ];

    conditionPatterns.forEach(pattern => {
        const matches = policyText.matchAll(pattern);
        for (const match of matches) {
            if (match[1] && match[1].length > 10) {
                analysis.claimConditions.push(match[1].trim());
            }
        }
    });

    // Common rejection reasons based on keywords
    if (text.includes('pre-existing') || text.includes('preexisting')) {
        analysis.rejectionReasons.push('Pre-existing conditions may not be covered');
        analysis.highlights.warnings.push({
            text: 'Pre-existing conditions may have restrictions',
            type: 'warning'
        });
    }
    if (text.includes('waiting period')) {
        analysis.rejectionReasons.push('Claims during waiting period will be rejected');
    }
    if (text.includes('co-pay') || text.includes('copay')) {
        analysis.claimConditions.push('Co-payment may apply');
    }
    if (text.includes('network hospital') || text.includes('empaneled hospital')) {
        analysis.claimConditions.push('Cashless facility only at network hospitals');
    }

    // Extract sum insured / coverage amount
    const amountPattern = /(?:sum insured|coverage amount|sum assured)\s*[:\-]?\s*(?:rs\.?|inr|₹)?\s*([\d,]+)/gi;
    const amountMatches = policyText.matchAll(amountPattern);
    for (const match of amountMatches) {
        analysis.highlights.benefits.push({
            text: `Sum Insured: ₹${match[1]}`,
            type: 'benefit'
        });
    }

    // Generate simple summary
    analysis.summary = generateSimpleSummary(analysis, language);

    // Clean up decorative characters and symbols from all strings
    const cleanStr = (str) => str.replace(/[=_\-*#]{2,}/g, '').replace(/\s+/g, ' ').trim();

    analysis.summary = cleanStr(analysis.summary);
    analysis.covered = analysis.covered.map(cleanStr).filter(s => s.length > 5);
    analysis.notCovered = analysis.notCovered.map(cleanStr).filter(s => s.length > 5);
    analysis.claimConditions = analysis.claimConditions.map(cleanStr).filter(s => s.length > 5);
    analysis.rejectionReasons = analysis.rejectionReasons.map(cleanStr).filter(s => s.length > 5);

    analysis.highlights.benefits = analysis.highlights.benefits.map(h => ({ ...h, text: cleanStr(h.text) })).filter(h => h.text.length > 3);
    analysis.highlights.exclusions = analysis.highlights.exclusions.map(h => ({ ...h, text: cleanStr(h.text) })).filter(h => h.text.length > 3);
    analysis.highlights.warnings = analysis.highlights.warnings.map(h => ({ ...h, text: cleanStr(h.text) })).filter(h => h.text.length > 3);

    return analysis;
};

/**
 * Generate a simple summary in the preferred language
 */
const generateSimpleSummary = (analysis, language) => {
    let summary = '';

    if (analysis.covered.length > 0) {
        summary += `✅ This policy covers: ${analysis.covered.slice(0, 3).join(', ')}. `;
    }

    if (analysis.notCovered.length > 0) {
        summary += `❌ Not covered: ${analysis.notCovered.slice(0, 2).join(', ')}. `;
    }

    if (analysis.waitingPeriods.length > 0) {
        const wp = analysis.waitingPeriods[0];
        summary += `⏳ Waiting period: ${wp.duration} ${wp.unit}. `;
    }

    if (analysis.rejectionReasons.length > 0) {
        summary += `⚠️ Watch out: ${analysis.rejectionReasons[0]}. `;
    }

    return summary || 'Unable to generate summary. Please review the full policy text.';
};

/**
 * @desc    Analyze a policy document
 * @route   POST /api/policy-analyzer/analyze
 * @access  Private
 */
export const analyzePolicyDocument = async (req, res) => {
    try {
        const { documentId, policyText, language = 'en' } = req.body;

        let textToAnalyze = policyText;

        // If documentId provided, get text from document
        if (documentId) {
            const document = await Document.findById(documentId);
            if (!document) {
                return res.status(404).json({
                    success: false,
                    message: 'Document not found'
                });
            }

            if (document.user.toString() !== req.user._id.toString()) {
                return res.status(403).json({
                    success: false,
                    message: 'Not authorized to access this document'
                });
            }

            if (!document.ocrText && document.ocrStatus !== 'completed') {
                return res.status(400).json({
                    success: false,
                    message: 'Document OCR not completed. Please process OCR first.'
                });
            }

            textToAnalyze = document.ocrText;
        }

        if (!textToAnalyze) {
            return res.status(400).json({
                success: false,
                message: 'No policy text provided'
            });
        }

        // Analyze the policy
        const analysis = analyzePolicy(textToAnalyze, language);

        res.json({
            success: true,
            data: {
                analysis,
                prompt: POLICY_EXPLAINER_PROMPT
                    .replace('{{user_language}}', language)
                    .replace('{{policy_text}}', textToAnalyze.substring(0, 2000) + '...')
            },
            message: 'Policy analyzed successfully'
        });
    } catch (error) {
        console.error('Policy analysis error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to analyze policy',
            error: error.message
        });
    }
};

/**
 * @desc    Get user's policies with analysis
 * @route   GET /api/policy-analyzer/my-policies
 * @access  Private
 */
export const getMyPoliciesWithAnalysis = async (req, res) => {
    try {
        const userPolicies = await UserPolicy.find({ user: req.user._id })
            .populate('policy')
            .sort({ createdAt: -1 });

        const policiesWithAnalysis = userPolicies.map(up => {
            const policyData = up.policy;
            return {
                _id: up._id,
                policyNumber: up.policyNumber,
                status: up.status,
                startDate: up.startDate,
                endDate: up.endDate,
                sumInsured: up.sumInsured,
                policy: policyData ? {
                    name: policyData.name,
                    type: policyData.type,
                    coverage: policyData.coverage,
                    exclusions: policyData.exclusions,
                    waitingPeriods: policyData.waitingPeriods
                } : null,
                highlights: {
                    daysToRenewal: Math.ceil((new Date(up.endDate) - new Date()) / (1000 * 60 * 60 * 24)),
                    isExpiringSoon: (new Date(up.endDate) - new Date()) < (30 * 24 * 60 * 60 * 1000)
                }
            };
        });

        res.json({
            success: true,
            data: policiesWithAnalysis,
            count: policiesWithAnalysis.length
        });
    } catch (error) {
        console.error('Get policies error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get policies',
            error: error.message
        });
    }
};

/**
 * @desc    Compare two policies
 * @route   POST /api/policy-analyzer/compare
 * @access  Private
 */
export const comparePolicies = async (req, res) => {
    try {
        const { policyId1, policyId2 } = req.body;

        const [policy1, policy2] = await Promise.all([
            Policy.findById(policyId1).populate('company'),
            Policy.findById(policyId2).populate('company')
        ]);

        if (!policy1 || !policy2) {
            return res.status(404).json({
                success: false,
                message: 'One or both policies not found'
            });
        }

        const comparison = {
            policy1: {
                name: policy1.name,
                company: policy1.company?.name,
                premium: policy1.premiumRange,
                sumInsured: policy1.sumInsuredRange,
                type: policy1.type,
                coverage: policy1.coverage?.slice(0, 5),
                exclusions: policy1.exclusions?.slice(0, 5),
                waitingPeriods: policy1.waitingPeriods
            },
            policy2: {
                name: policy2.name,
                company: policy2.company?.name,
                premium: policy2.premiumRange,
                sumInsured: policy2.sumInsuredRange,
                type: policy2.type,
                coverage: policy2.coverage?.slice(0, 5),
                exclusions: policy2.exclusions?.slice(0, 5),
                waitingPeriods: policy2.waitingPeriods
            },
            differences: {
                premiumDiff: (policy1.premiumRange?.min || 0) - (policy2.premiumRange?.min || 0),
                coverageDiff: (policy1.coverage?.length || 0) - (policy2.coverage?.length || 0),
                exclusionDiff: (policy1.exclusions?.length || 0) - (policy2.exclusions?.length || 0)
            },
            recommendation: generateComparisonRecommendation(policy1, policy2)
        };

        res.json({
            success: true,
            data: comparison
        });
    } catch (error) {
        console.error('Compare policies error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to compare policies',
            error: error.message
        });
    }
};

/**
 * Generate comparison recommendation
 */
const generateComparisonRecommendation = (policy1, policy2) => {
    const p1Score = (policy1.coverage?.length || 0) * 10 - (policy1.exclusions?.length || 0) * 5;
    const p2Score = (policy2.coverage?.length || 0) * 10 - (policy2.exclusions?.length || 0) * 5;

    if (p1Score > p2Score) {
        return `${policy1.name} offers better coverage with fewer exclusions.`;
    } else if (p2Score > p1Score) {
        return `${policy2.name} offers better coverage with fewer exclusions.`;
    }
    return 'Both policies are comparable. Consider premium and specific coverage needs.';
};

export default {
    analyzePolicyDocument,
    getMyPoliciesWithAnalysis,
    comparePolicies
};
