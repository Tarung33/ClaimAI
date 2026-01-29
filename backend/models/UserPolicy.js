import mongoose from 'mongoose';

const userPolicySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    policy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Policy',
        required: true
    },
    policyNumber: {
        type: String,
        required: true,
        unique: true
    },
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date,
        required: true
    },
    premiumPaid: {
        type: Number,
        required: true
    },
    premiumFrequency: {
        type: String,
        enum: ['monthly', 'quarterly', 'half-yearly', 'yearly'],
        default: 'yearly'
    },
    status: {
        type: String,
        enum: ['active', 'expired', 'cancelled', 'lapsed', 'pending'],
        default: 'active'
    },
    sumInsured: {
        type: Number,
        required: true
    },
    noClaimBonus: {
        type: Number,
        default: 0
    },
    membersIncluded: [{
        name: String,
        relationship: String,
        age: Number,
        gender: String
    }],
    documentPath: {
        type: String
    },
    documentOcrText: {
        type: String
    },
    structuredPolicyData: {
        type: mongoose.Schema.Types.Mixed
    },
    renewalReminder: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Index for user queries
userPolicySchema.index({ user: 1, status: 1 });

const UserPolicy = mongoose.model('UserPolicy', userPolicySchema);

export default UserPolicy;
