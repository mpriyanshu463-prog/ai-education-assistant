const express = require('express');
const { body, validationResult } = require('express-validator');
const Progress = require('../models/Progress');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get user progress
router.get('/', authenticateToken, async (req, res) => {
    try {
        const { subject, topic } = req.query;
        const query = { user: req.user._id };

        if (subject) query.subject = subject;
        if (topic) query.topic = topic;

        const progress = await Progress.find(query).sort({ updatedAt: -1 });

        res.json({ progress });
    } catch (error) {
        console.error('Progress fetch error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get progress for specific subject/topic
router.get('/:subject/:topic', authenticateToken, async (req, res) => {
    try {
        const { subject, topic } = req.params;

        let progress = await Progress.findOne({
            user: req.user._id,
            subject,
            topic
        });

        if (!progress) {
            // Create new progress entry if it doesn't exist
            progress = new Progress({
                user: req.user._id,
                subject,
                topic
            });
            await progress.save();
        }

        res.json({ progress });
    } catch (error) {
        console.error('Progress fetch error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Update progress
router.put('/:subject/:topic', authenticateToken, [
    body('progress').optional().isInt({ min: 0, max: 100 }),
    body('timeSpent').optional().isInt({ min: 0 }),
    body('completedItem.itemId').optional(),
    body('completedItem.itemType').optional().isIn(['quiz', 'lesson', 'exercise', 'note']),
    body('completedItem.score').optional().isInt({ min: 0, max: 100 })
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { subject, topic } = req.params;
        const updates = req.body;

        let progress = await Progress.findOne({
            user: req.user._id,
            subject,
            topic
        });

        if (!progress) {
            progress = new Progress({
                user: req.user._id,
                subject,
                topic,
                ...updates
            });
        } else {
            // Update existing progress
            if (updates.progress !== undefined) progress.progress = updates.progress;
            if (updates.timeSpent !== undefined) progress.timeSpent += updates.timeSpent;

            if (updates.completedItem) {
                progress.completedItems.push({
                    itemId: updates.completedItem.itemId,
                    itemType: updates.completedItem.itemType,
                    score: updates.completedItem.score,
                    completedAt: new Date()
                });

                // Recalculate progress based on completed items
                const totalItems = progress.completedItems.length;
                const completedCount = progress.completedItems.filter(item => item.score !== null).length;
                progress.progress = totalItems > 0 ? (completedCount / totalItems) * 100 : 0;
            }

            progress.updatedAt = new Date();
        }

        await progress.save();

        // Check for achievements
        const achievements = await checkAchievements(progress);
        if (achievements.length > 0) {
            progress.achievements.push(...achievements);
            await progress.save();
        }

        res.json({
            message: 'Progress updated successfully',
            progress,
            newAchievements: achievements
        });
    } catch (error) {
        console.error('Progress update error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Update goals
router.put('/:subject/:topic/goals', authenticateToken, [
    body('dailyStudyTime').optional().isInt({ min: 0 }),
    body('weeklyQuizzes').optional().isInt({ min: 0 }),
    body('monthlyProgress').optional().isInt({ min: 0, max: 100 })
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { subject, topic } = req.params;
        const goals = req.body;

        const progress = await Progress.findOneAndUpdate(
            { user: req.user._id, subject, topic },
            {
                'goals.dailyStudyTime': goals.dailyStudyTime,
                'goals.weeklyQuizzes': goals.weeklyQuizzes,
                'goals.monthlyProgress': goals.monthlyProgress,
                updatedAt: new Date()
            },
            { new: true, upsert: true }
        );

        res.json({
            message: 'Goals updated successfully',
            progress
        });
    } catch (error) {
        console.error('Goals update error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get user statistics
router.get('/stats/summary', authenticateToken, async (req, res) => {
    try {
        const progressRecords = await Progress.find({ user: req.user._id });

        const stats = {
            totalSubjects: new Set(progressRecords.map(p => p.subject)).size,
            totalTopics: progressRecords.length,
            averageProgress: progressRecords.length > 0
                ? progressRecords.reduce((sum, p) => sum + p.progress, 0) / progressRecords.length
                : 0,
            totalStudyTime: progressRecords.reduce((sum, p) => sum + p.timeSpent, 0),
            totalCompletedItems: progressRecords.reduce((sum, p) => sum + p.completedItems.length, 0),
            currentStreak: Math.max(...progressRecords.map(p => p.streak), 0),
            achievements: progressRecords.flatMap(p => p.achievements)
        };

        res.json({ stats });
    } catch (error) {
        console.error('Stats summary error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Helper function to check for achievements
async function checkAchievements(progress) {
    const achievements = [];

    // First quiz completion
    if (progress.completedItems.some(item => item.itemType === 'quiz') &&
        !progress.achievements.some(a => a.title === 'First Quiz')) {
        achievements.push({
            title: 'First Quiz',
            description: 'Completed your first quiz!',
            icon: '🎯'
        });
    }

    // Study streak achievements
    if (progress.streak >= 7 && !progress.achievements.some(a => a.title === 'Week Warrior')) {
        achievements.push({
            title: 'Week Warrior',
            description: 'Studied for 7 days in a row!',
            icon: '🔥'
        });
    }

    // Progress milestones
    if (progress.progress >= 50 && !progress.achievements.some(a => a.title === 'Halfway Hero')) {
        achievements.push({
            title: 'Halfway Hero',
            description: 'Reached 50% progress in a topic!',
            icon: '🏆'
        });
    }

    if (progress.progress >= 100 && !progress.achievements.some(a => a.title === 'Topic Master')) {
        achievements.push({
            title: 'Topic Master',
            description: 'Completed 100% of a topic!',
            icon: '👑'
        });
    }

    return achievements;
}

module.exports = router;