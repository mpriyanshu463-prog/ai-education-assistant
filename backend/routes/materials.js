const express = require('express');
const { body, validationResult } = require('express-validator');
const LearningMaterial = require('../models/LearningMaterial');
const Progress = require('../models/Progress');
const { authenticateToken, requireTeacher } = require('../middleware/auth');

const router = express.Router();

// Get all public learning materials
router.get('/materials', async (req, res) => {
    try {
        const { subject, topic, type, difficulty, page = 1, limit = 10 } = req.query;

        const query = { isPublic: true };

        if (subject) query.subject = new RegExp(subject, 'i');
        if (topic) query.topic = new RegExp(topic, 'i');
        if (type) query.type = type;
        if (difficulty) query.difficulty = difficulty;

        const materials = await LearningMaterial.find(query)
            .populate('author', 'username profile.firstName profile.lastName')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .select('-content'); // Don't send full content in list

        const total = await LearningMaterial.countDocuments(query);

        res.json({
            materials,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Materials fetch error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get single learning material
router.get('/materials/:id', async (req, res) => {
    try {
        const material = await LearningMaterial.findById(req.params.id)
            .populate('author', 'username profile.firstName profile.lastName')
            .populate('ratings.user', 'username');

        if (!material) {
            return res.status(404).json({ error: 'Material not found' });
        }

        // Check if user can access (public or own material)
        if (!material.isPublic && (!req.user || req.user._id.toString() !== material.author._id.toString())) {
            return res.status(403).json({ error: 'Access denied' });
        }

        // Increment view count
        material.viewCount += 1;
        await material.save();

        res.json({ material });
    } catch (error) {
        console.error('Material fetch error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Create new learning material (authenticated users)
router.post('/materials', authenticateToken, [
    body('title').trim().isLength({ min: 1, max: 200 }).withMessage('Title is required (1-200 chars)'),
    body('description').optional().trim().isLength({ max: 1000 }),
    body('content').trim().isLength({ min: 1 }).withMessage('Content is required'),
    body('type').isIn(['note', 'summary', 'tutorial', 'exercise', 'quiz']).withMessage('Invalid type'),
    body('subject').trim().isLength({ min: 1, max: 100 }).withMessage('Subject is required'),
    body('topic').trim().isLength({ min: 1, max: 100 }).withMessage('Topic is required'),
    body('difficulty').optional().isIn(['beginner', 'intermediate', 'advanced']),
    body('tags').optional().isArray(),
    body('isPublic').optional().isBoolean()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const material = new LearningMaterial({
            ...req.body,
            author: req.user._id
        });

        await material.save();

        // Update user stats
        await req.user.updateStats('content');

        res.status(201).json({
            message: 'Learning material created successfully',
            material
        });
    } catch (error) {
        console.error('Material creation error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Update learning material
router.put('/materials/:id', authenticateToken, async (req, res) => {
    try {
        const material = await LearningMaterial.findById(req.params.id);

        if (!material) {
            return res.status(404).json({ error: 'Material not found' });
        }

        // Check ownership
        if (material.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({ error: 'Access denied' });
        }

        const allowedFields = ['title', 'description', 'content', 'type', 'subject', 'topic', 'difficulty', 'tags', 'isPublic'];
        const updates = {};

        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        updates.updatedAt = new Date();

        const updatedMaterial = await LearningMaterial.findByIdAndUpdate(
            req.params.id,
            updates,
            { new: true, runValidators: true }
        );

        res.json({
            message: 'Material updated successfully',
            material: updatedMaterial
        });
    } catch (error) {
        console.error('Material update error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Delete learning material
router.delete('/materials/:id', authenticateToken, async (req, res) => {
    try {
        const material = await LearningMaterial.findById(req.params.id);

        if (!material) {
            return res.status(404).json({ error: 'Material not found' });
        }

        // Check ownership
        if (material.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({ error: 'Access denied' });
        }

        await LearningMaterial.findByIdAndDelete(req.params.id);

        res.json({ message: 'Material deleted successfully' });
    } catch (error) {
        console.error('Material deletion error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Rate learning material
router.post('/materials/:id/rate', authenticateToken, [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1-5'),
    body('review').optional().trim().isLength({ max: 500 })
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const material = await LearningMaterial.findById(req.params.id);
        if (!material) {
            return res.status(404).json({ error: 'Material not found' });
        }

        // Remove existing rating by this user
        material.ratings = material.ratings.filter(r => r.user.toString() !== req.user._id.toString());

        // Add new rating
        material.ratings.push({
            user: req.user._id,
            rating: req.body.rating,
            review: req.body.review
        });

        // Update average rating
        material.updateAverageRating();

        res.json({
            message: 'Rating submitted successfully',
            averageRating: material.averageRating
        });
    } catch (error) {
        console.error('Rating error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;