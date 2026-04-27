const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    subject: {
        type: String,
        required: true
    },
    topic: {
        type: String,
        required: true
    },
    questions: [{
        question: String,
        type: {
            type: String,
            enum: ['multiple-choice', 'true-false', 'short-answer', 'essay']
        },
        options: [String], // For multiple choice
        correctAnswer: String,
        userAnswer: String,
        isCorrect: Boolean
    }],
    score: {
        type: Number,
        default: 0
    },
    totalQuestions: {
        type: Number,
        default: 0
    },
    completedAt: {
        type: Date,
        default: Date.now
    },
    difficulty: {
        type: String,
        enum: ['easy', 'medium', 'advanced'],
        default: 'medium'
    }
});

module.exports = mongoose.model('Quiz', quizSchema);