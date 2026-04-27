#!/bin/bash

# AI Assistant for Education - Startup Script (Mac/Linux)
# This script starts both the Node.js backend and Python backend

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║  AI Assistant for Education - Startup Script              ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""

# Check for .env file
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}⚠️  .env file not found. Creating from .env.example...${NC}"
    if [ -f ".env.example" ]; then
        cp .env.example .env
        echo -e "${YELLOW}Please edit .env and add your OpenAI API key${NC}"
        echo ""
    else
        echo -e "${RED}❌ .env.example file not found${NC}"
        exit 1
    fi
fi

# Load environment variables
export $(cat .env | grep -v '#' | xargs)

# Check for OpenAI API key
if [ -z "$OPENAI_API_KEY" ] || [ "$OPENAI_API_KEY" = "your_openai_api_key_here" ]; then
    echo -e "${RED}❌ OPENAI_API_KEY not set in .env file${NC}"
    echo -e "${YELLOW}Please add your OpenAI API key to .env file${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Environment variables loaded${NC}"
echo ""

# Function to cleanup on exit
cleanup() {
    echo -e "${YELLOW}Shutting down servers...${NC}"
    jobs -p | xargs -r kill
    exit 0
}

trap cleanup SIGINT SIGTERM

# Get ports from environment or use defaults
NODE_PORT=${PORT:-5000}
PYTHON_PORT=${PYTHON_PORT:-5001}

echo "Starting servers..."
echo "- Node.js Backend: http://localhost:$NODE_PORT"
echo "- Python Backend: http://localhost:$PYTHON_PORT"
echo "- Frontend: http://localhost:5173"
echo ""
echo -e "${YELLOW}Press Ctrl+C to stop all servers${NC}"
echo ""

# Start Node.js backend
if [ -d "backend" ]; then
    echo -e "${GREEN}Starting Node.js backend...${NC}"
    cd backend
    npm install --silent 2>/dev/null || true
    npm start &
    NODE_PID=$!
    cd ..
    sleep 2
else
    echo -e "${RED}❌ backend directory not found${NC}"
    exit 1
fi

# Start Python backend
if [ -f "src/flask_app.py" ] && command -v python3 &> /dev/null; then
    echo -e "${GREEN}Starting Python backend...${NC}"
    python3 src/flask_app.py &
    PYTHON_PID=$!
    sleep 2
else
    echo -e "${YELLOW}⚠️  Python backend not available${NC}"
fi

# Check if servers are running
echo ""
echo "Checking server status..."
sleep 2

# Check Node.js
if curl -s http://localhost:$NODE_PORT/api/advanced/backend-status > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Node.js Backend is running${NC}"
else
    echo -e "${RED}❌ Node.js Backend failed to start${NC}"
fi

# Check Python
if curl -s http://localhost:$PYTHON_PORT/health > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Python Backend is running${NC}"
else
    echo -e "${YELLOW}⚠️  Python Backend not responding${NC}"
fi

echo ""
echo -e "${GREEN}All servers started successfully!${NC}"
echo ""
echo "Next, start the frontend in another terminal:"
echo "  cd frontend && npm run dev"
echo ""
echo -e "${YELLOW}Press Ctrl+C to stop all servers${NC}"

# Wait for all background jobs
wait
