import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    type: {
        type: String,
        required: true,
        enum: ['policy', 'bill', 'prescription', 'discharge_summary', 'diagnostic_report', 'id_proof', 'income_proof', 'claim_form', 'other']
    },
    category: {
        type: String,
        enum: ['insurance', 'medical', 'identity', 'financial', 'other']
    },
    originalName: {
        type: String,
        required: true
    },
    fileName: {
        type: String,
        required: true
    },
    filePath: {
        type: String,
        required: true
    },
    mimeType: {
        type: String,
        required: true
    },
    fileSize: {
        type: Number,
        required: true
    },
    ocrStatus: {
        type: String,
        enum: ['pending', 'processing', 'completed', 'failed'],
        default: 'pending'
    },
    ocrText: {
        type: String
    },
    ocrConfidence: {
        type: Number,
        min: 0,
        max: 100
    },
    structuredData: {
        type: mongoose.Schema.Types.Mixed
    },
    extractedFields: {
        policyNumber: String,
        patientName: String,
        hospitalName: String,
        date: Date,
        amount: Number,
        diagnosis: String
    },
    tags: [{
        type: String
    }],
    relatedClaim: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Claim'
    },
    relatedPolicy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'UserPolicy'
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Index for user documents
documentSchema.index({ user: 1, type: 1 });
documentSchema.index({ user: 1, createdAt: -1 });

const Document = mongoose.model('Document', documentSchema);

export default Document;
