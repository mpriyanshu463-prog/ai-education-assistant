/**
 * Advanced AI Routes
 * Routes that use both Node.js and Python backends for enhanced AI capabilities
 */

const express = require('express');
const { body, validationResult } = require('express-validator');
const pythonBackendClient = require('../utils/pythonBackendClient');
const aiService = require('../utils/openaiService');
const Assignment = require('../models/Assignment');

const router = express.Router();

// Middleware for error handling
const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

// Validate requests
const validateRequest = (validations) => {
    return async (req, res, next) => {
        await Promise.all(validations.map(validation => validation.run(req)));
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        next();
    };
};

/**
 * Intelligent Chat with Python Backend Support
 * POST /api/advanced/intelligent-chat
 */
router.post('/api/advanced/intelligent-chat',
    validateRequest([
        body('message').isString().notEmpty().withMessage('Message is required'),
        body('conversationHistory').optional().isArray(),
    ]),
    asyncHandler(async (req, res) => {
        const { message, conversationHistory = [] } = req.body;

        try {
            // Try Python backend first, fall back to Node.js
            const result = await pythonBackendClient.chat(message, conversationHistory);

            if (result.success) {
                return res.json({
                    success: true,
                    response: result.data.response,
                    source: 'python-backend',
                    timestamp: new Date(),
                });
            }

            // Fallback to Node.js backend
            console.log('Python backend unavailable, using Node.js backend');
            const nodeResponse = await aiService.chatCompletion([
                { role: 'system', content: 'You are a helpful educational assistant.' },
                { role: 'user', content: message }
            ]);

            res.json({
                success: true,
                response: nodeResponse,
                source: 'node-backend',
                timestamp: new Date(),
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                error: error.message,
                timestamp: new Date(),
            });
        }
    })
);

/**
 * Dual Quiz Generation
 * Generates quiz using best available backend
 * POST /api/advanced/dual-quiz
 */
router.post('/api/advanced/dual-quiz',
    validateRequest([
        body('topic').isString().notEmpty().withMessage('Topic is required'),
        body('numQuestions').optional().isInt({ min: 1, max: 20 }),
        body('quizType').optional().isIn(['multiple-choice', 'true-false', 'short-answer']),
    ]),
    asyncHandler(async (req, res) => {
        const { topic, numQuestions = 5, quizType = 'multiple-choice' } = req.body;

        try {
            // Try Python backend first
            const pythonResult = await pythonBackendClient.generateQuiz(topic, numQuestions, quizType);

            if (pythonResult.success) {
                return res.json({
                    success: true,
                    quiz: pythonResult.data.quiz,
                    topic,
                    type: quizType,
                    source: 'python-backend',
                    timestamp: new Date(),
                });
            }

            // Fallback to Node.js backend
            console.log('Using Node.js backend for quiz generation');
            const nodeResult = await aiService.generateQuiz(topic, numQuestions, quizType);

            res.json({
                success: true,
                quiz: nodeResult.quiz,
                topic,
                type: quizType,
                source: 'node-backend',
                timestamp: new Date(),
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                error: error.message,
                timestamp: new Date(),
            });
        }
    })
);

/**
 * Answer Evaluation with Feedback
 * POST /api/advanced/evaluate-answer
 */
router.post('/api/advanced/evaluate-answer',
    validateRequest([
        body('question').isString().notEmpty().withMessage('Question is required'),
        body('studentAnswer').isString().notEmpty().withMessage('Student answer is required'),
        body('correctAnswer').optional().isString(),
    ]),
    asyncHandler(async (req, res) => {
        const { question, studentAnswer, correctAnswer } = req.body;

        try {
            const result = await pythonBackendClient.evaluateAnswer(
                question,
                studentAnswer,
                correctAnswer
            );

            if (result.success) {
                return res.json({
                    success: true,
                    evaluation: result.data.evaluation,
                    source: 'python-backend',
                    timestamp: new Date(),
                });
            }

            res.status(500).json({
                success: false,
                error: 'Failed to evaluate answer',
                timestamp: new Date(),
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                error: error.message,
                timestamp: new Date(),
            });
        }
    })
);

/**
 * Submit and Evaluate Assignment
 * POST /api/advanced/assignments
 */
router.post('/api/advanced/assignments',
    validateRequest([
        body('topic').isString().notEmpty(),
        body('question').isString().notEmpty(),
        body('studentAnswer').isString().notEmpty(),
        body('userId').isString().notEmpty()
    ]),
    asyncHandler(async (req, res) => {
        const { topic, question, studentAnswer, correctAnswer, userId } = req.body;

        try {
            // First, evaluate the answer using the Python backend
            const evalResult = await pythonBackendClient.evaluateAnswer(
                question,
                studentAnswer,
                correctAnswer
            );

            let aiEvaluation = { feedback: 'Evaluation failed' };
            if (evalResult.success) {
                // Parse feedback from the raw evaluation string returned by python backend
                aiEvaluation = {
                    feedback: evalResult.data.evaluation,
                    score: 80 // Mock score, since the python backend currently returns a plain string
                };
            }

            // Save to database
            const assignment = new Assignment({
                userId,
                topic,
                question,
                studentAnswer,
                correctAnswer,
                aiEvaluation,
                status: 'evaluated',
                evaluatedAt: new Date()
            });

            await assignment.save();

            res.json({
                success: true,
                assignment,
                source: 'python-backend',
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                error: error.message,
            });
        }
    })
);

/**
 * Get User Assignments
 * GET /api/advanced/assignments/:userId
 */
router.get('/api/advanced/assignments/:userId', asyncHandler(async (req, res) => {
    try {
        const assignments = await Assignment.find({ userId: req.params.userId }).sort({ createdAt: -1 });
        res.json({ success: true, assignments });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
}));


/**
 * Comprehensive Study Package
 * Generates quiz, study notes, and recommendations for a topic
 * POST /api/advanced/study-package
 */
router.post('/api/advanced/study-package',
    validateRequest([
        body('topic').isString().notEmpty().withMessage('Topic is required'),
    ]),
    asyncHandler(async (req, res) => {
        const { topic } = req.body;

        try {
            // Fetch data from both backends in parallel
            const [quizResult, notesResult, recResult] = await Promise.allSettled([
                pythonBackendClient.generateQuiz(topic, 5, 'multiple-choice'),
                pythonBackendClient.generateStudyNotes(topic),
                pythonBackendClient.getRecommendations(topic, 'learning_path'),
            ]);

            const studyPackage = {
                success: true,
                topic,
                components: {},
                timestamp: new Date(),
            };

            // Add quiz if available
            if (quizResult.status === 'fulfilled' && quizResult.value.success) {
                studyPackage.components.quiz = {
                    content: quizResult.value.data.quiz,
                    type: 'multiple-choice',
                    source: 'python-backend'
                };
            }

            // Add study notes if available
            if (notesResult.status === 'fulfilled' && notesResult.value.success) {
                studyPackage.components.studyNotes = {
                    content: notesResult.value.data.notes,
                    source: 'python-backend'
                };
            }

            // Add recommendations if available
            if (recResult.status === 'fulfilled' && recResult.value.success) {
                studyPackage.components.recommendations = {
                    content: recResult.value.data.recommendation,
                    type: 'learning_path',
                    source: 'python-backend'
                };
            }

            res.json(studyPackage);
        } catch (error) {
            res.status(500).json({
                success: false,
                error: error.message,
                timestamp: new Date(),
            });
        }
    })
);

/**
 * Multi-level Question Answering
 * POST /api/advanced/answer-at-level
 */
router.post('/api/advanced/answer-at-level',
    validateRequest([
        body('question').isString().notEmpty().withMessage('Question is required'),
        body('difficulty').optional().isIn(['easy', 'medium', 'advanced']),
    ]),
    asyncHandler(async (req, res) => {
        const { question, difficulty = 'medium' } = req.body;

        try {
            const result = await pythonBackendClient.askQuestion(question, difficulty);

            if (result.success) {
                return res.json({
                    success: true,
                    answer: result.data.answer,
                    difficulty,
                    source: 'python-backend',
                    timestamp: new Date(),
                });
            }

            // Fallback to Node.js
            const nodeResult = await aiService.answerQuestion(question, difficulty);
            res.json({
                success: true,
                answer: nodeResult.response,
                difficulty,
                source: 'node-backend',
                timestamp: new Date(),
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                error: error.message,
                timestamp: new Date(),
            });
        }
    })
);

/**
 * Backend Status Check
 * GET /api/advanced/backend-status
 */
router.get('/api/advanced/backend-status', asyncHandler(async (req, res) => {
    const status = {
        nodeBackend: {
            status: 'running',
            timestamp: new Date(),
        },
        pythonBackend: {
            status: 'unknown',
            timestamp: new Date(),
        }
    };

    try {
        const pythonStatus = await pythonBackendClient.getStatus();
        status.pythonBackend = {
            status: pythonStatus.success ? 'running' : 'unavailable',
            data: pythonStatus.data,
            timestamp: new Date(),
        };
    } catch (error) {
        status.pythonBackend.status = 'unavailable';
        status.pythonBackend.error = error.message;
    }

    res.json(status);
}));

/**
 * Error handler for this router
 */
router.use((error, req, res, next) => {
    console.error('Advanced routes error:', error);
    res.status(error.status || 500).json({
        success: false,
        error: error.message || 'Internal server error',
        timestamp: new Date(),
    });
});

module.exports = router;
