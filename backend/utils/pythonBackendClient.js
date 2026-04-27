/**
 * Python Backend Service
 * Client for communicating with the Python Flask API server
 */

const axios = require('axios');

const PYTHON_API_URL = process.env.PYTHON_API_URL || 'http://localhost:5001';
const API_TIMEOUT = 30000; // 30 seconds

// Configure axios instance
const pythonApiClient = axios.create({
    baseURL: PYTHON_API_URL,
    timeout: API_TIMEOUT,
    headers: {
        'Content-Type': 'application/json',
    }
});

// Add request interceptor for logging
pythonApiClient.interceptors.request.use(
    config => {
        console.log(`[Python API] ${config.method.toUpperCase()} ${config.url}`);
        return config;
    },
    error => {
        console.error('[Python API] Request error:', error.message);
        return Promise.reject(error);
    }
);

// Add response interceptor for error handling
pythonApiClient.interceptors.response.use(
    response => {
        console.log(`[Python API] Response: ${response.status}`);
        return response;
    },
    error => {
        if (error.response) {
            console.error(`[Python API] Error: ${error.response.status}`, error.response.data);
        } else if (error.request) {
            console.error('[Python API] No response received:', error.message);
        } else {
            console.error('[Python API] Error:', error.message);
        }
        return Promise.reject(error);
    }
);

/**
 * Check Python API health
 */
async function checkHealth() {
    try {
        const response = await pythonApiClient.get('/health');
        return {
            success: true,
            data: response.data
        };
    } catch (error) {
        return {
            success: false,
            error: error.message
        };
    }
}

/**
 * Get Python API status
 */
async function getStatus() {
    try {
        const response = await pythonApiClient.get('/api/status');
        return {
            success: true,
            data: response.data
        };
    } catch (error) {
        return {
            success: false,
            error: error.message
        };
    }
}

/**
 * Chat with Python backend
 */
async function chat(message, conversationHistory = []) {
    try {
        const response = await pythonApiClient.post('/api/chat', {
            message,
            conversation_history: conversationHistory
        });
        return {
            success: true,
            data: response.data
        };
    } catch (error) {
        return {
            success: false,
            error: error.message,
            data: error.response?.data
        };
    }
}

/**
 * Ask a question with difficulty level
 */
async function askQuestion(question, difficulty = 'medium') {
    try {
        const response = await pythonApiClient.post('/api/ask-question', {
            question,
            difficulty
        });
        return {
            success: true,
            data: response.data
        };
    } catch (error) {
        return {
            success: false,
            error: error.message,
            data: error.response?.data
        };
    }
}

/**
 * Generate quiz on Python backend
 */
async function generateQuiz(topic, numQuestions = 5, quizType = 'multiple-choice') {
    try {
        const response = await pythonApiClient.post('/api/generate-quiz', {
            topic,
            num_questions: numQuestions,
            quiz_type: quizType
        });
        return {
            success: true,
            data: response.data
        };
    } catch (error) {
        return {
            success: false,
            error: error.message,
            data: error.response?.data
        };
    }
}

/**
 * Evaluate a student's answer
 */
async function evaluateAnswer(question, studentAnswer, correctAnswer = null) {
    try {
        const response = await pythonApiClient.post('/api/evaluate-answer', {
            question,
            student_answer: studentAnswer,
            correct_answer: correctAnswer
        });
        return {
            success: true,
            data: response.data
        };
    } catch (error) {
        return {
            success: false,
            error: error.message,
            data: error.response?.data
        };
    }
}

/**
 * Generate study notes on Python backend
 */
async function generateStudyNotes(topic) {
    try {
        const response = await pythonApiClient.post('/api/generate-study-notes', {
            topic
        });
        return {
            success: true,
            data: response.data
        };
    } catch (error) {
        return {
            success: false,
            error: error.message,
            data: error.response?.data
        };
    }
}

/**
 * Explain a concept
 */
async function explainConcept(concept, context = '') {
    try {
        const response = await pythonApiClient.post('/api/explain-concept', {
            concept,
            context
        });
        return {
            success: true,
            data: response.data
        };
    } catch (error) {
        return {
            success: false,
            error: error.message,
            data: error.response?.data
        };
    }
}

/**
 * Generate summary
 */
async function generateSummary(content, length = 'medium') {
    try {
        const response = await pythonApiClient.post('/api/generate-summary', {
            content,
            length
        });
        return {
            success: true,
            data: response.data
        };
    } catch (error) {
        return {
            success: false,
            error: error.message,
            data: error.response?.data
        };
    }
}

/**
 * Get recommendations
 */
async function getRecommendations(topic, type = 'courses') {
    try {
        const response = await pythonApiClient.post('/api/get-recommendations', {
            topic,
            type
        });
        return {
            success: true,
            data: response.data
        };
    } catch (error) {
        return {
            success: false,
            error: error.message,
            data: error.response?.data
        };
    }
}

module.exports = {
    checkHealth,
    getStatus,
    chat,
    askQuestion,
    generateQuiz,
    evaluateAnswer,
    generateStudyNotes,
    explainConcept,
    generateSummary,
    getRecommendations,
    pythonApiClient
};
