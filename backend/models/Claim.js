import mongoose from 'mongoose';

const claimDocumentSchema = new mongoose.Schema({
    type: {
        type: String,
        required: true,
        enum: ['bill', 'prescription', 'discharge_summary', 'diagnostic_report', 'id_proof', 'policy_copy', 'claim_form', 'other']
    },
    path: { type: String, required: true },
    originalName: { type: String },
    ocrText: { type: String },
    structuredData: { type: mongoose.Schema.Types.Mixed },
    verified: { type: Boolean, default: false },
    uploadedAt: { type: Date, default: Date.now }
}, { _id: true });

const aiPredictionSchema = new mongoose.Schema({
    probability: { type: Number, min: 0, max: 100 },
    confidence: { type: String, enum: ['low', 'medium', 'high'] },
    risks: [String],
    missingDocs: [String],
    suggestions: [String],
    analyzedAt: { type: Date, default: Date.now }
}, { _id: false });

const claimSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    userPolicy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'UserPolicy',
        required: true
    },
    claimNumber: {
        type: String,
        required: true,
        unique: true
    },
    type: {
        type: String,
        required: true,
        enum: ['cashless', 'reimbursement', 'pre-auth']
    },
    hospitalName: {
        type: String,
        required: true
    },
    hospitalType: {
        type: String,
        enum: ['network', 'non-network']
    },
    admissionDate: {
        type: Date,
        required: true
    },
    dischargeDate: {
        type: Date
    },
    diagnosis: {
        primary: { type: String, required: true },
        secondary: [String],
        icdCode: String
    },
    treatmentDetails: {
        type: String
    },
    treatmentType: {
        type: String,
        enum: ['hospitalization', 'daycare', 'opd', 'domiciliary']
    },
    claimAmount: {
        type: Number,
        required: true
    },
    approvedAmount: {
        type: Number,
        default: 0
    },
    deductions: {
        copay: { type: Number, default: 0 },
        subLimitExcess: { type: Number, default: 0 },
        nonMedical: { type: Number, default: 0 },
        other: { type: Number, default: 0 }
    },
    status: {
        type: String,
        enum: ['draft', 'submitted', 'under_review', 'additional_docs_required', 'approved', 'partially_approved', 'rejected', 'settled', 'appealed'],
        default: 'draft'
    },
    rejectionReason: {
        type: String
    },
    documents: [claimDocumentSchema],
    aiPrediction: aiPredictionSchema,
    timeline: [{
        status: String,
        timestamp: { type: Date, default: Date.now },
        remarks: String,
        updatedBy: String
    }],
    settlementDate: {
        type: Date
    },
    paymentMode: {
        type: String,
        enum: ['bank_transfer', 'cheque', 'upi']
    },
    paymentReference: {
        type: String
    }
}, {
    timestamps: true
});

// Generate claim number
claimSchema.pre('save', async function (next) {
    if (!this.claimNumber) {
        const count = await mongoose.model('Claim').countDocuments();
        this.claimNumber = `CLM-${Date.now().toString(36).toUpperCase()}-${(count + 1).toString().padStart(4, '0')}`;
    }
    next();
});

// Index for queries
claimSchema.index({ user: 1, status: 1 });
claimSchema.index({ claimNumber: 1 });

const Claim = mongoose.model('Claim', claimSchema);

export default Claim;
