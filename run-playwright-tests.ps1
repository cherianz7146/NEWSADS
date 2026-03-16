# SADS Project - Comprehensive Playwright Test Runner
# This script starts servers, runs tests, and generates HTML report

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  SADS Playwright Test Suite Runner" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Configuration
$BACKEND_PORT = 5000
$FRONTEND_PORT = 5173
$MAX_WAIT_TIME = 120  # seconds
$CHECK_INTERVAL = 2   # seconds

# Function to check if port is in use
function Test-Port {
    param([int]$Port)
    try {
        $connection = Test-NetConnection -ComputerName localhost -Port $Port -InformationLevel Quiet -WarningAction SilentlyContinue
        return $connection
    } catch {
        return $false
    }
}

# Function to wait for server
function Wait-ForServer {
    param(
        [string]$Name,
        [int]$Port,
        [string]$Url
    )
    
    Write-Host "⏳ Waiting for $Name to start on port $Port..." -ForegroundColor Yellow
    $elapsed = 0
    
    while ($elapsed -lt $MAX_WAIT_TIME) {
        try {
            $response = Invoke-WebRequest -Uri $Url -Method GET -TimeoutSec 2 -UseBasicParsing -ErrorAction SilentlyContinue
            if ($response.StatusCode -eq 200 -or $response.StatusCode -eq 304) {
                Write-Host "✅ $Name is ready!" -ForegroundColor Green
                return $true
            }
        } catch {
            # Server not ready yet
        }
        
        Start-Sleep -Seconds $CHECK_INTERVAL
        $elapsed += $CHECK_INTERVAL
        Write-Host "   Still waiting... ($elapsed/$MAX_WAIT_TIME seconds)" -ForegroundColor Gray
    }
    
    Write-Host "❌ $Name failed to start within $MAX_WAIT_TIME seconds" -ForegroundColor Red
    return $false
}

# Function to stop processes
function Stop-Servers {
    Write-Host ""
    Write-Host "🛑 Stopping servers..." -ForegroundColor Yellow
    
    # Stop backend (Node.js on port 5000)
    $backendProcesses = Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue | 
        Select-Object -ExpandProperty OwningProcess -Unique
    
    foreach ($pid in $backendProcesses) {
        try {
            Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
            Write-Host "   Stopped backend process (PID: $pid)" -ForegroundColor Gray
        } catch {}
    }
    
    # Stop frontend (Vite on port 5173)
    $frontendProcesses = Get-NetTCPConnection -LocalPort 5173 -ErrorAction SilentlyContinue | 
        Select-Object -ExpandProperty OwningProcess -Unique
    
    foreach ($pid in $frontendProcesses) {
        try {
            Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
            Write-Host "   Stopped frontend process (PID: $pid)" -ForegroundColor Gray
        } catch {}
    }
    
    Start-Sleep -Seconds 2
    Write-Host "✅ Servers stopped" -ForegroundColor Green
}

# Cleanup on exit
$cleanup = {
    Stop-Servers
}
Register-EngineEvent -SourceIdentifier PowerShell.Exiting -Action $cleanup | Out-Null

# Check if servers are already running
$backendRunning = Test-Port -Port $BACKEND_PORT
$frontendRunning = Test-Port -Port $FRONTEND_PORT

if ($backendRunning -or $frontendRunning) {
    Write-Host "⚠️  Warning: Servers are already running!" -ForegroundColor Yellow
    $backendStatus = if ($backendRunning) { 'Running' } else { 'Stopped' }
    $frontendStatus = if ($frontendRunning) { 'Running' } else { 'Stopped' }
    Write-Host "   Backend (5000): $backendStatus" -ForegroundColor Gray
    Write-Host "   Frontend (5173): $frontendStatus" -ForegroundColor Gray
    Write-Host ""
    $response = Read-Host "Do you want to stop them and restart? (Y/N)"
    if ($response -eq 'Y' -or $response -eq 'y') {
        Stop-Servers
        Start-Sleep -Seconds 3
    } else {
        Write-Host "Using existing servers..." -ForegroundColor Yellow
        $backendRunning = $true
        $frontendRunning = $true
    }
}

# Start Backend Server
if (-not $backendRunning) {
    Write-Host ""
    Write-Host "🚀 Starting Backend Server..." -ForegroundColor Green
    $backendJob = Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\backend'; Write-Host '🔧 SADS Backend Server' -ForegroundColor Cyan; npm run dev" -PassThru -WindowStyle Normal
    
    if (-not (Wait-ForServer -Name "Backend" -Port $BACKEND_PORT -Url "http://localhost:5000/api/health")) {
        Write-Host "❌ Failed to start backend server" -ForegroundColor Red
        Stop-Servers
        exit 1
    }
}

# Start Frontend Server
if (-not $frontendRunning) {
    Write-Host ""
    Write-Host "🚀 Starting Frontend Server..." -ForegroundColor Green
    $frontendJob = Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\frontend'; Write-Host '🌐 SADS Frontend Server' -ForegroundColor Cyan; npm run dev" -PassThru -WindowStyle Normal
    
    if (-not (Wait-ForServer -Name "Frontend" -Port $FRONTEND_PORT -Url "http://localhost:5173")) {
        Write-Host "❌ Failed to start frontend server" -ForegroundColor Red
        Stop-Servers
        exit 1
    }
}

# Wait a bit for servers to stabilize
Write-Host ""
Write-Host "⏳ Waiting for servers to stabilize..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

# Check if .env file exists in playwright-tests
Write-Host ""
Write-Host "🔍 Checking test configuration..." -ForegroundColor Cyan
$envPath = Join-Path $PSScriptRoot "playwright-tests\.env"
if (-not (Test-Path $envPath)) {
    Write-Host "⚠️  Creating .env file from template..." -ForegroundColor Yellow
    Copy-Item (Join-Path $PSScriptRoot "playwright-tests\.env.example") $envPath
    Write-Host "✅ .env file created. Using default test credentials." -ForegroundColor Green
}

# Run Playwright Tests
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Running Playwright Tests" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Set-Location (Join-Path $PSScriptRoot "playwright-tests")

# Install Playwright if needed
Write-Host "📦 Checking Playwright installation..." -ForegroundColor Cyan
$playwrightInstalled = Test-Path "node_modules\@playwright\test"
if (-not $playwrightInstalled) {
    Write-Host "⏳ Installing Playwright..." -ForegroundColor Yellow
    npm install
    npx playwright install
}

# Run tests with HTML reporter
Write-Host ""
Write-Host "🧪 Executing test suite..." -ForegroundColor Green
Write-Host ""

$testStartTime = Get-Date

# Run tests and capture output
npx playwright test --reporter=html,list

$testEndTime = Get-Date
$testDuration = ($testEndTime - $testStartTime).TotalSeconds

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Test Execution Complete" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "⏱️  Duration: $([math]::Round($testDuration, 2)) seconds" -ForegroundColor Gray
Write-Host ""

# Check if HTML report was generated
$reportPath = Join-Path $PSScriptRoot "playwright-tests\playwright-report\index.html"
if (Test-Path $reportPath) {
    Write-Host "✅ HTML Report Generated!" -ForegroundColor Green
    Write-Host "   Location: $reportPath" -ForegroundColor Gray
    Write-Host ""
    
    # Ask if user wants to open the report
    $openReport = Read-Host "Do you want to open the HTML report now? (Y/N)"
    if ($openReport -eq 'Y' -or $openReport -eq 'y') {
        Write-Host "🌐 Opening report in browser..." -ForegroundColor Cyan
        Start-Process $reportPath
    }
} else {
    Write-Host "⚠️  HTML report not found at expected location" -ForegroundColor Yellow
}

# Ask if user wants to stop servers
Write-Host ""
$stopServers = Read-Host "Do you want to stop the servers? (Y/N)"
if ($stopServers -eq 'Y' -or $stopServers -eq 'y') {
    Stop-Servers
} else {
    Write-Host "ℹ️  Servers are still running. Run .\stop-dev.ps1 to stop them later." -ForegroundColor Cyan
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Test Run Complete! 🎉" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "📊 View Results:" -ForegroundColor Cyan
Write-Host "   HTML Report: playwright-tests\playwright-report\index.html" -ForegroundColor White
Write-Host "   JSON Results: playwright-tests\test-results.json" -ForegroundColor White
Write-Host ""
Write-Host "💡 Tips:" -ForegroundColor Cyan
Write-Host "   • Run 'npx playwright show-report' to view report anytime" -ForegroundColor Gray
Write-Host "   • Check 'playwright-tests\test-results' for screenshots/videos" -ForegroundColor Gray
Write-Host ""

Set-Location $PSScriptRoot
