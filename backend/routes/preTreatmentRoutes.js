import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { analyzePreTreatment } from '../controllers/preTreatmentController.js';

const router = express.Router();

router.use(protect);

/**
 * @route   POST /api/pre-treatment/analyze
 * @desc    Get pre-treatment coverage estimation
 * @access  Private
 */
router.post('/analyze', analyzePreTreatment);

export default router;
