import { useState, useRef, useEffect } from 'react'
import './App.css'
import Auth from './components/Auth'
import Dashboard from './components/Dashboard'
import { apiService } from './api'

function App() {
  const [message, setMessage] = useState('')
  const [response, setResponse] = useState('')
  const [quizTopic, setQuizTopic] = useState('')
  const [quizType, setQuizType] = useState('multiple-choice')
  const [quiz, setQuiz] = useState('')
  const [question, setQuestion] = useState('')
  const [questionDifficulty, setQuestionDifficulty] = useState('medium')
  const [questionResponse, setQuestionResponse] = useState('')
  const [recommendTopic, setRecommendTopic] = useState('')
  const [recommendType, setRecommendType] = useState('courses')
  const [recommendation, setRecommendation] = useState('')
  const [studyTopic, setStudyTopic] = useState('')
  const [studyNotes, setStudyNotes] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResult, setSearchResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingStatus, setLoadingStatus] = useState('')
  const [voiceOutputEnabled, setVoiceOutputEnabled] = useState(true)
  const [speechRecognitionSupported, setSpeechRecognitionSupported] = useState(false)
  const [speechRecognitionActive, setSpeechRecognitionActive] = useState(false)
  const [speechTranscript, setSpeechTranscript] = useState('')
  const [banner, setBanner] = useState(null)
  const [bannerExiting, setBannerExiting] = useState(false)
  const bannerTimeoutRef = useRef(null)
  const recognitionRef = useRef(null)
  const recognitionTargetRef = useRef('chat')
  const [audioResponse, setAudioResponse] = useState(null)
  const [chatHistory, setChatHistory] = useState([])
  const [quizHistory, setQuizHistory] = useState([])
  const [assignments, setAssignments] = useState([])
  const [assignmentTopic, setAssignmentTopic] = useState('')
  const [assignmentQuestion, setAssignmentQuestion] = useState('')
  const [studentAnswer, setStudentAnswer] = useState('')
  const [assignmentResult, setAssignmentResult] = useState(null)
  const [activeTab, setActiveTab] = useState('chat')
  const audioRef = useRef(null)
  const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'

  // Authentication state
  const [user, setUser] = useState(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [authLoading, setAuthLoading] = useState(true)
  const [showAuth, setShowAuth] = useState(false)

  const api = (path) => `${API_BASE}${path}`
  const userId = user ? user._id : (localStorage.getItem('userId') || 'user_' + Date.now())

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token')
    return token ? { 'Authorization': `Bearer ${token}` } : {}
  }

  useEffect(() => {
    checkAuthStatus()
    initializeSpeechRecognition()
  }, [])

  const checkAuthStatus = async () => {
    const token = localStorage.getItem('token')
    const savedUser = localStorage.getItem('user')

    if (token && savedUser) {
      try {
        const userData = await apiService.getProfile();
        setUser(userData.user)
        setIsAuthenticated(true)
        setVoiceOutputEnabled(userData.user.preferences?.voiceEnabled ?? true)
      } catch (error) {
        console.error('Auth check failed:', error)
        localStorage.removeItem('token')
        localStorage.removeItem('user')
      }
    }

    setAuthLoading(false)
  }

  const initializeSpeechRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition()
      recognitionRef.current.continuous = false
      recognitionRef.current.interimResults = false
      recognitionRef.current.lang = 'en-US'
      recognitionRef.current.onstart = () => setSpeechRecognitionActive(true)
      recognitionRef.current.onend = () => setSpeechRecognitionActive(false)
      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript
        setSpeechTranscript(transcript)

        // Auto-fill based on current tab
        switch (recognitionTargetRef.current) {
          case 'chat':
            setMessage(transcript)
            break
          case 'question':
            setQuestion(transcript)
            break
          default:
            break
        }
      }
      setSpeechRecognitionSupported(true)
    }
  }

  useEffect(() => {

    const parseQuizCards = (rawQuiz) => {
      if (!rawQuiz) return []
      return rawQuiz
        .split(/(?=(?:Question|Essay Question|True\/False|Short Answer)\s*\d+:)/gi)
        .map((chunk) => chunk.trim())
        .filter(Boolean)
    }

    const hideBanner = (skipAnimation = false) => {
      if (bannerTimeoutRef.current) {
        clearTimeout(bannerTimeoutRef.current)
        bannerTimeoutRef.current = null
      }
      if (skipAnimation) {
        setBanner(null)
        setBannerExiting(false)
        return
      }
      setBannerExiting(true)
      setTimeout(() => {
        setBanner(null)
        setBannerExiting(false)
      }, 250)
    }

    // Authentication functions
    const handleAuthSuccess = (userData) => {
      setUser(userData)
      setIsAuthenticated(true)
      setShowAuth(false)
      fetchHistory()
    }

    const handleLogout = () => {
      setUser(null)
      setIsAuthenticated(false)
      setShowAuth(true)
      // Clear all data
      setChatHistory([])
      setQuizHistory([])
      setMessage('')
      setResponse('')
      setQuiz('')
      setQuestionResponse('')
      setRecommendation('')
      setStudyNotes('')
      setSearchResult('')
    }

    const fetchHistory = async () => {
      try {
        const token = localStorage.getItem('token')
        const headers = token ? { 'Authorization': `Bearer ${token}` } : {}

        const [chatData, quizData, assignData] = await Promise.all([
          apiService.getChatHistory(),
          apiService.getQuizHistory(),
          apiService.getAssignments(userId)
        ])

        setChatHistory(chatData.chats || [])
        setQuizHistory(quizData.quizzes || [])
        setAssignments(assignData.assignments || [])
      } catch (error) {
        console.error('Error fetching history:', error)
      }
    }

    const displayBanner = (type, message) => {
      setBanner({ type, message })
      setBannerExiting(false)
      bannerTimeoutRef.current = setTimeout(() => {
        hideBanner()
      }, 4500)
    }

    const speakText = (text) => {
      if (!voiceOutputEnabled || !text || !window.speechSynthesis) return
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = 'en-US'
      utterance.rate = 1
      window.speechSynthesis.cancel()
      window.speechSynthesis.speak(utterance)
    }

    const startSpeechRecognition = (target) => {
      if (!recognitionRef.current || speechRecognitionActive) return
      recognitionTargetRef.current = target
      setSpeechTranscript('')
      recognitionRef.current.start()
    }

    const showBanner = (type, message) => {
      if (banner) {
        hideBanner(true)
        setTimeout(() => displayBanner(type, message), 280)
      } else {
        displayBanner(type, message)
      }
    }

    const sendMessage = async () => {
      if (!message) return
      setLoading(true)
      setLoadingStatus('Sending your chat question...')
      try {
        const data = await apiService.chat(message)
        setResponse(data.response)
        if (voiceOutputEnabled) speakText(data.response)
        fetchHistory()
        showBanner('success', 'Chat message sent successfully')
      } catch (error) {
        setResponse('Error: ' + error.message)
        showBanner('error', error.message)
      } finally {
        setLoading(false)
        setLoadingStatus('')
      }
    }

    const generateQuiz = async () => {
      if (!quizTopic) return
      setLoading(true)
      setLoadingStatus('Generating quiz...')
      try {
        const data = await apiService.generateQuiz(quizTopic, quizType, userId)
        setQuiz(data.quiz)
        fetchHistory()
        showBanner('success', 'Quiz generated successfully')
      } catch (error) {
        setQuiz('Error: ' + error.message)
        showBanner('error', error.message)
      } finally {
        setLoading(false)
        setLoadingStatus('')
      }
    }

    const askQuestion = async () => {
      if (!question) return
      setLoading(true)
      setLoadingStatus('Getting a tailored answer...')
      try {
        const data = await apiService.askQuestion(question, questionDifficulty, userId)
        setQuestionResponse(data.response)
        if (voiceOutputEnabled) speakText(data.response)
        fetchHistory()
        showBanner('success', 'Answer generated successfully')
      } catch (error) {
        setQuestionResponse('Error: ' + error.message)
        showBanner('error', error.message)
      } finally {
        setLoading(false)
        setLoadingStatus('')
      }
    }

    const getRecommendation = async () => {
      if (!recommendTopic) return
      setLoading(true)
      setLoadingStatus('Fetching recommendations...')
      try {
        const data = await apiService.getRecommendations(recommendTopic, recommendType)
        setRecommendation(data.recommendation)
        if (voiceOutputEnabled) speakText(data.recommendation)
        showBanner('success', 'Recommendations loaded successfully')
      } catch (error) {
        setRecommendation('Error: ' + error.message)
        showBanner('error', error.message)
      } finally {
        setLoading(false)
        setLoadingStatus('')
      }
    }

    const generateStudyNotes = async () => {
      if (!studyTopic) return
      setLoading(true)
      setLoadingStatus('Creating study notes...')
      try {
        const data = await apiService.generateStudyNotes(studyTopic)
        setStudyNotes(data.notes)
        if (voiceOutputEnabled) speakText(data.notes)
        showBanner('success', 'Study notes generated successfully')
      } catch (error) {
        setStudyNotes('Error: ' + error.message)
        showBanner('error', error.message)
      } finally {
        setLoading(false)
        setLoadingStatus('')
      }
    }

    const performSearch = async () => {
      if (!searchQuery) return
      setLoading(true)
      setLoadingStatus('Searching content...')
      try {
        const data = await apiService.search(searchQuery)
        setSearchResult(data.searchResult)
        if (voiceOutputEnabled) speakText(data.searchResult)
        showBanner('success', 'Search completed successfully')
      } catch (error) {
        setSearchResult('Error: ' + error.message)
        showBanner('error', error.message)
      } finally {
        setLoading(false)
        setLoadingStatus('')
      }
    }

    const handleVoiceQuery = async (audioBlob) => {
      setLoading(true)
      setLoadingStatus('Processing voice query...')
      const formData = new FormData()
      formData.append('audio', audioBlob, 'voice-query.wav')
      try {
        const res = await fetch(api('/api/voice-assistant'), {
          method: 'POST',
          body: formData
        })
        if (res.ok) {
          const audioBlobRes = await res.blob()
          const audioUrl = URL.createObjectURL(audioBlobRes)
          setAudioResponse(audioUrl)
          if (audioRef.current) {
            audioRef.current.play()
          }
        } else {
          const error = await res.json()
          alert('Error: ' + error.error)
        }
      } catch (error) {
        showBanner('error', error.message)
        alert('Error: ' + error.message)
      } finally {
        setLoading(false)
        setLoadingStatus('')
      }
    }

    const startRecording = () => {
      navigator.mediaDevices.getUserMedia({ audio: true })
        .then(stream => {
          const mediaRecorder = new MediaRecorder(stream)
          const audioChunks = []
          mediaRecorder.ondataavailable = event => {
            audioChunks.push(event.data)
          }
          mediaRecorder.onstop = () => {
            const audioBlob = new Blob(audioChunks, { type: 'audio/wav' })
            handleVoiceQuery(audioBlob)
          }
          mediaRecorder.start()
          setTimeout(() => {
            mediaRecorder.stop()
          }, 5000)
        })
        .catch(error => {
          alert('Error accessing microphone: ' + error.message)
        })
    }

    const submitAssignment = async () => {
      if (!assignmentTopic || !assignmentQuestion || !studentAnswer) return
      setLoading(true)
      setLoadingStatus('Evaluating your assignment using AI...')
      try {
        const data = await apiService.submitAssignment(assignmentTopic, assignmentQuestion, studentAnswer, userId)
        setAssignmentResult(data.assignment)
        fetchHistory()
        showBanner('success', 'Assignment evaluated successfully')
      } catch (error) {
        setAssignmentResult({ error: error.message })
        showBanner('error', error.message)
      } finally {
        setLoading(false)
        setLoadingStatus('')
      }
    }

    const quizCards = parseQuizCards(quiz)

    if (authLoading) {
      return (
        <div className="app loading">
          <div className="loading-spinner"></div>
          <p>Loading...</p>
        </div>
      )
    }

    if (!isAuthenticated) {
      return <Auth onAuthSuccess={handleAuthSuccess} />
    }

    return (
      <div className="app">
        <div className="app-header">
          <div className="header-content">
            <h1>AI Smart Assistant for Education</h1>
            <div className="user-controls">
              <button onClick={() => setActiveTab('dashboard')} className="dashboard-button">
                Dashboard
              </button>
              <button onClick={handleLogout} className="logout-button">
                Logout
              </button>
            </div>
          </div>
          <div className="voice-toggle">
            <label>
              <input
                type="checkbox"
                checked={voiceOutputEnabled}
                onChange={() => setVoiceOutputEnabled(!voiceOutputEnabled)}
              />
              Speak AI responses aloud
            </label>
            <span className={`speech-status ${speechRecognitionSupported ? 'supported' : 'unsupported'}`}>
              {speechRecognitionSupported ? 'Speech recognition available' : 'Speech recognition unavailable'}
            </span>
          </div>
        </div>

        {banner && (
          <div className={`banner ${banner.type} ${bannerExiting ? 'banner-exit' : 'banner-enter'}`}>
            <span>{banner.message}</span>
            <button className="banner-close" onClick={() => hideBanner()} aria-label="Dismiss banner">×</button>
          </div>
        )}

        {activeTab === 'dashboard' ? (
          <Dashboard user={user} onLogout={handleLogout} />
        ) : (
          <>
            <div className="tabs">
              <button className={activeTab === 'chat' ? 'active' : ''} onClick={() => setActiveTab('chat')}>Chat</button>
              <button className={activeTab === 'quiz' ? 'active' : ''} onClick={() => setActiveTab('quiz')}>Quiz</button>
              <button className={activeTab === 'question' ? 'active' : ''} onClick={() => setActiveTab('question')}>Ask Question</button>
              <button className={activeTab === 'recommend' ? 'active' : ''} onClick={() => setActiveTab('recommend')}>Recommend</button>
              <button className={activeTab === 'study' ? 'active' : ''} onClick={() => setActiveTab('study')}>Study Notes</button>
              <button className={activeTab === 'search' ? 'active' : ''} onClick={() => setActiveTab('search')}>Search</button>
              <button className={activeTab === 'voice' ? 'active' : ''} onClick={() => setActiveTab('voice')}>Voice</button>
              <button className={activeTab === 'assignments' ? 'active' : ''} onClick={() => setActiveTab('assignments')}>Assignments</button>
              <button className={activeTab === 'history' ? 'active' : ''} onClick={() => setActiveTab('history')}>History</button>
            </div>
            <div className="section">
              <h2>Ask a Question</h2>
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Enter your educational question"
              />
              <button onClick={sendMessage} disabled={loading}>
                {loading ? 'Sending...' : 'Send'}
              </button>
              {speechRecognitionSupported && (
                <button
                  onClick={() => startSpeechRecognition('chat')}
                  disabled={speechRecognitionActive || loading}
                  className="secondary-button"
                >
                  {speechRecognitionActive ? 'Listening...' : 'Dictate Question'}
                </button>
              )}
              {speechTranscript && <div className="speech-transcript">Transcript: {speechTranscript}</div>}
              {loading && loadingStatus && <div className="loading-indicator">{loadingStatus}</div>}
              {response && (
                <div className="response-card">
                  <strong>AI Response:</strong>
                  <p>{response}</p>
                </div>
              )}
            </div>
    )}

            {activeTab === 'quiz' && (
              <div className="section">
                <h2>Generate Quiz</h2>
                <input
                  type="text"
                  value={quizTopic}
                  onChange={(e) => setQuizTopic(e.target.value)}
                  placeholder="Enter quiz topic"
                />
                <select value={quizType} onChange={(e) => setQuizType(e.target.value)}>
                  <option value="multiple-choice">Multiple Choice</option>
                  <option value="true-false">True/False</option>
                  <option value="short-answer">Short Answer</option>
                  <option value="essay">Essay Questions</option>
                </select>
                <button onClick={generateQuiz} disabled={loading}>
                  {loading ? 'Generating...' : 'Generate Quiz'}
                </button>
                {loading && loadingStatus && <div className="loading-indicator">{loadingStatus}</div>}
                {quiz && (
                  <div className="quiz-cards">
                    {quizCards.map((card, index) => (
                      <div className="quiz-card" key={index}>
                        <pre>{card}</pre>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'question' && (
              <div className="section">
                <h2>Ask a Question</h2>
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Enter your educational question"
                />
                <select value={questionDifficulty} onChange={(e) => setQuestionDifficulty(e.target.value)}>
                  <option value="easy">Easy (Beginner)</option>
                  <option value="medium">Medium (Intermediate)</option>
                  <option value="advanced">Advanced (Expert)</option>
                </select>
                <button onClick={askQuestion} disabled={loading}>
                  {loading ? 'Asking...' : 'Ask Question'}
                </button>
                {speechRecognitionSupported && (
                  <button
                    onClick={() => startSpeechRecognition('question')}
                    disabled={speechRecognitionActive || loading}
                    className="secondary-button"
                  >
                    {speechRecognitionActive ? 'Listening...' : 'Dictate Question'}
                  </button>
                )}
                {speechTranscript && <div className="speech-transcript">Transcript: {speechTranscript}</div>}
                {loading && loadingStatus && <div className="loading-indicator">{loadingStatus}</div>}
                {questionResponse && (
                  <div className="response-card">
                    <strong>{questionDifficulty.charAt(0).toUpperCase() + questionDifficulty.slice(1)} Answer:</strong>
                    <p>{questionResponse}</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'recommend' && (
              <div className="section">
                <h2>Get Recommendations</h2>
                <input
                  type="text"
                  value={recommendTopic}
                  onChange={(e) => setRecommendTopic(e.target.value)}
                  placeholder="Enter topic"
                />
                <select value={recommendType} onChange={(e) => setRecommendType(e.target.value)}>
                  <option value="courses">Courses</option>
                  <option value="projects">Projects</option>
                  <option value="doubts">Clear Doubts</option>
                  <option value="tutor">AI Tutor</option>
                </select>
                <button onClick={getRecommendation} disabled={loading}>
                  {loading ? 'Getting...' : 'Get Recommendation'}
                </button>
                {loading && loadingStatus && <div className="loading-indicator">{loadingStatus}</div>}
                {recommendation && (
                  <div className="response-card">
                    <p>{recommendation}</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'study' && (
              <div className="section">
                <h2>Generate Study Notes</h2>
                <input
                  type="text"
                  value={studyTopic}
                  onChange={(e) => setStudyTopic(e.target.value)}
                  placeholder="Enter topic for study notes"
                />
                <button onClick={generateStudyNotes} disabled={loading}>
                  {loading ? 'Generating...' : 'Generate Notes'}
                </button>
                {loading && loadingStatus && <div className="loading-indicator">{loadingStatus}</div>}
                {studyNotes && (
                  <div className="response-card">
                    <pre>{studyNotes}</pre>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'search' && (
              <div className="section">
                <h2>Search Educational Content</h2>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Enter search query"
                />
                <button onClick={performSearch} disabled={loading}>
                  {loading ? 'Searching...' : 'Search'}
                </button>
                {loading && loadingStatus && <div className="loading-indicator">{loadingStatus}</div>}
                {searchResult && (
                  <div className="response-card">
                    <p>{searchResult}</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'voice' && (
              <div className="section">
                <h2>Voice Assistant</h2>
                <button onClick={startRecording} disabled={loading}>
                  {loading ? 'Processing...' : 'Record Voice Query (5s)'}
                </button>
                {loading && loadingStatus && <div className="loading-indicator">{loadingStatus}</div>}
                {audioResponse && (
                  <audio ref={audioRef} controls>
                    <source src={audioResponse} type="audio/mpeg" />
                  </audio>
                )}
              </div>
            )}

            {activeTab === 'assignments' && (
              <div className="section">
                <h2>AI Assignment Evaluator</h2>
                <input
                  type="text"
                  value={assignmentTopic}
                  onChange={(e) => setAssignmentTopic(e.target.value)}
                  placeholder="Enter assignment topic (e.g., Biology)"
                />
                <input
                  type="text"
                  value={assignmentQuestion}
                  onChange={(e) => setAssignmentQuestion(e.target.value)}
                  placeholder="Enter the question"
                />
                <textarea
                  value={studentAnswer}
                  onChange={(e) => setStudentAnswer(e.target.value)}
                  placeholder="Write your answer here..."
                  rows="4"
                  style={{ width: '100%', marginBottom: '1rem', padding: '0.8rem', borderRadius: '4px', border: '1px solid #ccc' }}
                ></textarea>
                <button onClick={submitAssignment} disabled={loading}>
                  {loading ? 'Evaluating...' : 'Submit Answer'}
                </button>
                {loading && loadingStatus && <div className="loading-indicator">{loadingStatus}</div>}
                {assignmentResult && !assignmentResult.error && (
                  <div className="response-card">
                    <h3>Evaluation Results</h3>
                    <p><strong>Score:</strong> {assignmentResult.aiEvaluation?.score || 'N/A'}/100</p>
                    <p><strong>Feedback:</strong> {assignmentResult.aiEvaluation?.feedback}</p>
                  </div>
                )}
                {assignments.length > 0 && (
                  <div className="history-section" style={{marginTop: '2rem'}}>
                    <h3>Previous Evaluations</h3>
                    {assignments.map((assign, index) => (
                      <div key={index} className="history-item">
                        <p><strong>Q:</strong> {assign.question}</p>
                        <p><strong>Your Answer:</strong> {assign.studentAnswer}</p>
                        <p><strong>Score:</strong> {assign.aiEvaluation?.score}/100 | <strong>Feedback:</strong> {assign.aiEvaluation?.feedback}</p>
                        <small>{new Date(assign.createdAt).toLocaleString()}</small>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'history' && (
              <div className="section">
                <h2>Chat History</h2>
                {chatHistory.map((chat, index) => (
                  <div key={index} className="history-item">
                    <p><strong>Q:</strong> {chat.message}</p>
                    <p><strong>A:</strong> {chat.response}</p>
                    <small>{new Date(chat.timestamp).toLocaleString()}</small>
                  </div>
                ))}
                <h2>Quiz History</h2>
                {quizHistory.map((q, index) => (
                  <div key={index} className="history-item">
                    <p><strong>Topic:</strong> {q.topic}</p>
                    <pre>{q.quiz}</pre>
                    <small>{new Date(q.timestamp).toLocaleString()}</small>
                  </div>
                ))}
              </div>
            )}
          </div>
        )
}

        export default App
