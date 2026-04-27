const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// User Schema
const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        minlength: 3,
        maxlength: 50
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    password: {
        type: String,
        required: true,
        minlength: 6
    },
    profile: {
        firstName: String,
        lastName: String,
        avatar: String,
        bio: String,
        learningGoals: [String],
        subjects: [String],
        grade: String
    },
    stats: {
        totalChats: { type: Number, default: 0 },
        totalQuizzes: { type: Number, default: 0 },
        totalQuestions: { type: Number, default: 0 },
        studyStreak: { type: Number, default: 0 },
        lastActive: { type: Date, default: Date.now }
    },
    preferences: {
        theme: { type: String, default: 'dark' },
        voiceEnabled: { type: Boolean, default: true },
        notifications: { type: Boolean, default: true }
    },
    role: {
        type: String,
        enum: ['student', 'teacher', 'admin'],
        default: 'student'
    },
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();

    try {
        const salt = await bcrypt.genSalt(12);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

// Generate JWT token
userSchema.methods.generateAuthToken = function () {
    return jwt.sign(
        { _id: this._id, username: this.username, role: this.role },
        process.env.JWT_SECRET || 'your_jwt_secret_key',
        { expiresIn: '7d' }
    );
};

// Update stats method
userSchema.methods.updateStats = function (action) {
    this.stats.lastActive = new Date();
    switch (action) {
        case 'chat':
            this.stats.totalChats += 1;
            break;
        case 'quiz':
            this.stats.totalQuizzes += 1;
            break;
        case 'question':
            this.stats.totalQuestions += 1;
            break;
    }
    return this.save();
};

module.exports = mongoose.model('User', userSchema);