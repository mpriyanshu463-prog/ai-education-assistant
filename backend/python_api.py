import os
import sys
from pathlib import Path
from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv
from openai import OpenAI

root_dir = Path(__file__).resolve().parent.parent
load_dotenv(dotenv_path=root_dir / 'my.env')
load_dotenv(dotenv_path=Path(__file__).resolve().parent / '.env')

app = Flask(__name__)
CORS(app)

OPENAI_API_KEY = os.getenv('OPENAI_API_KEY')
PYTHON_API_PORT = int(os.getenv('PYTHON_API_PORT', '5001'))

if not OPENAI_API_KEY:
    print('⚠️  WARNING: OPENAI_API_KEY is not set. The Python backend will not work without it.')

client = OpenAI(api_key=OPENAI_API_KEY) if OPENAI_API_KEY else None


def ensure_client():
    if client is None:
        raise RuntimeError('OPENAI_API_KEY is not configured. Please set OPENAI_API_KEY in your .env file.')
    return client


def create_chat_response(messages, max_tokens=600, temperature=0.7):
    openai_client = ensure_client()
    response = openai_client.chat.completions.create(
        model='gpt-3.5-turbo',
        messages=messages,
        max_tokens=max_tokens,
        temperature=temperature,
    )
    return response.choices[0].message.content.strip()


def format_messages(user_message, conversation_history=None, system_message=None):
    messages = []
    if system_message:
        messages.append({'role': 'system', 'content': system_message})

    if conversation_history:
        for item in conversation_history:
            role = item.get('role', 'user')
            content = item.get('content', '')
            if role and content:
                messages.append({'role': role, 'content': content})

    messages.append({'role': 'user', 'content': user_message})
    return messages


@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'ok', 'python_backend': True}), 200


@app.route('/api/status', methods=['GET'])
def status():
    return jsonify({'status': 'running', 'port': PYTHON_API_PORT}), 200


@app.route('/api/chat', methods=['POST'])
def api_chat():
    data = request.get_json(force=True) or {}
    message = data.get('message', '').strip()
    conversation_history = data.get('conversation_history', [])

    if not message:
        return jsonify({'error': 'Message is required'}), 400

    try:
        messages = format_messages(
            user_message=message,
            conversation_history=conversation_history,
            system_message='You are a helpful educational assistant. Provide friendly, factual, and student-friendly answers.'
        )

        answer = create_chat_response(messages, max_tokens=900)
        return jsonify({'response': answer}), 200
    except Exception as exc:
        return jsonify({'error': str(exc)}), 500


@app.route('/api/ask-question', methods=['POST'])
def api_ask_question():
    data = request.get_json(force=True) or {}
    question = data.get('question', '').strip()
    difficulty = data.get('difficulty', 'medium')

    if not question:
        return jsonify({'error': 'Question is required'}), 400

    difficulty_prompts = {
        'easy': 'You are a patient educational assistant for beginners. Explain the concept in very simple terms with examples.',
        'medium': 'You are an educational assistant for intermediate learners. Explain clearly with examples and easy-to-follow reasoning.',
        'advanced': 'You are an advanced educational assistant. Provide detailed, technical explanations with depth and context.'
    }
    system_text = difficulty_prompts.get(difficulty, difficulty_prompts['medium'])

    try:
        answer = create_chat_response(
            format_messages(question, system_message=system_text),
            max_tokens=900
        )
        return jsonify({'answer': answer}), 200
    except Exception as exc:
        return jsonify({'error': str(exc)}), 500


@app.route('/api/generate-quiz', methods=['POST'])
def api_generate_quiz():
    data = request.get_json(force=True) or {}
    topic = data.get('topic', '').strip()
    num_questions = int(data.get('num_questions', 5))
    quiz_type = data.get('quiz_type', 'multiple-choice')

    if not topic:
        return jsonify({'error': 'Topic is required'}), 400

    prompts = {
        'multiple-choice': f'Generate a quiz with {num_questions} multiple-choice questions on the topic: {topic}. Each question should have 4 options A, B, C, D and indicate the correct answer. Format each question clearly with an answer label.',
        'true-false': f'Generate a true/false quiz with {num_questions} questions on the topic: {topic}. Provide each statement and mark whether it is True or False with a brief explanation.',
        'short-answer': f'Generate a short answer quiz with {num_questions} questions on the topic: {topic}. Provide each question and a short model answer.'
    }
    prompt = prompts.get(quiz_type, prompts['multiple-choice'])

    try:
        quiz = create_chat_response(
            format_messages(prompt, system_message='You are an expert quiz creator for students.'),
            max_tokens=1200
        )
        return jsonify({'quiz': quiz}), 200
    except Exception as exc:
        return jsonify({'error': str(exc)}), 500


@app.route('/api/evaluate-answer', methods=['POST'])
def api_evaluate_answer():
    data = request.get_json(force=True) or {}
    question = data.get('question', '').strip()
    student_answer = data.get('student_answer', '').strip()
    correct_answer = data.get('correct_answer', '').strip()

    if not question or not student_answer:
        return jsonify({'error': 'Question and student answer are required'}), 400

    if correct_answer:
        prompt = (
            f'You are a grading assistant. Compare the student answer to the correct answer.'
            f' Question: {question}\nCorrect Answer: {correct_answer}\nStudent Answer: {student_answer}\n'
            'Provide a brief evaluation, a score out of 10, and constructive feedback on what is correct and what could be improved.'
        )
    else:
        prompt = (
            f'You are an educational assistant. Read the question and the student answer.'
            f' Question: {question}\nStudent Answer: {student_answer}\n'
            'Provide a helpful evaluation, identify correctness, and offer guidance to improve the answer.'
        )

    try:
        evaluation = create_chat_response(
            format_messages(prompt, system_message='You provide constructive feedback and fair evaluation for student answers.'),
            max_tokens=900
        )
        return jsonify({'evaluation': evaluation}), 200
    except Exception as exc:
        return jsonify({'error': str(exc)}), 500


@app.route('/api/generate-study-notes', methods=['POST'])
def api_generate_study_notes():
    data = request.get_json(force=True) or {}
    topic = data.get('topic', '').strip()

    if not topic:
        return jsonify({'error': 'Topic is required'}), 400

    prompt = (
        f'Generate structured study notes for the topic: {topic}. Include definitions, key concepts, examples, common mistakes, and a summary.'
    )

    try:
        notes = create_chat_response(
            format_messages(prompt, system_message='You are an expert study guide writer. Create easy-to-read notes for students.'),
            max_tokens=1200
        )
        return jsonify({'notes': notes}), 200
    except Exception as exc:
        return jsonify({'error': str(exc)}), 500


@app.route('/api/explain-concept', methods=['POST'])
def api_explain_concept():
    data = request.get_json(force=True) or {}
    concept = data.get('concept', '').strip()
    context = data.get('context', '').strip()

    if not concept:
        return jsonify({'error': 'Concept is required'}), 400

    prompt = (
        f'Explain the concept "{concept}".'
        f' {"Include context: " + context if context else ""}'
        ' Provide definitions, examples, common applications, and analogies so students can understand it clearly.'
    )

    try:
        explanation = create_chat_response(
            format_messages(prompt, system_message='You are a clear and supportive educator. Explain concepts with examples and analogies.'),
            max_tokens=1200
        )
        return jsonify({'explanation': explanation}), 200
    except Exception as exc:
        return jsonify({'error': str(exc)}), 500


@app.route('/api/generate-summary', methods=['POST'])
def api_generate_summary():
    data = request.get_json(force=True) or {}
    content = data.get('content', '').strip()
    length = data.get('length', 'medium').lower()

    if not content:
        return jsonify({'error': 'Content is required'}), 400

    tone_map = {
        'short': 'Create a concise summary in 3-4 sentences.',
        'medium': 'Create a balanced summary in 5-7 sentences.',
        'long': 'Create a detailed summary in 8-10 sentences.'
    }
    length_instruction = tone_map.get(length, tone_map['medium'])

    prompt = f'Summarize the following content. {length_instruction}\nContent:\n{content}'

    try:
        summary = create_chat_response(
            format_messages(prompt, system_message='You are a helpful summarizer. Create clear and concise summaries.'),
            max_tokens=700
        )
        return jsonify({'summary': summary}), 200
    except Exception as exc:
        return jsonify({'error': str(exc)}), 500


@app.route('/api/get-recommendations', methods=['POST'])
def api_get_recommendations():
    data = request.get_json(force=True) or {}
    topic = data.get('topic', '').strip()
    recommendation_type = data.get('type', 'courses').strip()

    if not topic:
        return jsonify({'error': 'Topic is required'}), 400

    tasks = {
        'courses': 'Recommend a curated list of online courses, books, and tutorials',
        'projects': 'Suggest practical learning projects and experiments',
        'doubts': 'Clarify common doubts and misconceptions and offer guidance',
        'tutor': 'Act as an AI tutor and explain a study plan and tips',
        'learning_path': 'Create a learning path with recommended steps, resources, and milestones',
        'resources': 'Provide helpful resources such as websites, articles, videos, and communities'
    }
    task = tasks.get(recommendation_type, tasks['courses'])
    prompt = f'{task} for the topic: {topic}. Offer helpful, actionable guidance for students.'

    try:
        recommendation = create_chat_response(
            format_messages(prompt, system_message='You are an educational advisor. Offer actionable and practical recommendations.'),
            max_tokens=1100
        )
        return jsonify({'recommendation': recommendation}), 200
    except Exception as exc:
        return jsonify({'error': str(exc)}), 500


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'serve':
        app.run(host='0.0.0.0', port=PYTHON_API_PORT)
    else:
        print('Run this service with: python backend/python_api.py serve')
        print('The Python backend is designed to support the Node.js application via HTTP.')
