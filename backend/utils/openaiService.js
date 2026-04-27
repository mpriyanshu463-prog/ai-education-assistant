/**
 * OpenAI Service Utilities
 * Centralized OpenAI API interactions with error handling and retry logic
 */

const OpenAI = require('openai');
const { ChatOpenAI } = require('@langchain/openai');
const { HumanMessage, SystemMessage } = require('@langchain/core/messages');

let openai;
let llm;

/**
 * Initialize OpenAI client and LLM
 */
function initializeOpenAI() {
    try {
        if (!process.env.OPENAI_API_KEY) {
            throw new Error('OPENAI_API_KEY environment variable is not set');
        }

        openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY,
        });

        llm = new ChatOpenAI({
            openaiApiKey: process.env.OPENAI_API_KEY,
            modelName: 'gpt-3.5-turbo',
            temperature: 0.7,
            maxTokens: 2000,
        });

        console.log('✅ OpenAI client initialized successfully');
        return { openai, llm };
    } catch (error) {
        console.error('❌ Failed to initialize OpenAI client:', error.message);
        throw error;
    }
}

/**
 * Get initialized OpenAI clients
 */
function getClients() {
    if (!openai || !llm) {
        return initializeOpenAI();
    }
    return { openai, llm };
}

/**
 * Chat completion with retry logic
 */
async function chatCompletion(messages, maxTokens = 700, retries = 3) {
    try {
        const { llm: chatLLM } = getClients();

        const langMessages = messages.map(m =>
            m.role === 'system'
                ? new SystemMessage(m.content)
                : new HumanMessage(m.content)
        );

        const response = await chatLLM.invoke(langMessages, { maxTokens });
        return response.content;
    } catch (error) {
        if (retries > 0 && error.status === 429) {
            // Rate limited, retry after delay
            await new Promise(resolve => setTimeout(resolve, 2000));
            return chatCompletion(messages, maxTokens, retries - 1);
        }
        throw error;
    }
}

/**
 * Generate quiz
 */
async function generateQuiz(topic, numQuestions = 5, quizType = 'multiple-choice') {
    const prompts = {
        'multiple-choice': `Generate a quiz with ${numQuestions} multiple-choice questions on the topic: ${topic}. Each question should have 4 options (A, B, C, D) and indicate the correct answer. Format:\nQuestion 1: [question]\nA) [option1]\nB) [option2]\nC) [option3]\nD) [option4]\nCorrect Answer: [letter]`,

        'true-false': `Generate a true/false quiz with ${numQuestions} questions on the topic: ${topic}. Each should be a clear statement. Format:\nQuestion 1: [statement]\nAnswer: [True/False]\nExplanation: [brief explanation]`,

        'short-answer': `Generate a short answer quiz with ${numQuestions} questions on the topic: ${topic}. Each should require 1-3 sentence answers. Format:\nQuestion 1: [question]\nSample Answer: [answer]`,
    };

    const prompt = prompts[quizType] || prompts['multiple-choice'];

    try {
        const content = await chatCompletion(
            [
                { role: 'system', content: 'You are an expert quiz generator for education. Create clear, accurate, and well-structured questions.' },
                { role: 'user', content: prompt }
            ],
            1200
        );

        return {
            success: true,
            quiz: content,
            type: quizType,
            topic,
            numQuestions,
            generatedAt: new Date(),
        };
    } catch (error) {
        throw new Error(`Failed to generate quiz: ${error.message}`);
    }
}

/**
 * Generate study notes
 */
async function generateStudyNotes(topic, format = 'structured') {
    const prompt = `Generate comprehensive study notes on the topic: "${topic}". 
Include:
- Clear definitions and key concepts
- Important points and takeaways
- Real-world examples
- Common misconceptions to avoid
- Summary section
Format the notes with headers and bullet points for easy reading.`;

    try {
        const content = await chatCompletion(
            [
                { role: 'system', content: 'You are an expert study guide creator. Create clear, well-organized notes that help students understand and retain information.' },
                { role: 'user', content: prompt }
            ],
            1500
        );

        return {
            success: true,
            notes: content,
            topic,
            format,
            generatedAt: new Date(),
        };
    } catch (error) {
        throw new Error(`Failed to generate study notes: ${error.message}`);
    }
}

/**
 * Answer question with difficulty level
 */
async function answerQuestion(question, difficultyLevel = 'medium') {
    const systemPrompts = {
        easy: 'You are a patient educational assistant for beginners. Explain concepts in simple, easy-to-understand language with everyday examples. Avoid technical jargon.',
        medium: 'You are an educational assistant for intermediate learners. Provide balanced explanations with some technical terms. Include practical examples and real-world connections.',
        advanced: 'You are an advanced educational assistant. Provide detailed, technical explanations with references to theories, research, and advanced concepts. Assume strong background knowledge.',
    };

    try {
        const content = await chatCompletion(
            [
                { role: 'system', content: systemPrompts[difficultyLevel] || systemPrompts.medium },
                { role: 'user', content: question }
            ],
            1000
        );

        return {
            success: true,
            response: content,
            question,
            difficultyLevel,
            answeredAt: new Date(),
        };
    } catch (error) {
        throw new Error(`Failed to answer question: ${error.message}`);
    }
}

/**
 * Generate learning recommendations
 */
async function generateRecommendations(topic, type = 'courses') {
    const tasks = {
        courses: 'Recommend a curated set of online courses, books, and learning paths',
        projects: 'Suggest practical project ideas with implementation details and learning goals',
        doubts: 'Clarify common doubts and explain the topic step-by-step with examples',
        tutor: 'Act as a personal AI tutor and provide guidance, study strategies, and learning tips',
        resources: 'List valuable resources including tutorials, articles, documentation, and communities',
    };

    const task = tasks[type] || tasks.courses;

    try {
        const content = await chatCompletion(
            [
                { role: 'system', content: 'You are an intelligent educational advisor. Provide helpful, practical recommendations tailored to the student\'s needs.' },
                { role: 'user', content: `${task} for the topic: "${topic}". Use a student-friendly tone, be specific with recommendations, and make it actionable.` }
            ],
            1200
        );

        return {
            success: true,
            recommendation: content,
            topic,
            type,
            generatedAt: new Date(),
        };
    } catch (error) {
        throw new Error(`Failed to generate recommendations: ${error.message}`);
    }
}

/**
 * Transcribe audio using Whisper
 */
async function transcribeAudio(audioPath) {
    const fs = require('fs');

    try {
        const { openai: openaiClient } = getClients();

        const audioStream = fs.createReadStream(audioPath);
        const transcription = await openaiClient.audio.transcriptions.create({
            file: audioStream,
            model: 'whisper-1',
        });

        return {
            success: true,
            text: transcription.text,
            transcribedAt: new Date(),
        };
    } catch (error) {
        throw new Error(`Failed to transcribe audio: ${error.message}`);
    }
}

/**
 * Generate text-to-speech audio
 */
async function generateSpeech(text, voice = 'alloy') {
    try {
        const { openai: openaiClient } = getClients();

        const mp3 = await openaiClient.audio.speech.create({
            model: 'tts-1',
            voice: voice, // alloy, echo, fable, onyx, nova, shimmer
            input: text,
        });

        const buffer = Buffer.from(await mp3.arrayBuffer());

        return {
            success: true,
            audio: buffer,
            format: 'audio/mpeg',
            generatedAt: new Date(),
        };
    } catch (error) {
        throw new Error(`Failed to generate speech: ${error.message}`);
    }
}

/**
 * Search and provide detailed answers
 */
async function searchAndAnswer(query) {
    try {
        const content = await chatCompletion(
            [
                { role: 'system', content: 'You are a knowledgeable educational search assistant. Provide accurate, comprehensive, and helpful answers suitable for students of all levels.' },
                { role: 'user', content: `Answer the following search query comprehensively: "${query}". Provide detailed, well-structured information with examples where relevant.` }
            ],
            1500
        );

        return {
            success: true,
            searchResult: content,
            query,
            answeredAt: new Date(),
        };
    } catch (error) {
        throw new Error(`Failed to search and answer: ${error.message}`);
    }
}

/**
 * Explain a concept in detail
 */
async function explainConcept(concept, context = '') {
    try {
        const prompt = context
            ? `Explain the concept of "${concept}" in the context of "${context}". Provide a comprehensive explanation with examples, applications, and related concepts.`
            : `Provide a comprehensive explanation of the concept: "${concept}". Include definitions, key points, examples, and related concepts.`;

        const content = await chatCompletion(
            [
                { role: 'system', content: 'You are an expert educator. Explain concepts clearly and thoroughly, using examples and analogies to aid understanding.' },
                { role: 'user', content: prompt }
            ],
            1300
        );

        return {
            success: true,
            explanation: content,
            concept,
            context,
            generatedAt: new Date(),
        };
    } catch (error) {
        throw new Error(`Failed to explain concept: ${error.message}`);
    }
}

module.exports = {
    initializeOpenAI,
    getClients,
    chatCompletion,
    generateQuiz,
    generateStudyNotes,
    answerQuestion,
    generateRecommendations,
    transcribeAudio,
    generateSpeech,
    searchAndAnswer,
    explainConcept,
};
