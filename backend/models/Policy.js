import mongoose from 'mongoose';

const waitingPeriodSchema = new mongoose.Schema({
    condition: { type: String, required: true },
    months: { type: Number, required: true }
}, { _id: false });

const policySchema = new mongoose.Schema({
    company: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'InsuranceCompany',
        required: true
    },
    name: {
        type: String,
        required: [true, 'Policy name is required'],
        trim: true
    },
    type: {
        type: String,
        required: true,
        enum: ['health', 'life', 'motor', 'travel', 'home', 'critical_illness']
    },
    description: {
        type: String
    },
    premium: {
        min: { type: Number, required: true },
        max: { type: Number, required: true }
    },
    coverage: {
        min: { type: Number, required: true },
        max: { type: Number, required: true }
    },
    features: [{
        type: String
    }],
    exclusions: [{
        type: String
    }],
    waitingPeriods: [waitingPeriodSchema],
    subLimits: {
        roomRent: { type: Number },
        icuCharges: { type: Number },
        ambulance: { type: Number },
        daycare: { type: Number },
        preHospitalization: { days: Number, percentage: Number },
        postHospitalization: { days: Number, percentage: Number }
    },
    ageLimit: {
        min: { type: Number, default: 18 },
        max: { type: Number, default: 65 }
    },
    familyFloater: {
        type: Boolean,
        default: false
    },
    copay: {
        percentage: { type: Number, default: 0 },
        conditions: [String]
    },
    networkHospitals: {
        type: Number,
        default: 0
    },
    documentsRequired: [{
        type: String
    }],
    claimProcess: [{
        step: Number,
        description: String
    }],
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Index for search
policySchema.index({ name: 'text', description: 'text' });

const Policy = mongoose.model('Policy', policySchema);

export default Policy;
