import mongoose from 'mongoose';

const insuranceCompanySchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Company name is required'],
        unique: true,
        trim: true
    },
    logo: {
        type: String
    },
    description: {
        type: String
    },
    contactEmail: {
        type: String,
        lowercase: true
    },
    contactPhone: {
        type: String
    },
    website: {
        type: String
    },
    address: {
        street: String,
        city: String,
        state: String,
        pincode: String
    },
    claimSettlementRatio: {
        type: Number,
        min: 0,
        max: 100
    },
    rating: {
        type: Number,
        min: 0,
        max: 5
    },
    totalPolicies: {
        type: Number,
        default: 0
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

const InsuranceCompany = mongoose.model('InsuranceCompany', insuranceCompanySchema);

export default InsuranceCompany;
