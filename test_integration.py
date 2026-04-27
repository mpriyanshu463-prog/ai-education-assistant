#!/usr/bin/env python3
"""
Integration Test Suite for AI Assistant for Education
Tests both Node.js and Python backends
"""

import os
import sys
import time
import json
import requests
from datetime import datetime
from typing import Dict, Tuple, Optional

# ANSI color codes
class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    RESET = '\033[0m'
    BOLD = '\033[1m'

# Configuration
NODE_BACKEND_URL = os.getenv('NODE_API_URL', 'http://localhost:5000')
PYTHON_BACKEND_URL = os.getenv('PYTHON_API_URL', 'http://localhost:5001')
TIMEOUT = 10

class TestRunner:
    def __init__(self):
        self.results = {
            'passed': [],
            'failed': [],
            'skipped': []
        }
        self.start_time = time.time()

    def print_header(self, text: str):
        print(f"\n{Colors.BOLD}{Colors.BLUE}{'='*60}{Colors.RESET}")
        print(f"{Colors.BOLD}{Colors.BLUE}{text:^60}{Colors.RESET}")
        print(f"{Colors.BOLD}{Colors.BLUE}{'='*60}{Colors.RESET}\n")

    def print_test(self, name: str, result: bool, message: str = ""):
        status = f"{Colors.GREEN}✅ PASSED{Colors.RESET}" if result else f"{Colors.RED}❌ FAILED{Colors.RESET}"
        print(f"  {status} - {name}")
        if message:
            print(f"         {Colors.YELLOW}→ {message}{Colors.RESET}")
        
        if result:
            self.results['passed'].append(name)
        else:
            self.results['failed'].append(name)

    def print_summary(self):
        elapsed = time.time() - self.start_time
        total = len(self.results['passed']) + len(self.results['failed']) + len(self.results['skipped'])
        
        print(f"\n{Colors.BOLD}{Colors.BLUE}{'='*60}{Colors.RESET}")
        print(f"{Colors.BOLD}Test Summary{Colors.RESET}")
        print(f"{Colors.BOLD}{Colors.BLUE}{'='*60}{Colors.RESET}\n")
        
        print(f"  Total Tests:  {total}")
        print(f"  {Colors.GREEN}Passed:     {len(self.results['passed'])}{Colors.RESET}")
        print(f"  {Colors.RED}Failed:     {len(self.results['failed'])}{Colors.RESET}")
        print(f"  {Colors.YELLOW}Skipped:    {len(self.results['skipped'])}{Colors.RESET}")
        print(f"  Time:        {elapsed:.2f}s\n")
        
        if self.results['failed']:
            print(f"{Colors.RED}Failed Tests:{Colors.RESET}")
            for test in self.results['failed']:
                print(f"  - {test}")
            print()
        
        return len(self.results['failed']) == 0

    def test_backend_health(self, backend_url: str, backend_name: str) -> bool:
        """Test if backend is responding"""
        try:
            if 'python' in backend_name.lower() or backend_url.endswith('5001'):
                response = requests.get(f"{backend_url}/health", timeout=TIMEOUT)
            else:
                response = requests.get(f"{backend_url}/api/advanced/backend-status", timeout=TIMEOUT)
            
            return response.status_code == 200
        except Exception as e:
            return False

    def test_chat_endpoint(self, backend_url: str, backend_name: str) -> Tuple[bool, Optional[str]]:
        """Test chat endpoint"""
        try:
            if 'python' in backend_name.lower():
                url = f"{backend_url}/api/chat"
                data = {"message": "What is Python?"}
            else:
                url = f"{backend_url}/api/advanced/intelligent-chat"
                data = {"message": "What is Python?"}
            
            response = requests.post(url, json=data, timeout=TIMEOUT)
            
            if response.status_code == 200:
                result = response.json()
                if 'response' in result or 'response' in result:
                    return True, "Chat working"
                else:
                    return False, "Unexpected response format"
            else:
                return False, f"HTTP {response.status_code}"
        except requests.exceptions.Timeout:
            return False, "Timeout"
        except Exception as e:
            return False, str(e)

    def test_quiz_generation(self, backend_url: str, backend_name: str) -> Tuple[bool, Optional[str]]:
        """Test quiz generation"""
        try:
            if 'python' in backend_name.lower():
                url = f"{backend_url}/api/generate-quiz"
                data = {
                    "topic": "Basic Mathematics",
                    "num_questions": 3,
                    "quiz_type": "multiple-choice"
                }
            else:
                url = f"{backend_url}/api/advanced/dual-quiz"
                data = {
                    "topic": "Basic Mathematics",
                    "numQuestions": 3,
                    "quizType": "multiple-choice"
                }
            
            response = requests.post(url, json=data, timeout=TIMEOUT)
            
            if response.status_code == 200:
                return True, "Quiz generation working"
            else:
                return False, f"HTTP {response.status_code}"
        except requests.exceptions.Timeout:
            return False, "Timeout"
        except Exception as e:
            return False, str(e)

    def test_study_notes(self, backend_url: str, backend_name: str) -> Tuple[bool, Optional[str]]:
        """Test study notes generation"""
        try:
            if 'python' in backend_name.lower():
                url = f"{backend_url}/api/generate-study-notes"
                data = {"topic": "Photosynthesis"}
            else:
                url = f"{backend_url}/api/study-notes"
                data = {"topic": "Photosynthesis"}
            
            response = requests.post(url, json=data, timeout=TIMEOUT)
            
            if response.status_code == 200:
                return True, "Study notes working"
            else:
                return False, f"HTTP {response.status_code}"
        except requests.exceptions.Timeout:
            return False, "Timeout"
        except Exception as e:
            return False, str(e)

    def test_backend_status(self) -> Tuple[bool, Optional[str]]:
        """Test dual backend status endpoint"""
        try:
            url = f"{NODE_BACKEND_URL}/api/advanced/backend-status"
            response = requests.get(url, timeout=TIMEOUT)
            
            if response.status_code == 200:
                data = response.json()
                if 'nodeBackend' in data and 'pythonBackend' in data:
                    return True, "Backend status check working"
                else:
                    return False, "Unexpected response format"
            else:
                return False, f"HTTP {response.status_code}"
        except requests.exceptions.Timeout:
            return False, "Timeout"
        except Exception as e:
            return False, str(e)

    def run_all_tests(self):
        """Run all tests"""
        self.print_header("🧪 AI Assistant for Education - Integration Tests")
        
        print(f"Node.js Backend URL: {Colors.BLUE}{NODE_BACKEND_URL}{Colors.RESET}")
        print(f"Python Backend URL:  {Colors.BLUE}{PYTHON_BACKEND_URL}{Colors.RESET}")
        print(f"Test Timeout:        {Colors.BLUE}{TIMEOUT}s{Colors.RESET}\n")
        
        # Backend Health Checks
        self.print_header("1️⃣  Backend Health Checks")
        
        node_health = self.test_backend_health(NODE_BACKEND_URL, "Node.js")
        self.print_test("Node.js Backend Health", node_health, "http://localhost:5000")
        
        python_health = self.test_backend_health(PYTHON_BACKEND_URL, "Python")
        self.print_test("Python Backend Health", python_health, "http://localhost:5001")
        
        if not (node_health or python_health):
            print(f"\n{Colors.RED}❌ No backends are running. Please start the servers:{Colors.RESET}")
            print(f"   Terminal 1: cd backend && npm start")
            print(f"   Terminal 2: python src/flask_app.py")
            return False
        
        # Node.js Backend Tests
        self.print_header("2️⃣  Node.js Backend Tests")
        
        if node_health:
            success, msg = self.test_chat_endpoint(NODE_BACKEND_URL, "Node.js")
            self.print_test("Chat Endpoint", success, msg)
            
            success, msg = self.test_quiz_generation(NODE_BACKEND_URL, "Node.js")
            self.print_test("Quiz Generation", success, msg)
            
            success, msg = self.test_backend_status()
            self.print_test("Backend Status Check", success, msg)
        else:
            self.results['skipped'].extend([
                "Chat Endpoint",
                "Quiz Generation",
                "Backend Status Check"
            ])
            print("  ⏭️  Skipped (backend not available)")
        
        # Python Backend Tests
        self.print_header("3️⃣  Python Backend Tests")
        
        if python_health:
            success, msg = self.test_chat_endpoint(PYTHON_BACKEND_URL, "Python")
            self.print_test("Chat Endpoint", success, msg)
            
            success, msg = self.test_quiz_generation(PYTHON_BACKEND_URL, "Python")
            self.print_test("Quiz Generation", success, msg)
            
            success, msg = self.test_study_notes(PYTHON_BACKEND_URL, "Python")
            self.print_test("Study Notes Generation", success, msg)
        else:
            self.results['skipped'].extend([
                "Chat Endpoint (Python)",
                "Quiz Generation (Python)",
                "Study Notes Generation"
            ])
            print("  ⏭️  Skipped (backend not available)")
        
        # Dual Backend Tests
        if node_health:
            self.print_header("4️⃣  Dual Backend Integration Tests")
            
            success, msg = self.test_backend_status()
            self.print_test("Dual Backend Status", success, msg)
        
        # Final Summary
        success = self.print_summary()
        
        return success

def main():
    """Main entry point"""
    print(f"\n{Colors.BOLD}{Colors.BLUE}AI Assistant for Education - Integration Tests{Colors.RESET}\n")
    
    runner = TestRunner()
    success = runner.run_all_tests()
    
    sys.exit(0 if success else 1)

if __name__ == "__main__":
    main()
