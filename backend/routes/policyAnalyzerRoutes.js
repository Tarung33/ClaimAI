import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
    analyzePolicyDocument,
    getMyPoliciesWithAnalysis,
    comparePolicies
} from '../controllers/policyAnalyzerController.js';

const router = express.Router();

// All routes are protected
router.use(protect);

// Analyze policy document or text
router.post('/analyze', analyzePolicyDocument);

// Get user's policies with analysis highlights
router.get('/my-policies', getMyPoliciesWithAnalysis);

// Compare two policies
router.post('/compare', comparePolicies);

export default router;
