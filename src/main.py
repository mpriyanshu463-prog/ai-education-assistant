#!/usr/bin/env python3
"""
AI Smart Assistant for Education

A simple AI-powered assistant that helps with educational queries and generates quizzes.
"""

import os
from openai import OpenAI

# Initialize OpenAI client
client = OpenAI(api_key=os.getenv('OPENAI_API_KEY'))

def get_ai_response(question):
    """
    Get AI response using OpenAI GPT model.
    """
    try:
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "You are a helpful educational assistant. Provide accurate, educational responses."},
                {"role": "user", "content": question}
            ],
            max_tokens=500
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        return f"Sorry, I encountered an error: {str(e)}. Please check your OpenAI API key."

def generate_quiz(topic, num_questions=5):
    """
    Generate a quiz on a given topic using AI.
    """
    prompt = f"Generate a quiz with {num_questions} multiple-choice questions on the topic: {topic}. Each question should have 4 options (A, B, C, D) and indicate the correct answer. Format as: Question 1: [question]\nA) [option1]\nB) [option2]\nC) [option3]\nD) [option4]\nCorrect: [letter]"
    
    try:
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "You are a quiz generator. Create educational multiple-choice questions."},
                {"role": "user", "content": prompt}
            ],
            max_tokens=1000
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        return f"Sorry, I encountered an error generating the quiz: {str(e)}."

def main():
    print("Welcome to the AI Smart Assistant for Education!")
    print("Commands:")
    print("- Ask any educational question")
    print("- 'generate quiz on [topic]' to create a quiz")
    print("- 'quit' to exit")

    while True:
        user_input = input("You: ").strip()
        if user_input.lower() in ['quit', 'exit']:
            print("Goodbye!")
            break

        if user_input.lower().startswith('generate quiz on '):
            topic = user_input[17:].strip()  # Remove "generate quiz on "
            if topic:
                print("Generating quiz...")
                quiz = generate_quiz(topic)
                print(f"Assistant: Here's a quiz on {topic}:\n{quiz}")
            else:
                print("Assistant: Please specify a topic for the quiz.")
        else:
            response = get_ai_response(user_input)
            print(f"Assistant: {response}")

if __name__ == "__main__":
    main()