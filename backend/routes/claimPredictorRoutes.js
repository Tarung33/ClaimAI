import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { predictClaim } from '../controllers/claimPredictorController.js';

const router = express.Router();

// All routes protected by default
router.use(protect);

/**
 * @route   POST /api/claim-predictor/predict
 * @desc    Predict claim approval probability
 * @access  Private
 */
router.post('/predict', predictClaim);

export default router;
