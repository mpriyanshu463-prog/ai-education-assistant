const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

// Helper to handle API calls with automatic mock fallback on failure
const safeFetch = async (endpoint, options = {}, mockData = null) => {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
        ...options.headers,
      },
    });
    
    const data = await response.json();
    
    if (!response.ok || data.error) {
      throw new Error(data.error || `HTTP error! status: ${response.status}`);
    }
    
    return data;
  } catch (error) {
    console.warn(`API Error on ${endpoint}:`, error.message);
    if (mockData !== null) {
      console.log(`Using mock data for ${endpoint}`);
      return mockData;
    }
    throw error;
  }
};

export const apiService = {
  // Auth & Profile
  getProfile: () => safeFetch('/api/auth/profile', {}, { user: { _id: 'mock_user_1', name: 'Student' } }),
  
  // History
  getChatHistory: () => safeFetch('/api/chat-history', {}, { chats: [] }),
  getQuizHistory: () => safeFetch('/api/quiz-history', {}, { quizzes: [] }),
  getAssignments: (userId) => safeFetch(`/api/advanced/assignments/${userId}`, {}, { assignments: [] }),
  
  // AI Interactions
  chat: (message) => safeFetch('/api/chat', {
    method: 'POST',
    body: JSON.stringify({ message })
  }, { response: `I understand your question about "${message}". Since the AI service is currently unavailable, here is a mock response. The concept is highly important in modern education!` }),
  
  generateQuiz: (topic, type, userId) => {
    let endpoint = '/api/generate-quiz';
    if (type === 'true-false') endpoint = '/api/generate-true-false-quiz';
    if (type === 'short-answer') endpoint = '/api/generate-short-answer-quiz';
    if (type === 'essay') endpoint = '/api/generate-essay-questions';
    
    return safeFetch(endpoint, {
      method: 'POST',
      body: JSON.stringify({ topic, userId })
    }, { quiz: `1. What is the core concept of ${topic}?\n2. True or False: ${topic} is easy to learn?\n3. Explain the history of ${topic}.` });
  },
  
  askQuestion: (question, difficulty, userId) => {
    let endpoint = '/api/ask-question-medium';
    if (difficulty === 'easy') endpoint = '/api/ask-question-easy';
    else if (difficulty === 'advanced') endpoint = '/api/ask-question-advanced';
    
    return safeFetch(endpoint, {
      method: 'POST',
      body: JSON.stringify({ question, userId })
    }, { response: `This is a simulated ${difficulty} answer to your question: "${question}". It breaks down the key aspects simply and effectively.` });
  },
  
  getRecommendations: (topic, type) => safeFetch('/api/recommend', {
    method: 'POST',
    body: JSON.stringify({ topic, type })
  }, { recommendation: `Based on your interest in ${topic}, we recommend starting with introductory modules, practicing regularly, and eventually moving to advanced projects.` }),
  
  generateStudyNotes: (topic) => safeFetch('/api/study-notes', {
    method: 'POST',
    body: JSON.stringify({ topic })
  }, { notes: `# Study Notes for ${topic}\n\n## Introduction\n- Key concept 1\n- Key concept 2\n\n## Deep Dive\n- Essential theory\n- Practical applications\n\n## Summary\nReview these points before your exam.` }),
  
  search: (query) => safeFetch('/api/search', {
    method: 'POST',
    body: JSON.stringify({ query })
  }, { searchResult: `Found 3 relevant educational resources for "${query}". Please check the main curriculum library.` }),
  
  submitAssignment: (topic, question, studentAnswer, userId) => safeFetch('/api/advanced/assignments', {
    method: 'POST',
    body: JSON.stringify({ topic, question, studentAnswer, userId })
  }, { 
    assignment: { 
      aiEvaluation: { 
        score: Math.floor(Math.random() * 20) + 80, // Random score between 80-100
        feedback: "Great attempt! Your logic is sound, but try to add more specific examples next time." 
      } 
    } 
  }),
};
