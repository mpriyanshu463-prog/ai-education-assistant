const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../my.env') });
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const OpenAI = require('openai');
const fs = require('fs');
const multer = require('multer');
const { ChatOpenAI } = require('@langchain/openai');
const { HumanMessage, SystemMessage } = require('@langchain/core/messages');
const { initializeAgentExecutorWithOptions } = require('langchain/agents');
const { Tool } = require('langchain/tools');
const { body, validationResult } = require('express-validator');
const mongoose = require('mongoose');

// Import models
const User = require('./models/User');
const Chat = require('./models/Chat');
const Quiz = require('./models/Quiz');

// Import routes and middleware
const authRoutes = require('./routes/auth');
const materialRoutes = require('./routes/materials');
const progressRoutes = require('./routes/progress');
const advancedRoutes = require('./routes/advanced');
const { authenticateToken, optionalAuth } = require('./middleware/auth');

// Import OpenAI service
const aiService = require('./utils/openaiService');
const { initKnowledgeGraph, getLearningPath } = require('./utils/knowledgeGraph');
const { initVectorStore, getRelevantContext } = require('./utils/vectorStore');

// Connect to MongoDB
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-education-app', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('MongoDB connected');
        initKnowledgeGraph();
        initVectorStore();
    } catch (err) {
        console.warn('⚠️  MongoDB connection failed. Falling back to mongodb-memory-server...');
        try {
            const { MongoMemoryServer } = require('mongodb-memory-server');
            const mongoServer = await MongoMemoryServer.create();
            const uri = mongoServer.getUri();
            await mongoose.connect(uri, {
                useNewUrlParser: true,
                useUnifiedTopology: true,
            });
            console.log('✅ Connected to In-Memory MongoDB');
            initKnowledgeGraph();
            initVectorStore();
        } catch (memErr) {
            console.error('❌ In-Memory MongoDB connection error:', memErr);
        }
    }
};
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;
const FRONTEND_PATH = path.join(__dirname, '../frontend/dist');

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
}));
app.use(express.static(FRONTEND_PATH));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/materials', materialRoutes);
app.use('/api/progress', progressRoutes);
app.use(advancedRoutes); // Add advanced routes

// Check for required environment variables
if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
    console.warn('⚠️  WARNING: OPENAI_API_KEY is not set or is using placeholder value.');
    console.warn('   Please set your OpenAI API key in the .env file.');
    console.warn('   Get your key from: https://platform.openai.com/api-keys');
    console.warn('   The app will start but AI features will not work.');
}

// Initialize OpenAI services
let openai, llm;
try {
    const clients = aiService.initializeOpenAI();
    openai = clients.openai;
    llm = clients.llm;
} catch (error) {
    console.error('❌ Failed to initialize OpenAI:', error.message);
}

// Define tools for the agent
const tools = [
    new Tool({
        name: 'generate_quiz',
        description: 'Generate a quiz on a given topic with multiple-choice questions.',
        func: async (topic) => {
            const prompt = `Generate a quiz with 5 multiple-choice questions on the topic: ${topic}. Each question should have 4 options (A, B, C, D) and indicate the correct answer. Format questions with the answer letter at the end.`;
            return await completion([
                { role: 'system', content: 'You are a quiz generator for education.' },
                { role: 'user', content: prompt }
            ], 1000);
        }
    }),
    new Tool({
        name: 'study_notes',
        description: 'Generate study notes on a given topic.',
        func: async (topic) => {
            const prompt = `Generate clear and concise study notes for the topic: ${topic}. Include definitions, key points, examples, and a summary. Format the notes in short sections.`;
            return await completion([
                { role: 'system', content: 'You are a study guide generator for students.' },
                { role: 'user', content: prompt }
            ], 900);
        }
    }),
    // Add more tools as needed
];

const completion = async (messages, maxTokens = 700) => {
    try {
        return await aiService.chatCompletion(messages, maxTokens);
    } catch (error) {
        throw new Error(`OpenAI error: ${error.message}`);
    }
};

// Multer for file uploads with validation
const upload = multer({
    dest: 'uploads/',
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('audio/')) {
            cb(null, true);
        } else {
            cb(new Error('Only audio files are allowed'), false);
        }
    },
    limits: { fileSize: 25 * 1024 * 1024 } // 25MB limit
});

app.post('/api/chat', optionalAuth, [
    body('message').isString().notEmpty().withMessage('Message must be a non-empty string'),
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    try {
        if (!openai) {
            return res.status(500).json({ error: 'OpenAI API key not configured. Please set OPENAI_API_KEY in your .env file.' });
        }

        const { message } = req.body;
        const userId = req.user ? req.user._id.toString() : 'anonymous';

        // RAG: Get relevant context from Vector DB
        const context = await getRelevantContext(message);
        const systemPrompt = `You are a helpful educational assistant for students. 
${context ? `Use the following context to help answer the user's question if relevant:\n\n${context}` : ''}`;

        const content = await completion([
            { role: 'system', content: systemPrompt },
            { role: 'user', content: message }
        ]);

        // Save to database
        const chat = new Chat({ userId, message, response: content });
        await chat.save();

        // Update user stats if authenticated
        if (req.user) {
            await req.user.updateStats('chat');
        }

        res.json({ response: content });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/generate-quiz', optionalAuth, [
    body('topic').isString().notEmpty().withMessage('Topic must be a non-empty string'),
    body('numQuestions').optional().isInt({ min: 1, max: 10 }).withMessage('numQuestions must be an integer between 1 and 10'),
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    try {
        const { topic, numQuestions = 5 } = req.body;
        const userId = req.user ? req.user._id.toString() : 'anonymous';

        const prompt = `Generate a quiz with ${numQuestions} multiple-choice questions on the topic: ${topic}. Each question should have 4 options (A, B, C, D) and indicate the correct answer. Format questions with the answer letter at the end.`;
        const content = await completion([
            { role: 'system', content: 'You are a quiz generator for education.' },
            { role: 'user', content: prompt }
        ], 1000);

        // Save to database
        const quiz = new Quiz({ userId, topic, quiz: content });
        await quiz.save();

        // Update user stats if authenticated
        if (req.user) {
            await req.user.updateStats('quiz');
        }

        res.json({ quiz: content });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/recommend', [
    body('topic').isString().notEmpty().withMessage('Topic must be a non-empty string'),
    body('type').isIn(['courses', 'projects', 'doubts', 'tutor', 'learning_path']).withMessage('Type must be one of: courses, projects, doubts, tutor, learning_path'),
    body('currentProgress').optional().isArray().withMessage('currentProgress must be an array of strings'),
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    try {
        const { topic, type, currentProgress = [] } = req.body;
        
        if (type === 'learning_path') {
            const pathData = await getLearningPath(topic, currentProgress);
            return res.json({ recommendation: pathData });
        }

        const task = {
            courses: 'Recommend a curated set of online courses, books, and learning paths',
            projects: 'Suggest practical project ideas with implementation details and goals',
            doubts: 'Clarify common doubts and explain the topic step-by-step',
            tutor: 'Act as an AI tutor and provide guidance, study strategies, and examples'
        }[type] || 'Provide a helpful educational guide';

        const prompt = `${task} for the topic: ${topic}. Use a student-friendly tone, include a short plan, and keep the answer actionable.`;
        const content = await completion([
            { role: 'system', content: 'You are an intelligent AI educational assistant.' },
            { role: 'user', content: prompt }
        ], 900);
        res.json({ recommendation: content });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/study-notes', [
    body('topic').isString().notEmpty().withMessage('Topic must be a non-empty string'),
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    try {
        const { topic } = req.body;
        const prompt = `Generate clear and concise study notes for the topic: ${topic}. Include definitions, key points, examples, and a summary. Format the notes in short sections.`;
        const content = await completion([
            { role: 'system', content: 'You are a study guide generator for students.' },
            { role: 'user', content: prompt }
        ], 900);
        res.json({ notes: content });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/search', [
    body('query').isString().notEmpty().withMessage('Query must be a non-empty string'),
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    try {
        const { query } = req.body;
        const prompt = `Answer the following search query comprehensively as an educational assistant: ${query}. Provide detailed, accurate information suitable for students.`;
        const content = await completion([
            { role: 'system', content: 'You are a knowledgeable educational search assistant that provides accurate and helpful answers.' },
            { role: 'user', content: prompt }
        ], 1000);
        res.json({ searchResult: content });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ... existing code ...

app.get('/api/chat-history', optionalAuth, async (req, res) => {
    try {
        const userId = req.user ? req.user._id.toString() : (req.query.userId || 'anonymous');
        const chats = await Chat.find({ userId }).sort({ timestamp: -1 }).limit(50);
        res.json({ chats });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/quiz-history', optionalAuth, async (req, res) => {
    try {
        const userId = req.user ? req.user._id.toString() : (req.query.userId || 'anonymous');
        const quizzes = await Quiz.find({ userId }).sort({ timestamp: -1 }).limit(20);
        res.json({ quizzes });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/voice-assistant', upload.single('audio'), async (req, res) => {
    try {
        if (!openai) {
            return res.status(500).json({ error: 'OpenAI API key not configured. Please set OPENAI_API_KEY in your .env file.' });
        }

        if (!req.file) {
            return res.status(400).json({ error: 'No audio file provided' });
        }
        const audioPath = req.file.path;
        // Transcribe audio to text using OpenAI Whisper
        const transcription = await openai.audio.transcriptions.create({
            file: fs.createReadStream(audioPath),
            model: 'whisper-1',
        });
        const query = transcription.text;
        // Use LangChain agent to process the query
        const agent = await initializeAgentExecutorWithOptions(tools, llm, {
            agentType: 'chat-conversational-react-description',
            verbose: false,
        });
        const result = await agent.call({ input: query });
        const textResponse = result.output;
        // Convert response to speech using OpenAI TTS
        const mp3 = await openai.audio.speech.create({
            model: 'tts-1',
            voice: 'alloy',
            input: textResponse,
        });
        const buffer = Buffer.from(await mp3.arrayBuffer());
        // Return audio response
        res.set('Content-Type', 'audio/mpeg');
        res.send(buffer);
        // Clean up uploaded file
        fs.unlinkSync(audioPath);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Additional Quiz Endpoints
app.post('/api/generate-true-false-quiz', async (req, res) => {
    try {
        if (!openai) {
            return res.status(500).json({ error: 'OpenAI API key not configured. Please set OPENAI_API_KEY in your .env file.' });
        }

        const { topic, numQuestions = 10, userId = 'anonymous' } = req.body;
        const prompt = `Generate a true/false quiz with ${numQuestions} questions on the topic: ${topic}. Each question should be a statement that can be answered as True or False. Format as: Question 1: [statement]\nAnswer: [True/False]\nExplanation: [brief explanation]`;
        const content = await completion([
            { role: 'system', content: 'You are a true/false quiz generator for education. Create clear, accurate statements with explanations.' },
            { role: 'user', content: prompt }
        ], 1200);

        // Save to database
        const quiz = new Quiz({ userId, topic: `${topic} (True/False)`, quiz: content });
        await quiz.save();

        res.json({ quiz: content, type: 'true-false' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/generate-short-answer-quiz', async (req, res) => {
    try {
        if (!openai) {
            return res.status(500).json({ error: 'OpenAI API key not configured. Please set OPENAI_API_KEY in your .env file.' });
        }

        const { topic, numQuestions = 5, userId = 'anonymous' } = req.body;
        const prompt = `Generate a short answer quiz with ${numQuestions} questions on the topic: ${topic}. Each question should require a brief answer (1-3 sentences). Format as: Question 1: [question]\nSample Answer: [brief answer]`;
        const content = await completion([
            { role: 'system', content: 'You are a short answer quiz generator for education. Create questions that test understanding and require concise answers.' },
            { role: 'user', content: prompt }
        ], 1000);

        // Save to database
        const quiz = new Quiz({ userId, topic: `${topic} (Short Answer)`, quiz: content });
        await quiz.save();

        res.json({ quiz: content, type: 'short-answer' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/generate-essay-questions', async (req, res) => {
    try {
        if (!openai) {
            return res.status(500).json({ error: 'OpenAI API key not configured. Please set OPENAI_API_KEY in your .env file.' });
        }

        const { topic, numQuestions = 3, userId = 'anonymous' } = req.body;
        const prompt = `Generate ${numQuestions} essay questions on the topic: ${topic}. Each question should encourage critical thinking and detailed responses. Format as: Essay Question 1: [question]\nSuggested Points: [key points to cover]`;
        const content = await completion([
            { role: 'system', content: 'You are an essay question generator for education. Create thought-provoking questions that require analysis and detailed responses.' },
            { role: 'user', content: prompt }
        ], 1000);

        // Save to database
        const quiz = new Quiz({ userId, topic: `${topic} (Essay)`, quiz: content });
        await quiz.save();

        res.json({ quiz: content, type: 'essay' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Enhanced Question Answering Endpoints
app.post('/api/ask-question-easy', async (req, res) => {
    try {
        if (!openai) {
            return res.status(500).json({ error: 'OpenAI API key not configured. Please set OPENAI_API_KEY in your .env file.' });
        }

        const { question, userId = 'anonymous' } = req.body;
        const content = await completion([
            { role: 'system', content: 'You are a patient educational assistant for beginners. Explain concepts in simple terms with examples. Use easy language and avoid complex jargon.' },
            { role: 'user', content: question }
        ]);

        // Save to database
        const chat = new Chat({ userId, message: question, response: content });
        await chat.save();

        res.json({ response: content, difficulty: 'easy' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/ask-question-medium', async (req, res) => {
    try {
        if (!openai) {
            return res.status(500).json({ error: 'OpenAI API key not configured. Please set OPENAI_API_KEY in your .env file.' });
        }

        const { question, userId = 'anonymous' } = req.body;
        const content = await completion([
            { role: 'system', content: 'You are an educational assistant for intermediate learners. Provide balanced explanations with some technical terms explained. Include practical examples and connections to real-world applications.' },
            { role: 'user', content: question }
        ]);

        // Save to database
        const chat = new Chat({ userId, message: question, response: content });
        await chat.save();

        res.json({ response: content, difficulty: 'medium' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/ask-question-advanced', async (req, res) => {
    try {
        if (!openai) {
            return res.status(500).json({ error: 'OpenAI API key not configured. Please set OPENAI_API_KEY in your .env file.' });
        }

        const { question, userId = 'anonymous' } = req.body;
        const content = await completion([
            { role: 'system', content: 'You are an advanced educational assistant for experts. Provide detailed, technical explanations with references to theories, research, and advanced concepts. Assume strong background knowledge.' },
            { role: 'user', content: question }
        ]);

        // Save to database
        const chat = new Chat({ userId, message: question, response: content });
        await chat.save();

        res.json({ response: content, difficulty: 'advanced' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('*', (req, res) => {
    res.sendFile(path.join(FRONTEND_PATH, 'index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ error: 'File too large. Maximum size is 25MB.' });
        }
    }
    res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});