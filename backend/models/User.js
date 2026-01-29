import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const medicalHistorySchema = new mongoose.Schema({
    condition: { type: String, required: true },
    diagnosedYear: Number,
    currentStatus: {
        type: String,
        enum: ['active', 'resolved', 'managed'],
        default: 'active'
    }
}, { _id: false });

const userSchema = new mongoose.Schema({
    appInsuranceId: {
        type: String,
        required: true,
        unique: true
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: 6,
        select: false
    },
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true
    },
    phone: {
        type: String,
        trim: true
    },
    age: {
        type: Number,
        min: 0,
        max: 120
    },
    gender: {
        type: String,
        enum: ['male', 'female', 'other']
    },
    income: {
        type: Number,
        min: 0
    },
    language: {
        type: String,
        default: 'en',
        enum: ['en', 'hi', 'ta', 'te', 'bn', 'mr', 'gu', 'kn', 'ml', 'pa']
    },
    state: {
        type: String,
        trim: true
    },
    occupation: {
        type: String,
        trim: true
    },
    medicalHistory: [medicalHistorySchema],
    documents: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Document'
    }],
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Compare password method
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);

export default User;
