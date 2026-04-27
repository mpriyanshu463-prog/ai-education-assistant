const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    message: {
        type: String,
        required: true
    },
    response: {
        type: String,
        required: true
    },
    timestamp: {
        type: Date,
        default: Date.now
    },
    conversationId: {
        type: String,
        default: () => Math.random().toString(36).substring(2, 15)
    }
});

module.exports = mongoose.model('Chat', chatSchema);