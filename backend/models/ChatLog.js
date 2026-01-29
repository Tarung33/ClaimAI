import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
    role: {
        type: String,
        required: true,
        enum: ['user', 'assistant', 'system']
    },
    content: {
        type: String,
        required: true
    },
    timestamp: {
        type: Date,
        default: Date.now
    },
    metadata: {
        tokens: Number,
        model: String,
        processingTime: Number
    }
}, { _id: true });

const chatLogSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    sessionId: {
        type: String,
        required: true
    },
    title: {
        type: String,
        default: 'New Chat'
    },
    messages: [messageSchema],
    context: {
        policyId: { type: mongoose.Schema.Types.ObjectId, ref: 'UserPolicy' },
        claimId: { type: mongoose.Schema.Types.ObjectId, ref: 'Claim' },
        schemeId: { type: mongoose.Schema.Types.ObjectId, ref: 'GovtScheme' },
        topic: {
            type: String,
            enum: ['policy', 'claim', 'scheme', 'general', 'recommendation']
        }
    },
    language: {
        type: String,
        default: 'en'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    feedback: {
        rating: { type: Number, min: 1, max: 5 },
        comment: String,
        helpful: Boolean
    }
}, {
    timestamps: true
});

// Index for user sessions
chatLogSchema.index({ user: 1, sessionId: 1 });
chatLogSchema.index({ user: 1, createdAt: -1 });

const ChatLog = mongoose.model('ChatLog', chatLogSchema);

export default ChatLog;
