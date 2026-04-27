const askButton = document.getElementById('askButton');
const voiceButton = document.getElementById('voiceButton');
const voiceStatus = document.getElementById('voiceStatus');
const quizButton = document.getElementById('quizButton');
const recommendButton = document.getElementById('recommendButton');
const notesButton = document.getElementById('notesButton');
const questionInput = document.getElementById('questionInput');
const quizTopic = document.getElementById('quizTopic');
const recommendTopic = document.getElementById('recommendTopic');
const recommendType = document.getElementById('recommendType');
const notesTopic = document.getElementById('notesTopic');
const answerBox = document.getElementById('answerBox');
const quizBox = document.getElementById('quizBox');
const recommendBox = document.getElementById('recommendBox');
const notesBox = document.getElementById('notesBox');

// Use default hardcoded key
const DEFAULT_API_KEY = 'AIzaSyCuYbEddoFUPfer5-s8c6lltFXooAptYLc';

const callGemini = async (prompt) => {
    const apiKey = DEFAULT_API_KEY;
    if (!apiKey) return null;

    // Using gemini-2.5-flash as it is supported by the provided API key
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });

    if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error?.message || 'Gemini API Error');
    }
    const data = await response.json();
    return data.candidates[0].content.parts[0].text;
};

const API_BASE = 'http://localhost:5000';

const safeFetch = async (endpoint, body, mockData = null) => {
    try {
        const response = await fetch(`${API_BASE}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        const data = await response.json();
        if (!response.ok || data.error) throw new Error(data.error || 'Server Error');
        return data;
    } catch (error) {
        console.warn(`API Error on ${endpoint}:`, error.message);
        if (mockData) {
            console.log('Using mock data for', endpoint);
            return mockData;
        }
        return { error: error.message };
    }
};

// Make the top chips clickable
document.querySelectorAll('.chips span').forEach(chip => {
    chip.addEventListener('click', () => {
        const text = chip.textContent.trim();
        // Visual feedback
        chip.style.transform = 'scale(0.95)';
        setTimeout(() => chip.style.transform = 'none', 150);

        if (['Courses', 'Projects', 'Doubts', 'AI Tutor'].includes(text)) {
            const typeMap = { 'Courses': 'courses', 'Projects': 'projects', 'Doubts': 'doubts', 'AI Tutor': 'tutor' };
            recommendType.value = typeMap[text];
            recommendTopic.placeholder = `Enter topic for ${text.toLowerCase()}...`;
            recommendTopic.focus();
            recommendTopic.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else if (text === 'Study Notes') {
            notesTopic.focus();
            notesTopic.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    });
});


askButton.addEventListener('click', async () => {
    const question = questionInput.value.trim();
    if (!question) {
        answerBox.textContent = 'Please type a question first.';
        return;
    }

    answerBox.textContent = 'Thinking...';

    try {
        const geminiAnswer = await callGemini(`You are a helpful AI Tutor. Answer this educational question clearly and concisely: ${question}`);
        if (geminiAnswer) {
            answerBox.textContent = geminiAnswer;
            return;
        }

        const mockResponse = { response: `This is a simulated AI response to: "${question}". (Paste a Google Gemini API Key above for real AI answers!)` };
        const data = await safeFetch('/api/chat', { message: question }, mockResponse);
        answerBox.textContent = data.response || data.error || 'No response returned.';
    } catch (error) {
        answerBox.textContent = `Error: ${error.message}`;
    }
});

quizButton.addEventListener('click', async () => {
    const topic = quizTopic.value.trim();
    if (!topic) {
        quizBox.textContent = 'Please enter a topic for the quiz.';
        return;
    }

    quizBox.textContent = 'Generating quiz...';

    try {
        const geminiAnswer = await callGemini(`Generate a short 5-question quiz about the educational topic: ${topic}. Include the answers clearly at the end.`);
        if (geminiAnswer) {
            quizBox.textContent = geminiAnswer;
            return;
        }

        const mockQuiz = { quiz: `1. What is the main idea behind ${topic}?\n2. True or False: ${topic} is an advanced subject.\n3. List 3 key features of ${topic}.\n(Paste an API key above for real generated quizzes!)` };
        const data = await safeFetch('/api/generate-quiz', { topic, numQuestions: 5 }, mockQuiz);
        quizBox.textContent = data.quiz || data.error || 'No quiz returned.';
    } catch (error) {
        quizBox.textContent = `Error: ${error.message}`;
    }
});

recommendButton.addEventListener('click', async () => {
    const topic = recommendTopic.value.trim();
    const type = recommendType.value;
    if (!topic) {
        recommendBox.textContent = 'Enter a topic or subject to get guidance.';
        return;
    }

    recommendBox.textContent = 'Generating guidance...';

    try {
        const geminiAnswer = await callGemini(`I am interested in ${topic}. Provide a short educational guidance or recommendation of type: ${type}. Keep it encouraging and structured.`);
        if (geminiAnswer) {
            recommendBox.textContent = geminiAnswer;
            return;
        }

        const mockRec = { recommendation: `Based on your interest in ${topic}, here is your personalized ${type} recommendation: Start with the basics and progressively build small projects! (Paste an API key above for real recommendations!)` };
        const data = await safeFetch('/api/recommend', { topic, type }, mockRec);
        recommendBox.textContent = data.recommendation || data.error || 'No guidance returned.';
    } catch (error) {
        recommendBox.textContent = `Error: ${error.message}`;
    }
});

notesButton.addEventListener('click', async () => {
    const topic = notesTopic.value.trim();
    if (!topic) {
        notesBox.textContent = 'Please enter a topic for study notes.';
        return;
    }

    notesBox.textContent = 'Generating study notes...';

    try {
        const geminiAnswer = await callGemini(`Generate structured, easy-to-read study notes for the topic: ${topic}. Use markdown style bullet points and bold text for emphasis.`);
        if (geminiAnswer) {
            notesBox.textContent = geminiAnswer;
            return;
        }

        const mockNotes = { notes: `# Study Notes for ${topic}\n\n- Definition: The fundamental concept behind ${topic}.\n- Key Rules: Always remember to practice daily.\n- Summary: ${topic} is essential for your educational journey.\n(Paste an API key above for real notes!)` };
        const data = await safeFetch('/api/study-notes', { topic }, mockNotes);
        notesBox.textContent = data.notes || data.error || 'No notes returned.';
    } catch (error) {
        notesBox.textContent = `Error: ${error.message}`;
    }
});

// Speech Recognition functionality
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    let isRecording = false;

    voiceButton.addEventListener('click', () => {
        if (isRecording) {
            recognition.stop();
            return;
        }
        recognition.start();
    });

    recognition.onstart = () => {
        isRecording = true;
        voiceButton.textContent = '🛑 Stop Recording';
        voiceButton.style.backgroundColor = '#ef4444';
        voiceStatus.textContent = 'Listening to your question...';
        voiceStatus.style.color = '#10b981';
    };

    recognition.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
                finalTranscript += event.results[i][0].transcript;
            } else {
                interimTranscript += event.results[i][0].transcript;
            }
        }

        if (finalTranscript) {
            questionInput.value = finalTranscript;
            voiceStatus.textContent = `Heard: "${finalTranscript}"`;
        } else if (interimTranscript) {
            voiceStatus.textContent = `Hearing: "${interimTranscript}"...`;
        }
    };

    recognition.onend = () => {
        isRecording = false;
        voiceButton.textContent = '🎤 Use Voice Assistant';
        voiceButton.style.backgroundColor = '#f43f5e';
        if (questionInput.value.trim() && voiceStatus.textContent.startsWith('Heard:')) {
            voiceStatus.textContent += ' - Asking AI...';
            askButton.click(); // Auto submit
        } else if (!voiceStatus.textContent.startsWith('Error:')) {
            voiceStatus.textContent = '';
        }
    };

    recognition.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        voiceStatus.textContent = `Error: ${event.error}. Please check microphone permissions.`;
        voiceStatus.style.color = '#ef4444';
        isRecording = false;
        voiceButton.textContent = '🎤 Use Voice Assistant';
        voiceButton.style.backgroundColor = '#f43f5e';
    };
} else {
    voiceButton.style.display = 'none';
    if (voiceStatus) {
        voiceStatus.textContent = 'Speech recognition is not supported in this browser. Try Chrome/Edge.';
        voiceStatus.style.color = '#ef4444';
    }
}

