import mongoose from 'mongoose';

const eligibilitySchema = new mongoose.Schema({
    maxIncome: { type: Number },
    minAge: { type: Number },
    maxAge: { type: Number },
    states: [String],
    occupations: [String],
    categories: [{
        type: String,
        enum: ['bpl', 'apl', 'ews', 'general', 'sc', 'st', 'obc']
    }],
    familySize: { max: Number },
    conditions: [String]
}, { _id: false });

const govtSchemeSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Scheme name is required'],
        unique: true,
        trim: true
    },
    shortName: {
        type: String,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    launchYear: {
        type: Number
    },
    ministry: {
        type: String
    },
    eligibility: eligibilitySchema,
    benefits: [{
        type: String
    }],
    coverage: {
        type: Number
    },
    coverageDetails: {
        perFamily: Number,
        perMember: Number,
        perHospitalization: Number
    },
    hospitals: [{
        name: String,
        city: String,
        state: String,
        type: String
    }],
    hospitalCount: {
        type: Number
    },
    diseases: [{
        name: String,
        category: String,
        covered: Boolean
    }],
    documentsRequired: [{
        name: String,
        mandatory: { type: Boolean, default: true },
        description: String
    }],
    claimProcess: [{
        step: Number,
        title: String,
        description: String
    }],
    website: {
        type: String
    },
    helpline: {
        type: String
    },
    translations: {
        hi: { name: String, description: String },
        ta: { name: String, description: String },
        te: { name: String, description: String },
        bn: { name: String, description: String },
        mr: { name: String, description: String }
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Index for search
govtSchemeSchema.index({ name: 'text', description: 'text' });

const GovtScheme = mongoose.model('GovtScheme', govtSchemeSchema);

export default GovtScheme;
