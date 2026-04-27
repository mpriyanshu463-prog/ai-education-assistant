const mongoose = require('mongoose');

// User Progress Schema
const progressSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    subject: {
        type: String,
        required: true,
        trim: true
    },
    topic: {
        type: String,
        required: true,
        trim: true
    },
    progress: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    completedItems: [{
        itemId: String,
        itemType: {
            type: String,
            enum: ['quiz', 'lesson', 'exercise', 'note']
        },
        completedAt: { type: Date, default: Date.now },
        score: Number
    }],
    timeSpent: {
        type: Number,
        default: 0 // in minutes
    },
    streak: {
        type: Number,
        default: 0
    },
    lastStudied: {
        type: Date,
        default: Date.now
    },
    goals: {
        dailyStudyTime: { type: Number, default: 30 }, // minutes
        weeklyQuizzes: { type: Number, default: 5 },
        monthlyProgress: { type: Number, default: 10 } // percentage
    },
    achievements: [{
        title: String,
        description: String,
        earnedAt: { type: Date, default: Date.now },
        icon: String
    }],
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

// Compound index for efficient queries
progressSchema.index({ user: 1, subject: 1, topic: 1 }, { unique: true });

// Update progress method
progressSchema.methods.updateProgress = function (completedItem, score = null) {
    this.completedItems.push({
        itemId: completedItem.id,
        itemType: completedItem.type,
        score: score,
        completedAt: new Date()
    });

    // Calculate new progress percentage
    const totalItems = this.completedItems.length;
    const completedCount = this.completedItems.filter(item => item.score !== null).length;
    this.progress = totalItems > 0 ? (completedCount / totalItems) * 100 : 0;

    this.lastStudied = new Date();
    this.updatedAt = new Date();

    return this.save();
};

module.exports = mongoose.model('Progress', progressSchema);