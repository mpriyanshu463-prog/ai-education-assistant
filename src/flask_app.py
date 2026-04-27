#!/usr/bin/env python3
"""
AI Education Assistant - Python Flask API Server
Provides complementary AI services using OpenAI GPT models
"""

import os
import json
import logging
from datetime import datetime
from functools import wraps
from flask import Flask, request, jsonify
from flask_cors import CORS
from openai import OpenAI, APIError, RateLimitError

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Initialize Flask app
app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

# Initialize OpenAI client
client = None

def init_openai_client():
    """Initialize OpenAI client with API key"""
    global client
    api_key = os.getenv('OPENAI_API_KEY')
    
    if not api_key:
        logger.error('OPENAI_API_KEY environment variable is not set')
        raise ValueError('OPENAI_API_KEY is required')
    
    try:
        client = OpenAI(api_key=api_key)
        logger.info('✅ OpenAI client initialized successfully')
        return client
    except Exception as e:
        logger.error(f'❌ Failed to initialize OpenAI client: {str(e)}')
        raise

def require_api_key(f):
    """Decorator to require API key for endpoints"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        api_key = request.headers.get('X-API-Key') or request.headers.get('Authorization', '').replace('Bearer ', '')
        if not api_key:
            return jsonify({'error': 'API key required'}), 401
        return f(*args, **kwargs)
    return decorated_function

def handle_openai_error(f):
    """Decorator to handle OpenAI API errors"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        try:
            return f(*args, **kwargs)
        except RateLimitError:
            logger.warning('Rate limit hit')
            return jsonify({'error': 'Rate limit exceeded. Please try again later.'}), 429
        except APIError as e:
            logger.error(f'OpenAI API error: {str(e)}')
            return jsonify({'error': f'OpenAI API error: {str(e)}'}), 500
        except Exception as e:
            logger.error(f'Unexpected error: {str(e)}')
            return jsonify({'error': f'Error: {str(e)}'}), 500
    return decorated_function

# =====================
# Health & Status Endpoints
# =====================

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'AI Education Assistant - Python Backend',
        'timestamp': datetime.utcnow().isoformat()
    }), 200

@app.route('/api/status', methods=['GET'])
def api_status():
    """API status endpoint"""
    try:
        # Check if OpenAI client is initialized
        if client:
            return jsonify({
                'status': 'ready',
                'openai_configured': True,
                'timestamp': datetime.utcnow().isoformat()
            }), 200
        else:
            return jsonify({
                'status': 'not_ready',
                'openai_configured': False,
                'message': 'OpenAI client not initialized'
            }), 503
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

# =====================
# Chat & Question Endpoints
# =====================

@app.route('/api/chat', methods=['POST'])
@handle_openai_error
def chat_endpoint():
    """Chat endpoint for conversational interactions"""
    data = request.get_json()
    
    if not data or 'message' not in data:
        return jsonify({'error': 'Message is required'}), 400
    
    message = data.get('message')
    conversation_history = data.get('conversation_history', [])
    
    try:
        # Build messages list
        messages = [
            {'role': 'system', 'content': 'You are a helpful educational assistant for students. Provide accurate, clear, and helpful responses.'}
        ]
        messages.extend(conversation_history)
        messages.append({'role': 'user', 'content': message})
        
        # Call OpenAI API
        response = client.chat.completions.create(
            model='gpt-3.5-turbo',
            messages=messages,
            max_tokens=1000,
            temperature=0.7
        )
        
        assistant_message = response.choices[0].message.content
        
        return jsonify({
            'success': True,
            'response': assistant_message,
            'message': message,
            'timestamp': datetime.utcnow().isoformat()
        }), 200
    except Exception as e:
        raise

@app.route('/api/ask-question', methods=['POST'])
@handle_openai_error
def ask_question():
    """Answer questions with specified difficulty level"""
    data = request.get_json()
    
    if not data or 'question' not in data:
        return jsonify({'error': 'Question is required'}), 400
    
    question = data.get('question')
    difficulty = data.get('difficulty', 'medium')  # easy, medium, advanced
    
    # System prompts for different difficulty levels
    system_prompts = {
        'easy': 'You are a patient educator for beginners. Explain concepts in simple, easy-to-understand language with everyday examples. Avoid technical jargon.',
        'medium': 'You are an educational assistant for intermediate learners. Provide balanced explanations with some technical terms. Include practical examples and real-world applications.',
        'advanced': 'You are an advanced educational assistant for experts. Provide detailed, technical explanations with references to theories and research. Assume strong background knowledge.'
    }
    
    try:
        response = client.chat.completions.create(
            model='gpt-3.5-turbo',
            messages=[
                {'role': 'system', 'content': system_prompts.get(difficulty, system_prompts['medium'])},
                {'role': 'user', 'content': question}
            ],
            max_tokens=1200,
            temperature=0.7
        )
        
        answer = response.choices[0].message.content
        
        return jsonify({
            'success': True,
            'answer': answer,
            'question': question,
            'difficulty': difficulty,
            'timestamp': datetime.utcnow().isoformat()
        }), 200
    except Exception as e:
        raise

# =====================
# Quiz & Assessment Endpoints
# =====================

@app.route('/api/generate-quiz', methods=['POST'])
@handle_openai_error
def generate_quiz():
    """Generate a quiz on a given topic"""
    data = request.get_json()
    
    if not data or 'topic' not in data:
        return jsonify({'error': 'Topic is required'}), 400
    
    topic = data.get('topic')
    num_questions = data.get('num_questions', 5)
    quiz_type = data.get('quiz_type', 'multiple-choice')  # multiple-choice, true-false, short-answer
    
    # Build prompts for different quiz types
    prompts = {
        'multiple-choice': f"""Generate a quiz with {num_questions} multiple-choice questions on the topic: "{topic}".
Each question should have 4 options (A, B, C, D) and indicate the correct answer.
Format:
Question 1: [question text]
A) [option 1]
B) [option 2]
C) [option 3]
D) [option 4]
Correct Answer: [letter]
[brief explanation]""",
        
        'true-false': f"""Generate a true/false quiz with {num_questions} questions on the topic: "{topic}".
Each question should be a clear statement that can be answered as True or False.
Format:
Question 1: [statement]
Answer: [True/False]
Explanation: [brief explanation of why]""",
        
        'short-answer': f"""Generate a short answer quiz with {num_questions} questions on the topic: "{topic}".
Each question should require a brief answer (1-3 sentences).
Format:
Question 1: [question]
Sample Answer: [brief answer]"""
    }
    
    prompt = prompts.get(quiz_type, prompts['multiple-choice'])
    
    try:
        response = client.chat.completions.create(
            model='gpt-3.5-turbo',
            messages=[
                {'role': 'system', 'content': 'You are an expert quiz generator. Create clear, accurate, and educational questions that test understanding.'},
                {'role': 'user', 'content': prompt}
            ],
            max_tokens=1500,
            temperature=0.7
        )
        
        quiz_content = response.choices[0].message.content
        
        return jsonify({
            'success': True,
            'quiz': quiz_content,
            'topic': topic,
            'type': quiz_type,
            'num_questions': num_questions,
            'timestamp': datetime.utcnow().isoformat()
        }), 200
    except Exception as e:
        raise

@app.route('/api/evaluate-answer', methods=['POST'])
@handle_openai_error
def evaluate_answer():
    """Evaluate a student's answer to a question"""
    data = request.get_json()
    
    if not data or 'question' not in data or 'student_answer' not in data:
        return jsonify({'error': 'Question and student_answer are required'}), 400
    
    question = data.get('question')
    student_answer = data.get('student_answer')
    correct_answer = data.get('correct_answer')
    
    try:
        evaluation_prompt = f"""Evaluate the student's answer to this question:

Question: {question}
Student's Answer: {student_answer}
{"Correct Answer: " + correct_answer if correct_answer else ""}

Provide:
1. Whether the answer is correct/incorrect (or partially correct)
2. What the student got right
3. What could be improved
4. The complete correct answer if not provided
5. A score from 0-100

Format your response as JSON."""
        
        response = client.chat.completions.create(
            model='gpt-3.5-turbo',
            messages=[
                {'role': 'system', 'content': 'You are an educational evaluator. Provide constructive feedback and accurate evaluations. Always respond with valid JSON.'},
                {'role': 'user', 'content': evaluation_prompt}
            ],
            max_tokens=1000,
            temperature=0.5
        )
        
        evaluation = response.choices[0].message.content
        
        return jsonify({
            'success': True,
            'evaluation': evaluation,
            'question': question,
            'student_answer': student_answer,
            'timestamp': datetime.utcnow().isoformat()
        }), 200
    except Exception as e:
        raise

# =====================
# Study & Learning Endpoints
# =====================

@app.route('/api/generate-study-notes', methods=['POST'])
@handle_openai_error
def generate_study_notes():
    """Generate comprehensive study notes on a topic"""
    data = request.get_json()
    
    if not data or 'topic' not in data:
        return jsonify({'error': 'Topic is required'}), 400
    
    topic = data.get('topic')
    
    try:
        prompt = f"""Generate comprehensive study notes on the topic: "{topic}".

Include:
1. Key definitions and concepts
2. Important points to remember
3. Real-world examples and applications
4. Common misconceptions to avoid
5. Summary section
6. Practice questions

Format with clear headers and bullet points for easy reading."""
        
        response = client.chat.completions.create(
            model='gpt-3.5-turbo',
            messages=[
                {'role': 'system', 'content': 'You are an expert study guide creator. Create clear, well-organized, comprehensive notes that help students understand and retain information.'},
                {'role': 'user', 'content': prompt}
            ],
            max_tokens=2000,
            temperature=0.7
        )
        
        notes = response.choices[0].message.content
        
        return jsonify({
            'success': True,
            'notes': notes,
            'topic': topic,
            'timestamp': datetime.utcnow().isoformat()
        }), 200
    except Exception as e:
        raise

@app.route('/api/explain-concept', methods=['POST'])
@handle_openai_error
def explain_concept():
    """Provide detailed explanation of a concept"""
    data = request.get_json()
    
    if not data or 'concept' not in data:
        return jsonify({'error': 'Concept is required'}), 400
    
    concept = data.get('concept')
    context = data.get('context', '')
    
    try:
        if context:
            prompt = f'Explain the concept of "{concept}" in the context of "{context}". Provide detailed explanation with examples, applications, and related concepts.'
        else:
            prompt = f'Provide a comprehensive explanation of the concept: "{concept}". Include definitions, key points, examples, and related concepts.'
        
        response = client.chat.completions.create(
            model='gpt-3.5-turbo',
            messages=[
                {'role': 'system', 'content': 'You are an expert educator. Explain concepts clearly and thoroughly, using examples and analogies to aid understanding.'},
                {'role': 'user', 'content': prompt}
            ],
            max_tokens=1500,
            temperature=0.7
        )
        
        explanation = response.choices[0].message.content
        
        return jsonify({
            'success': True,
            'explanation': explanation,
            'concept': concept,
            'context': context,
            'timestamp': datetime.utcnow().isoformat()
        }), 200
    except Exception as e:
        raise

@app.route('/api/generate-summary', methods=['POST'])
@handle_openai_error
def generate_summary():
    """Generate a summary of a text or topic"""
    data = request.get_json()
    
    if not data or 'content' not in data:
        return jsonify({'error': 'Content or topic is required'}), 400
    
    content = data.get('content')
    length = data.get('length', 'medium')  # short, medium, long
    
    try:
        length_instructions = {
            'short': '(2-3 sentences)',
            'medium': '(1 paragraph)',
            'long': '(3-4 paragraphs with key points)'
        }
        
        prompt = f'Summarize the following content in a {length_instructions.get(length, length_instructions["medium"])} format:\n\n{content}'
        
        response = client.chat.completions.create(
            model='gpt-3.5-turbo',
            messages=[
                {'role': 'system', 'content': 'You are an expert summarizer. Create clear, concise summaries that capture the main points.'},
                {'role': 'user', 'content': prompt}
            ],
            max_tokens=800,
            temperature=0.5
        )
        
        summary = response.choices[0].message.content
        
        return jsonify({
            'success': True,
            'summary': summary,
            'length': length,
            'timestamp': datetime.utcnow().isoformat()
        }), 200
    except Exception as e:
        raise

# =====================
# Learning Recommendations
# =====================

@app.route('/api/get-recommendations', methods=['POST'])
@handle_openai_error
def get_recommendations():
    """Get learning recommendations for a topic"""
    data = request.get_json()
    
    if not data or 'topic' not in data:
        return jsonify({'error': 'Topic is required'}), 400
    
    topic = data.get('topic')
    rec_type = data.get('type', 'courses')  # courses, projects, resources, learning_path
    
    recommendations = {
        'courses': 'Recommend a curated set of online courses, books, and learning paths',
        'projects': 'Suggest practical project ideas with implementation details and learning goals',
        'resources': 'List valuable resources including tutorials, articles, documentation, and communities',
        'learning_path': 'Create a structured learning path with milestones and resources',
        'careers': 'Suggest career paths and opportunities related to this skill'
    }
    
    task = recommendations.get(rec_type, recommendations['courses'])
    
    try:
        prompt = f"""{task} for the topic: "{topic}".

Be specific with:
- Names of actual courses, books, or resources (with links if applicable)
- Difficulty levels and prerequisites
- Time estimates for completion
- Why each recommendation is valuable

Use a student-friendly tone and make recommendations actionable."""
        
        response = client.chat.completions.create(
            model='gpt-3.5-turbo',
            messages=[
                {'role': 'system', 'content': 'You are an intelligent educational advisor. Provide helpful, specific, and practical recommendations tailored to the student\'s needs.'},
                {'role': 'user', 'content': prompt}
            ],
            max_tokens=1500,
            temperature=0.7
        )
        
        recommendation = response.choices[0].message.content
        
        return jsonify({
            'success': True,
            'recommendation': recommendation,
            'topic': topic,
            'type': rec_type,
            'timestamp': datetime.utcnow().isoformat()
        }), 200
    except Exception as e:
        raise

# =====================
# Error Handlers
# =====================

@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Endpoint not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    logger.error(f'Internal server error: {str(error)}')
    return jsonify({'error': 'Internal server error'}), 500

# =====================
# Initialize and Run
# =====================

if __name__ == '__main__':
    try:
        # Initialize OpenAI client
        init_openai_client()
        
        # Get port from environment or use default
        port = int(os.getenv('PYTHON_PORT', 5001))
        
        # Run Flask app
        logger.info(f'Starting AI Education Assistant - Python Backend on port {port}')
        app.run(
            host='0.0.0.0',
            port=port,
            debug=os.getenv('FLASK_DEBUG', 'False').lower() == 'true'
        )
    except KeyboardInterrupt:
        logger.info('Shutting down...')
    except Exception as e:
        logger.error(f'Failed to start application: {str(e)}')
        exit(1)
