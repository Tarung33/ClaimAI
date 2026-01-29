import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import Document from '../models/Document.js';
import User from '../models/User.js';
import { processOCR, extractStructuredData } from '../utils/ocrProcessor.js';

// Configure multer storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
        cb(null, uniqueName);
    }
});

// File filter
const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/gif',
        'image/webp',
        'application/pdf'
    ];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only JPEG, PNG, GIF, WebP, and PDF are allowed.'), false);
    }
};

// Multer upload instance
export const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
    }
});

/**
 * @desc    Upload a document
 * @route   POST /api/documents/upload
 * @access  Private
 */
export const uploadDocument = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        const { type, category, relatedClaim, relatedPolicy } = req.body;

        // Create document record
        const document = await Document.create({
            user: req.user._id,
            type: type || 'other',
            category: category || 'other',
            originalName: req.file.originalname,
            fileName: req.file.filename,
            filePath: req.file.path,
            mimeType: req.file.mimetype,
            fileSize: req.file.size,
            ocrStatus: 'pending',
            relatedClaim,
            relatedPolicy
        });

        // Add document to user's documents array
        await User.findByIdAndUpdate(req.user._id, {
            $push: { documents: document._id }
        });

        res.status(201).json({
            success: true,
            data: document,
            message: 'Document uploaded successfully'
        });
    } catch (error) {
        console.error('Upload document error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to upload document',
            error: error.message
        });
    }
};

/**
 * @desc    Process OCR for a document
 * @route   POST /api/documents/:id/ocr
 * @access  Private
 */
export const processDocumentOCR = async (req, res) => {
    try {
        const document = await Document.findById(req.params.id);

        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Document not found'
            });
        }

        // Check ownership
        if (document.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to access this document'
            });
        }

        // Check if already processed
        if (document.ocrStatus === 'completed') {
            return res.json({
                success: true,
                data: {
                    ocrText: document.ocrText,
                    ocrConfidence: document.ocrConfidence,
                    structuredData: document.structuredData
                },
                message: 'OCR already processed'
            });
        }

        // Update status to processing
        document.ocrStatus = 'processing';
        await document.save();

        // Process OCR
        const ocrResult = await processOCR(document.filePath);

        // Extract structured data
        const structuredData = extractStructuredData(ocrResult.text, document.type);

        // Update document with OCR results
        document.ocrStatus = 'completed';
        document.ocrText = ocrResult.text;
        document.ocrConfidence = ocrResult.confidence;
        document.structuredData = structuredData;
        document.extractedFields = structuredData.extractedFields;

        await document.save();

        res.json({
            success: true,
            data: {
                ocrText: document.ocrText,
                ocrConfidence: document.ocrConfidence,
                structuredData: document.structuredData,
                extractedFields: document.extractedFields
            },
            message: 'OCR processing completed'
        });
    } catch (error) {
        console.error('Process OCR error:', error);

        // Update document status to failed
        if (req.params.id) {
            await Document.findByIdAndUpdate(req.params.id, {
                ocrStatus: 'failed'
            });
        }

        res.status(500).json({
            success: false,
            message: 'OCR processing failed',
            error: error.message
        });
    }
};

/**
 * @desc    Get user's documents
 * @route   GET /api/documents
 * @access  Private
 */
export const getDocuments = async (req, res) => {
    try {
        const { type, category, page = 1, limit = 10 } = req.query;

        const query = { user: req.user._id, isActive: true };

        if (type) query.type = type;
        if (category) query.category = category;

        const documents = await Document.find(query)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(parseInt(limit));

        const total = await Document.countDocuments(query);

        res.json({
            success: true,
            data: documents,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Get documents error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get documents',
            error: error.message
        });
    }
};

/**
 * @desc    Get single document
 * @route   GET /api/documents/:id
 * @access  Private
 */
export const getDocument = async (req, res) => {
    try {
        const document = await Document.findById(req.params.id);

        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Document not found'
            });
        }

        // Check ownership
        if (document.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to access this document'
            });
        }

        res.json({
            success: true,
            data: document
        });
    } catch (error) {
        console.error('Get document error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get document',
            error: error.message
        });
    }
};

/**
 * @desc    Delete document
 * @route   DELETE /api/documents/:id
 * @access  Private
 */
export const deleteDocument = async (req, res) => {
    try {
        const document = await Document.findById(req.params.id);

        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Document not found'
            });
        }

        // Check ownership
        if (document.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this document'
            });
        }

        // Soft delete
        document.isActive = false;
        await document.save();

        // Remove from user's documents array
        await User.findByIdAndUpdate(req.user._id, {
            $pull: { documents: document._id }
        });

        res.json({
            success: true,
            message: 'Document deleted successfully'
        });
    } catch (error) {
        console.error('Delete document error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete document',
            error: error.message
        });
    }
};
