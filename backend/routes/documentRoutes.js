import express from 'express';
import {
    upload,
    uploadDocument,
    processDocumentOCR,
    getDocuments,
    getDocument,
    deleteDocument
} from '../controllers/documentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes are protected
router.use(protect);

router.post('/upload', upload.single('file'), uploadDocument);
router.post('/:id/ocr', processDocumentOCR);
router.get('/', getDocuments);
router.get('/:id', getDocument);
router.delete('/:id', deleteDocument);

export default router;
