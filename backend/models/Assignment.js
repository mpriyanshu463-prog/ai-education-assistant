const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    topic: {
        type: String,
        required: true
    },
    question: {
        type: String,
        required: true
    },
    studentAnswer: {
        type: String,
        required: true
    },
    correctAnswer: {
        type: String
    },
    aiEvaluation: {
        score: {
            type: Number,
            min: 0,
            max: 100
        },
        feedback: {
            type: String
        },
        strengths: {
            type: [String]
        },
        weaknesses: {
            type: [String]
        }
    },
    status: {
        type: String,
        enum: ['submitted', 'evaluated'],
        default: 'submitted'
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    evaluatedAt: {
        type: Date
    }
});

module.exports = mongoose.model('Assignment', assignmentSchema);
