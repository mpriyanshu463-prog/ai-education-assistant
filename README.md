# AI-Powered Learning Assistant - MERN Stack

A comprehensive full-stack AI-powered learning assistant built with the MERN stack (MongoDB, Express.js, React, Node.js) that provides personalized educational support through AI-driven features.

## 🚀 Features

### Core AI Features
- **Intelligent Chat**: Ask questions and get AI-powered responses
- **Quiz Generation**: Create multiple types of quizzes (Multiple Choice, True/False, Short Answer, Essay)
- **Question Answering**: Get answers at different difficulty levels (Easy, Medium, Advanced)
- **Course Recommendations**: Get personalized learning path suggestions
- **Study Notes Generation**: AI-generated comprehensive study materials
- **Educational Search**: Search through educational content and resources

### User Management & Authentication
- **User Registration/Login**: Secure authentication with JWT tokens
- **User Profiles**: Personalized profiles with learning goals and preferences
- **Progress Tracking**: Monitor learning progress across subjects and topics
- **Achievement System**: Unlock achievements and track milestones
- **Learning Analytics**: Dashboard with statistics and insights

### Advanced Features
- **Voice Input/Output**: Speech recognition and text-to-speech capabilities
- **Learning Materials**: Share and access educational content
- **Progress Goals**: Set and track daily/weekly learning objectives
- **History Tracking**: Maintain chat and quiz history
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## 🛠️ Tech Stack

### Frontend
- **React 19** - Modern React with hooks and functional components
- **Vite** - Fast build tool and development server
- **CSS3** - Custom styling with modern design patterns
- **Speech Recognition API** - Voice input capabilities
- **Web Speech API** - Text-to-speech functionality

### Backend
- **Node.js** - JavaScript runtime for the server
- **Express.js** - Web framework for API development
- **MongoDB** - NoSQL database for data storage
- **Mongoose** - MongoDB object modeling
- **JWT** - JSON Web Tokens for authentication
- **bcryptjs** - Password hashing
- **OpenAI API** - AI-powered responses and content generation
- **LangChain** - Framework for building AI applications

### Database Models
- **User**: Authentication, profiles, preferences, and statistics
- **Chat**: Conversation history and AI responses
- **Quiz**: Generated quizzes and user attempts
- **LearningMaterial**: Educational content and resources
- **Progress**: Learning progress tracking and achievements

## 📁 Project Structure

```
AI Assistant For Education/
├── backend/                          # Node.js/Express backend
│   ├── middleware/
│   │   └── auth.js                   # Authentication middleware
│   ├── models/                       # MongoDB models
│   │   ├── User.js                   # User model
│   │   ├── Chat.js                   # Chat model
│   │   ├── Quiz.js                   # Quiz model
│   │   ├── LearningMaterial.js       # Learning materials model
│   │   └── Progress.js               # Progress tracking model
│   ├── routes/                       # API routes
│   │   ├── auth.js                   # Authentication routes
│   │   ├── materials.js              # Learning materials routes
│   │   └── progress.js               # Progress tracking routes
│   ├── server.js                     # Main server file
│   ├── package.json                  # Backend dependencies
│   └── .env                          # Environment variables
├── frontend/                         # React frontend
│   ├── src/
│   │   ├── components/               # React components
│   │   │   ├── Auth.jsx              # Authentication component
│   │   │   └── Dashboard.jsx         # User dashboard
│   │   ├── App.jsx                   # Main App component
│   │   ├── App.css                   # Component styles
│   │   └── main.jsx                  # App entry point
│   ├── styles.css                    # Global styles
│   ├── index.html                    # HTML template
│   └── package.json                  # Frontend dependencies
├── src/                              # Python backend (legacy)
└── # AI-Powered Learning Assistant - MERN Stack

A comprehensive full-stack AI-powered learning assistant built with the MERN stack (MongoDB, Express.js, React, Node.js) that provides personalized educational support through AI-driven features.

## 🚀 Features

### Core AI Features
- **Intelligent Chat**: Ask questions and get AI-powered responses
- **Quiz Generation**: Create multiple types of quizzes (Multiple Choice, True/False, Short Answer, Essay)
- **Question Answering**: Get answers at different difficulty levels (Easy, Medium, Advanced)
- **Course Recommendations**: Get personalized learning path suggestions
- **Study Notes Generation**: AI-generated comprehensive study materials
- **Educational Search**: Search through educational content and resources

### User Management & Authentication
- **User Registration/Login**: Secure authentication with JWT tokens
- **User Profiles**: Personalized profiles with learning goals and preferences
- **Progress Tracking**: Monitor learning progress across subjects and topics
- **Achievement System**: Unlock achievements and track milestones
- **Learning Analytics**: Dashboard with statistics and insights

### Advanced Features
- **Voice Input/Output**: Speech recognition and text-to-speech capabilities
- **Learning Materials**: Share and access educational content
- **Progress Goals**: Set and track daily/weekly learning objectives
- **History Tracking**: Maintain chat and quiz history
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## 🛠️ Tech Stack

### Frontend
- **React 19** - Modern React with hooks and functional components
- **Vite** - Fast build tool and development server
- **CSS3** - Custom styling with modern design patterns
- **Speech Recognition API** - Voice input capabilities
- **Web Speech API** - Text-to-speech functionality

### Backend
- **Node.js** - JavaScript runtime for the server
- **Express.js** - Web framework for API development
- **MongoDB** - NoSQL database for data storage
- **Mongoose** - MongoDB object modeling
- **JWT** - JSON Web Tokens for authentication
- **bcryptjs** - Password hashing
- **OpenAI API** - AI-powered responses and content generation
- **LangChain** - Framework for building AI applications

### Database Models
- **User**: Authentication, profiles, preferences, and statistics
- **Chat**: Conversation history and AI responses
- **Quiz**: Generated quizzes and user attempts
- **LearningMaterial**: Educational content and resources
- **Progress**: Learning progress tracking and achievements

## 📁 Project Structure

```
AI Assistant For Education/
├── backend/                          # Node.js/Express backend
│   ├── middleware/
│   │   └── auth.js                   # Authentication middleware
│   ├── models/                       # MongoDB models
│   │   ├── User.js                   # User model
│   │   ├── Chat.js                   # Chat model
│   │   ├── Quiz.js                   # Quiz model
│   │   ├── LearningMaterial.js       # Learning materials model
│   │   └── Progress.js               # Progress tracking model
│   ├── routes/                       # API routes
│   │   ├── auth.js                   # Authentication routes
│   │   ├── materials.js              # Learning materials routes
│   │   └── progress.js               # Progress tracking routes
│   ├── server.js                     # Main server file
│   ├── package.json                  # Backend dependencies
│   └── .env                          # Environment variables
├── frontend/                         # React frontend
│   ├── src/
│   │   ├── components/               # React components
│   │   │   ├── Auth.jsx              # Authentication component
│   │   │   └── Dashboard.jsx         # User dashboard
│   │   ├── App.jsx                   # Main App component
│   │   ├── App.css                   # Component styles
│   │   └── main.jsx                  # App entry point
│   ├── styles.css                    # Global styles
│   ├── index.html                    # HTML template
│   └── package.json                  # Frontend dependencies
├── src/                              # Python backend (legacy)
└── README.md                         # Project documentation
```

## 🔧 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- OpenAI API key
- npm or yarn package manager

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Configuration:**
   Create a `.env` file in the backend directory:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/ai-education-app
   JWT_SECRET=your_jwt_secret_key_here
   OPENAI_API_KEY=your_openai_api_key_here
   FRONTEND_URL=http://localhost:5173
   ```

4. **Start MongoDB:**
   Make sure MongoDB is running on your system or update the MONGODB_URI to point to your cloud database.

5. **Start the backend server:**
   ```bash
   npm start
   ```

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Configuration:**
   Create a `.env` file in the frontend directory:
   ```env
   VITE_API_BASE_URL=http://localhost:5000
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

### Python Backend (Optional/Legacy)

If you want to use the Python backend instead:

1. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Run the Python server:**
   ```bash
   python src/main.py
   ```

## 🚀 Usage

### For Students
1. **Register/Login** to create your account
2. **Set Learning Goals** in your profile
3. **Ask Questions** using the chat interface
4. **Generate Quizzes** for practice
5. **Track Progress** on the dashboard
6. **Earn Achievements** as you learn

### For Teachers/Educators
1. **Create Learning Materials** to share with students
2. **Monitor Student Progress** through analytics
3. **Generate Custom Content** using AI features
4. **Access Advanced Features** with teacher privileges

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### AI Features
- `POST /api/chat` - General AI chat
- `POST /api/generate-quiz` - Generate quizzes
- `POST /api/recommend` - Get recommendations
- `POST /api/study-notes` - Generate study notes
- `POST /api/search` - Search educational content

### Learning Management
- `GET /api/materials` - Get learning materials
- `POST /api/materials` - Create learning material
- `GET /api/progress` - Get user progress
- `PUT /api/progress/:subject/:topic` - Update progress

### History & Analytics
- `GET /api/chat-history` - Get chat history
- `GET /api/quiz-history` - Get quiz history
- `GET /api/progress/stats/summary` - Get progress statistics

## 🎨 UI/UX Features

- **Dark Theme**: Modern dark interface for comfortable learning
- **Responsive Design**: Optimized for desktop, tablet, and mobile
- **Voice Integration**: Speech recognition and text-to-speech
- **Real-time Feedback**: Loading states and success/error messages
- **Accessibility**: Screen reader support and keyboard navigation
- **Progressive Enhancement**: Works without JavaScript for basic functionality

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcryptjs for secure password storage
- **Input Validation**: Comprehensive input sanitization
- **CORS Protection**: Cross-origin resource sharing controls
- **Rate Limiting**: API rate limiting to prevent abuse
- **Data Encryption**: Secure data transmission with HTTPS

## 📊 Learning Analytics

- **Progress Tracking**: Monitor completion across subjects
- **Time Analytics**: Track study time and session duration
- **Achievement System**: Gamified learning with badges and milestones
- **Performance Metrics**: Quiz scores and improvement tracking
- **Learning Streaks**: Daily/weekly learning streak counters

## 🔮 Future Enhancements

- **Real-time Collaboration**: Multi-user study sessions
- **Advanced AI Features**: Personalized learning paths
- **Mobile App**: React Native mobile application
- **Video Integration**: Video content and screen sharing
- **Offline Mode**: Download content for offline learning
- **Integration APIs**: Connect with LMS platforms
- **Advanced Analytics**: Machine learning-driven insights

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **OpenAI** for providing the AI capabilities
- **MongoDB** for the robust database solution
- **React** community for the excellent frontend framework
- **Node.js** community for the powerful backend runtime

## 📞 Support

For support, email support@ai-learning-assistant.com or join our Discord community.

---

**Happy Learning! 🎓**                         # Project documentation
```

## 🔧 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- OpenAI API key
- npm or yarn package manager

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Configuration:**
   Create a `.env` file in the backend directory:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/ai-education-app
   JWT_SECRET=your_jwt_secret_key_here
   OPENAI_API_KEY=your_openai_api_key_here
   FRONTEND_URL=http://localhost:5173
   ```

4. **Start MongoDB:**
   Make sure MongoDB is running on your system or update the MONGODB_URI to point to your cloud database.

5. **Start the backend server:**
   ```bash
   npm start
   ```

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Configuration:**
   Create a `.env` file in the frontend directory:
   ```env
   VITE_API_BASE_URL=http://localhost:5000
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

### Python Backend (Optional/Legacy)

If you want to use the Python backend instead:

1. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Run the Python server:**
   ```bash
   python src/main.py
   ```

## 🚀 Usage

### For Students
1. **Register/Login** to create your account
2. **Set Learning Goals** in your profile
3. **Ask Questions** using the chat interface
4. **Generate Quizzes** for practice
5. **Track Progress** on the dashboard
6. **Earn Achievements** as you learn

### For Teachers/Educators
1. **Create Learning Materials** to share with students
2. **Monitor Student Progress** through analytics
3. **Generate Custom Content** using AI features
4. **Access Advanced Features** with teacher privileges

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### AI Features
- `POST /api/chat` - General AI chat
- `POST /api/generate-quiz` - Generate quizzes
- `POST /api/recommend` - Get recommendations
- `POST /api/study-notes` - Generate study notes
- `POST /api/search` - Search educational content

### Learning Management
- `GET /api/materials` - Get learning materials
- `POST /api/materials` - Create learning material
- `GET /api/progress` - Get user progress
- `PUT /api/progress/:subject/:topic` - Update progress

### History & Analytics
- `GET /api/chat-history` - Get chat history
- `GET /api/quiz-history` - Get quiz history
- `GET /api/progress/stats/summary` - Get progress statistics

## 🎨 UI/UX Features

- **Dark Theme**: Modern dark interface for comfortable learning
- **Responsive Design**: Optimized for desktop, tablet, and mobile
- **Voice Integration**: Speech recognition and text-to-speech
- **Real-time Feedback**: Loading states and success/error messages
- **Accessibility**: Screen reader support and keyboard navigation
- **Progressive Enhancement**: Works without JavaScript for basic functionality

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcryptjs for secure password storage
- **Input Validation**: Comprehensive input sanitization
- **CORS Protection**: Cross-origin resource sharing controls
- **Rate Limiting**: API rate limiting to prevent abuse
- **Data Encryption**: Secure data transmission with HTTPS

## 📊 Learning Analytics

- **Progress Tracking**: Monitor completion across subjects
- **Time Analytics**: Track study time and session duration
- **Achievement System**: Gamified learning with badges and milestones
- **Performance Metrics**: Quiz scores and improvement tracking
- **Learning Streaks**: Daily/weekly learning streak counters

## 🔮 Future Enhancements

- **Real-time Collaboration**: Multi-user study sessions
- **Advanced AI Features**: Personalized learning paths
- **Mobile App**: React Native mobile application
- **Video Integration**: Video content and screen sharing
- **Offline Mode**: Download content for offline learning
- **Integration APIs**: Connect with LMS platforms
- **Advanced Analytics**: Machine learning-driven insights

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **OpenAI** for providing the AI capabilities
- **MongoDB** for the robust database solution
- **React** community for the excellent frontend framework
- **Node.js** community for the powerful backend runtime

## 📞 Support

For support, email support@ai-learning-assistant.com or join our Discord community.

---

**Happy Learning! 🎓**
   cp backend/.env.example backend/.env
   ```
   Then edit `backend/.env` and replace `your_openai_api_key_here` with your actual OpenAI API key.
7. Start the combined app: `npm start`
8. Open your browser and go to `http://localhost:5000`

### Development Setup (Separate Frontend/Backend)
1. **Backend Setup:**
   - Navigate to `backend/` directory
   - Install dependencies: `npm install`
   - Create `.env` file with your OpenAI API key
   - Start server: `npm start` (runs on port 5000)

2. **Frontend Setup:**
   - Navigate to `frontend/` directory
   - Install dependencies: `npm install`
   - Start development server: `npm run dev` (runs on port 5173)
   - Open `http://localhost:5173` in browser

### Python CLI Setup (Optional)
1. Install Python dependencies: `pip install -r requirements.txt`
2. Set environment variable: `export OPENAI_API_KEY=your_key_here`
3. Run: `python src/main.py`

## Usage

1. Open your browser and go to `http://localhost:5173`
2. Use the various sections to interact with the AI assistant:
   - **Chat**: Ask general educational questions
   - **Quiz**: Generate different types of quizzes (multiple-choice, true/false, short answer, essay)
   - **Ask Question**: Get explanations tailored to your knowledge level (easy, medium, advanced)
   - **Recommend**: Get suggestions for courses, projects, doubt clarification, or AI tutoring
   - **Study Notes**: Create concise study notes on subjects
   - **Search**: Find educational content
   - **Voice**: Use voice queries (requires microphone access)
   - **History**: View your past interactions

## API Endpoints

### Chat & Questions
- `POST /api/chat` - Send a message for AI response
- `POST /api/ask-question-easy` - Ask a question with easy difficulty explanation
- `POST /api/ask-question-medium` - Ask a question with medium difficulty explanation
- `POST /api/ask-question-advanced` - Ask a question with advanced difficulty explanation

### Quiz Generation
- `POST /api/generate-quiz` - Generate a multiple-choice quiz on a topic
- `POST /api/generate-true-false-quiz` - Generate true/false quiz questions
- `POST /api/generate-short-answer-quiz` - Generate short answer quiz questions
- `POST /api/generate-essay-questions` - Generate essay questions

### Other Features
- `POST /api/recommend` - Get recommendations (courses, projects, doubts, tutor)
- `POST /api/study-notes` - Generate study notes
- `POST /api/search` - Search educational content
- `POST /api/voice-assistant` - Voice query processing

### History
- `GET /api/chat-history?userId={id}` - Get user's chat history
- `GET /api/quiz-history?userId={id}` - Get user's quiz history

## Technologies

- **Frontend**: React, Vite, CSS
- **Backend**: Node.js, Express.js, MongoDB, Mongoose, OpenAI API, LangChain, Multer
- **AI**: OpenAI GPT-3.5-turbo, Whisper (speech-to-text), TTS (text-to-speech)
- **Database**: MongoDB for user data persistence
- **CLI**: Python, OpenAI API

## License

MIT#   a i - e d u c a t i o n - a s s i s t a n t  
 #   a i - e d u c a t i o n - a s s i s t a n t  
 