# AI Assistant for Education - Setup & Installation Guide

## Overview

This is a comprehensive AI-powered education assistant with dual backend architecture:
- **Node.js Backend**: Express server with OpenAI integration, WebSocket support, and database
- **Python Backend**: Flask API server providing complementary AI services
- **Frontend**: React/Vite application

## Prerequisites

- Node.js 16+ 
- Python 3.8+
- MongoDB (local or cloud)
- OpenAI API key: https://platform.openai.com/api-keys

## Installation Steps

### 1. Clone or Extract Project

```bash
cd "AI Assistant For Education"
```

### 2. Environment Configuration

Copy the example env file and add your API key:

```bash
cp .env.example .env
```

Edit `.env` and add your OpenAI API key:
```
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxx
MONGODB_URI=mongodb://localhost:27017/ai-education-app
```

### 3. Install Dependencies

#### Backend (Node.js)
```bash
cd backend
npm install
cd ..
```

#### Python Backend
```bash
pip install -r requirements.txt
```

#### Frontend
```bash
cd frontend
npm install
cd ..
```

### 4. Start MongoDB

If using local MongoDB:
```bash
mongod
```

If using MongoDB Atlas, ensure your connection string is in `.env`

### 5. Start the Servers

You have multiple options:

#### Option A: Run Each Server in Separate Terminal

**Terminal 1 - Node.js Backend:**
```bash
cd backend
npm start
```
(Runs on http://localhost:5000)

**Terminal 2 - Python Backend:**
```bash
python src/flask_app.py
```
(Runs on http://localhost:5001)

**Terminal 3 - Frontend:**
```bash
cd frontend
npm run dev
```
(Runs on http://localhost:5173)

#### Option B: Use VS Code Tasks

Open VS Code and use the Tasks feature (Ctrl+Shift+B) to run predefined build tasks.

## API Endpoints

### Node.js Backend (Port 5000)

#### Basic AI Features
- `POST /api/chat` - Chat with AI
- `POST /api/ask-question-easy` - Ask questions (easy level)
- `POST /api/ask-question-medium` - Ask questions (medium level)
- `POST /api/ask-question-advanced` - Ask questions (advanced level)
- `POST /api/generate-quiz` - Generate multiple-choice quiz
- `POST /api/generate-true-false-quiz` - Generate true/false quiz
- `POST /api/generate-short-answer-quiz` - Generate short answer quiz
- `POST /api/generate-essay-questions` - Generate essay questions
- `POST /api/study-notes` - Generate study notes
- `POST /api/recommend` - Get recommendations (courses, projects, resources, tutoring)
- `POST /api/search` - Search and get answers
- `POST /api/voice-assistant` - Voice input/output

#### History
- `GET /api/chat-history` - Get chat history
- `GET /api/quiz-history` - Get quiz history

#### Advanced Routes (Dual Backend)
- `POST /api/advanced/intelligent-chat` - Chat with fallback support
- `POST /api/advanced/dual-quiz` - Quiz generation with fallback
- `POST /api/advanced/evaluate-answer` - Evaluate student answers
- `POST /api/advanced/study-package` - Complete study materials (quiz + notes + recommendations)
- `POST /api/advanced/answer-at-level` - Multi-level question answering
- `GET /api/advanced/backend-status` - Check both backends status

### Python Backend (Port 5001)

#### Health & Status
- `GET /health` - Health check
- `GET /api/status` - API status

#### Chat & Questions
- `POST /api/chat` - Conversational chat
- `POST /api/ask-question` - Answer with difficulty level

#### Quiz & Assessment
- `POST /api/generate-quiz` - Generate quiz (supports multiple-choice, true-false, short-answer)
- `POST /api/evaluate-answer` - Evaluate student answers with feedback

#### Study Materials
- `POST /api/generate-study-notes` - Generate comprehensive study notes
- `POST /api/explain-concept` - Detailed concept explanations
- `POST /api/generate-summary` - Summarize content

#### Recommendations
- `POST /api/get-recommendations` - Get learning recommendations

## Example API Calls

### Generate a Quiz
```bash
curl -X POST http://localhost:5000/api/advanced/dual-quiz \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "Python Decorators",
    "numQuestions": 5,
    "quizType": "multiple-choice"
  }'
```

### Get Study Package (Quiz + Notes + Recommendations)
```bash
curl -X POST http://localhost:5000/api/advanced/study-package \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "Machine Learning Basics"
  }'
```

### Ask a Question
```bash
curl -X POST http://localhost:5000/api/advanced/answer-at-level \
  -H "Content-Type: application/json" \
  -d '{
    "question": "What is machine learning?",
    "difficulty": "medium"
  }'
```

### Check Backend Status
```bash
curl http://localhost:5000/api/advanced/backend-status
```

## Project Structure

```
AI Assistant For Education/
├── backend/                 # Node.js Express backend
│   ├── routes/             # API routes
│   ├── models/             # MongoDB models
│   ├── middleware/         # Express middleware
│   ├── utils/              # Utility modules
│   │   ├── openaiService.js       # OpenAI integration
│   │   └── pythonBackendClient.js # Python backend client
│   ├── server.js           # Main server file
│   ├── package.json
│   └── uploads/            # File uploads directory
├── src/                    # Python backend
│   ├── flask_app.py       # Flask API server
│   └── main.py            # Legacy Python CLI (optional)
├── frontend/              # React/Vite frontend
│   ├── src/
│   ├── package.json
│   └── vite.config.js
├── requirements.txt       # Python dependencies
├── .env.example          # Environment variables template
└── README.md
```

## Architecture Diagram

```
┌─────────────────────────────────────────┐
│         React/Vite Frontend             │
│      (http://localhost:5173)            │
└────────────┬────────────────────────────┘
             │
      ┌──────┴──────┐
      │             │
┌─────▼──────────────────┐    ┌─────────────────────┐
│  Node.js Backend       │    │  Python Backend     │
│  (Port 5000)           │    │  (Port 5001)        │
│  - Express.js          │◄──►│  - Flask            │
│  - OpenAI API          │    │  - OpenAI API       │
│  - MongoDB integration │    │  - Complementary AI │
│  - WebSocket support   │    │  - Analysis tools   │
└─────┬──────────────────┘    └─────────────────────┘
      │
      └─────────────────────────────────────┐
                                             │
                                    ┌────────▼─────────┐
                                    │   MongoDB        │
                                    │  (Database)      │
                                    └──────────────────┘
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `OPENAI_API_KEY` | Yes | Your OpenAI API key |
| `PORT` | No | Node.js server port (default: 5000) |
| `PYTHON_PORT` | No | Python server port (default: 5001) |
| `MONGODB_URI` | No | MongoDB connection string |
| `FRONTEND_URL` | No | Frontend URL for CORS |
| `NODE_ENV` | No | Environment (development/production) |
| `FLASK_DEBUG` | No | Flask debug mode (true/false) |

## Troubleshooting

### Python Backend Not Starting
```bash
# Check Python installation
python --version

# Verify virtual environment (if using one)
python -m venv venv
source venv/Scripts/activate  # Windows
source venv/bin/activate      # Mac/Linux

# Reinstall dependencies
pip install -r requirements.txt
```

### OpenAI API Key Issues
- Verify key is correctly set in `.env`
- Check key has not exceeded usage limits
- Ensure key has necessary permissions
- Visit https://platform.openai.com/api-keys to manage keys

### MongoDB Connection Issues
- Ensure MongoDB is running: `mongod`
- Check connection string in `.env`
- For MongoDB Atlas, whitelist your IP address

### CORS Errors
- Ensure `FRONTEND_URL` is correctly set in `.env`
- Check that all servers are running on expected ports
- Clear browser cache

### Port Already in Use
```bash
# Find process using port 5000 (Windows)
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Find process using port 5000 (Mac/Linux)
lsof -i :5000
kill -9 <PID>
```

## Features

### AI-Powered Learning
- **Intelligent Chatbot**: Conversational AI tutoring
- **Quiz Generation**: Multiple formats (multiple-choice, true-false, essay)
- **Study Notes**: Auto-generated comprehensive study materials
- **Concept Explanations**: Detailed breakdowns with examples
- **Learning Recommendations**: Personalized course and resource suggestions
- **Answer Evaluation**: Automated grading with feedback

### Multi-Level Learning
- **Easy Mode**: Simple explanations for beginners
- **Medium Mode**: Balanced technical content for intermediate learners
- **Advanced Mode**: Detailed expert-level explanations

### Voice Features
- **Voice Input**: Upload audio for transcription
- **Voice Output**: Text-to-speech responses

### Dual Backend Architecture
- **Redundancy**: Automatic fallback if one backend is unavailable
- **Load Distribution**: Spread AI workload across backends
- **Specialization**: Each backend optimized for specific tasks

## Getting Help

1. Check the troubleshooting section above
2. Verify all environment variables are set correctly
3. Ensure both backends are running: `GET /api/advanced/backend-status`
4. Check console logs for error messages
5. Verify MongoDB is running and accessible

## Next Steps

1. Configure your OpenAI API key
2. Start both backend servers
3. Launch the frontend
4. Test with sample API calls
5. Customize prompts and system messages as needed
6. Deploy to production when ready

## License

This project is provided as-is for educational purposes.
