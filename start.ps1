# AI Assistant for Education - Startup Script (Windows PowerShell)
# This script starts both the Node.js backend and Python backend

# Set error action preference
$ErrorActionPreference = "Continue"

# Colors
$Green = "Green"
$Yellow = "Yellow"
$Red = "Red"

Write-Host "╔════════════════════════════════════════════════════════════╗" -ForegroundColor $Green
Write-Host "║  AI Assistant for Education - Startup Script              ║" -ForegroundColor $Green
Write-Host "╚════════════════════════════════════════════════════════════╝" -ForegroundColor $Green
Write-Host ""

# Determine environment file preferences
$rootPath = Get-Location
$myEnvPath = Join-Path $rootPath "my.env"
$legacyEnvPath = Join-Path $rootPath ".env"
$envExamplePath = Join-Path $rootPath ".env.example"

if (-Not (Test-Path $myEnvPath)) {
    if (Test-Path $legacyEnvPath) {
        Write-Host "⚠️  my.env not found; falling back to .env." -ForegroundColor $Yellow
    }
    elseif (Test-Path $envExamplePath) {
        Write-Host "⚠️  my.env not found. Creating it from .env.example..." -ForegroundColor $Yellow
        Copy-Item $envExamplePath $myEnvPath
        Write-Host "Please edit my.env and add your OpenAI API key." -ForegroundColor $Yellow
        Write-Host ""
    }
    else {
        Write-Host "❌ No my.env, .env, or .env.example file found." -ForegroundColor $Red
        exit 1
    }
}

# Load environment variables from my.env first, then .env if available
$envFiles = @()
if (Test-Path $myEnvPath) { $envFiles += $myEnvPath }
if ((Test-Path $legacyEnvPath) -and ($legacyEnvPath -ne $myEnvPath)) { $envFiles += $legacyEnvPath }

foreach ($file in $envFiles) {
    Write-Host "Loading environment variables from $file" -ForegroundColor $Green
    $envContent = Get-Content $file | Select-String "^[^#]" | ForEach-Object { $_.Line }
    foreach ($line in $envContent) {
        if ($line -match "^(.+?)=(.*)$") {
            $key = $matches[1].Trim()
            $value = $matches[2].Trim()
            [Environment]::SetEnvironmentVariable($key, $value, "Process")
        }
    }
}

Write-Host "✅ Environment variables loaded" -ForegroundColor $Green
Write-Host ""

# Get ports
$NODE_PORT = if ([Environment]::GetEnvironmentVariable("PORT")) { [Environment]::GetEnvironmentVariable("PORT") } else { "5000" }
$PYTHON_PORT = if ([Environment]::GetEnvironmentVariable("PYTHON_PORT")) { [Environment]::GetEnvironmentVariable("PYTHON_PORT") } else { "5001" }

# Check for OpenAI API key
$OPENAI_KEY = [Environment]::GetEnvironmentVariable("OPENAI_API_KEY")
if ([string]::IsNullOrEmpty($OPENAI_KEY) -or $OPENAI_KEY -eq "your_openai_api_key_here") {
    Write-Host "❌ OPENAI_API_KEY not set in my.env or .env file" -ForegroundColor $Red
    Write-Host "Please add your OpenAI API key to my.env or .env." -ForegroundColor $Yellow
    exit 1
}

Write-Host "Starting servers..." -ForegroundColor $Green
Write-Host "- Node.js Backend: http://localhost:$NODE_PORT" -ForegroundColor $Green
Write-Host "- Python Backend: http://localhost:$PYTHON_PORT" -ForegroundColor $Green
Write-Host "- Frontend: http://localhost:5173" -ForegroundColor $Green
Write-Host ""
Write-Host "Press Ctrl+C to stop all servers" -ForegroundColor $Yellow
Write-Host ""

# Start Node.js backend
if (Test-Path "backend") {
    Write-Host "Starting Node.js backend..." -ForegroundColor $Green
    
    $nodeScript = {
        Set-Location backend
        if (-Not (Test-Path "node_modules")) {
            npm install
        }
        npm start
    }
    
    $nodeJob = Start-Job -ScriptBlock $nodeScript -Name "NodeBackend"
    Start-Sleep -Seconds 3
}
else {
    Write-Host "❌ backend directory not found" -ForegroundColor $Red
    exit 1
}

# Start Python backend
if ((Test-Path "backend\python_api.py") -and (Get-Command python -ErrorAction SilentlyContinue)) {
    Write-Host "Starting Python backend..." -ForegroundColor $Green
    
    $pythonScript = {
        Set-Location backend
        python python_api.py serve
    }
    
    $pythonJob = Start-Job -ScriptBlock $pythonScript -Name "PythonBackend"
    Start-Sleep -Seconds 3
}
else {
    Write-Host "⚠️  Python backend not available" -ForegroundColor $Yellow
}

# Check if servers are running
Write-Host ""
Write-Host "Checking server status..." -ForegroundColor $Green
Start-Sleep -Seconds 2

# Check Node.js
try {
    $nodeResponse = Invoke-WebRequest -Uri "http://localhost:$NODE_PORT/api/advanced/backend-status" -ErrorAction SilentlyContinue
    if ($nodeResponse.StatusCode -eq 200) {
        Write-Host "✅ Node.js Backend is running" -ForegroundColor $Green
    }
}
catch {
    Write-Host "❌ Node.js Backend failed to start" -ForegroundColor $Red
}

# Check Python
try {
    $pythonResponse = Invoke-WebRequest -Uri "http://localhost:$PYTHON_PORT/health" -ErrorAction SilentlyContinue
    if ($pythonResponse.StatusCode -eq 200) {
        Write-Host "✅ Python Backend is running" -ForegroundColor $Green
    }
}
catch {
    Write-Host "⚠️  Python Backend not responding" -ForegroundColor $Yellow
}

Write-Host ""
Write-Host "All servers started successfully!" -ForegroundColor $Green
Write-Host ""
Write-Host "Next, start the frontend in another terminal:" -ForegroundColor $Green
Write-Host "  cd frontend && npm run dev"
Write-Host ""
Write-Host "Press Ctrl+C to stop all servers" -ForegroundColor $Yellow

# Wait for jobs to complete
try {
    Get-Job | Wait-Job
}
catch {
    Get-Job | Stop-Job
}
