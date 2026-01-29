import express from 'express';
import { getUsers, getUserById, addMedicalHistory, removeMedicalHistory } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes are protected
router.use(protect);

router.get('/', getUsers);
router.get('/:id', getUserById);
router.post('/medical-history', addMedicalHistory);
router.delete('/medical-history/:entryId', removeMedicalHistory);

export default router;
