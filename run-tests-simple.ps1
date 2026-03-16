# SADS - Simple Test Runner
# Compatible with all PowerShell versions

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  SADS Playwright Test Runner" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if servers are running
Write-Host "Checking if servers are running..." -ForegroundColor Yellow

$backendRunning = $false
$frontendRunning = $false

try {
    $null = Test-NetConnection -ComputerName localhost -Port 5000 -InformationLevel Quiet -WarningAction SilentlyContinue -ErrorAction SilentlyContinue
    if ($?) { $backendRunning = $true }
} catch {}

try {
    $null = Test-NetConnection -ComputerName localhost -Port 5173 -InformationLevel Quiet -WarningAction SilentlyContinue -ErrorAction SilentlyContinue
    if ($?) { $frontendRunning = $true }
} catch {}

if (-not $backendRunning) {
    Write-Host "❌ Backend is not running on port 5000" -ForegroundColor Red
    Write-Host "   Please start backend first: cd backend && npm run dev" -ForegroundColor Yellow
    Write-Host ""
    $startNow = Read-Host "Do you want me to start the servers now? (Y/N)"
    if ($startNow -eq 'Y' -or $startNow -eq 'y') {
        Write-Host ""
        Write-Host "Starting backend..." -ForegroundColor Green
        Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\backend'; npm run dev"
        Write-Host "Waiting for backend to start..." -ForegroundColor Yellow
        Start-Sleep -Seconds 10
    } else {
        Write-Host "Please start servers manually and run this script again." -ForegroundColor Yellow
        exit 1
    }
}

if (-not $frontendRunning) {
    Write-Host "❌ Frontend is not running on port 5173" -ForegroundColor Red
    Write-Host "   Please start frontend first: cd frontend && npm run dev" -ForegroundColor Yellow
    Write-Host ""
    $startNow = Read-Host "Do you want me to start the frontend now? (Y/N)"
    if ($startNow -eq 'Y' -or $startNow -eq 'y') {
        Write-Host ""
        Write-Host "Starting frontend..." -ForegroundColor Green
        Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\frontend'; npm run dev"
        Write-Host "Waiting for frontend to start..." -ForegroundColor Yellow
        Start-Sleep -Seconds 10
    } else {
        Write-Host "Please start servers manually and run this script again." -ForegroundColor Yellow
        exit 1
    }
}

Write-Host ""
Write-Host "✅ Servers are running!" -ForegroundColor Green
Write-Host "   Backend: http://localhost:5000" -ForegroundColor Gray
Write-Host "   Frontend: http://localhost:5173" -ForegroundColor Gray
Write-Host ""

# Navigate to playwright-tests
Set-Location "$PSScriptRoot\playwright-tests"

# Check if .env exists
if (-not (Test-Path ".env")) {
    Write-Host "Creating .env file from template..." -ForegroundColor Yellow
    Copy-Item ".env.example" ".env"
}

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing Playwright dependencies..." -ForegroundColor Yellow
    npm install
}

# Run tests
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Running Playwright Tests" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

npx playwright test --reporter=html,list

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Tests Complete!" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if report exists
$reportPath = "playwright-report\index.html"
if (Test-Path $reportPath) {
    Write-Host "✅ HTML Report Generated!" -ForegroundColor Green
    Write-Host "   Location: $PSScriptRoot\playwright-tests\$reportPath" -ForegroundColor Gray
    Write-Host ""
    
    $openReport = Read-Host "Open HTML report now? (Y/N)"
    if ($openReport -eq 'Y' -or $openReport -eq 'y') {
        Start-Process (Resolve-Path $reportPath)
    }
}

# Generate custom report
Write-Host ""
$generateCustom = Read-Host "Generate custom enhanced report? (Y/N)"
if ($generateCustom -eq 'Y' -or $generateCustom -eq 'y') {
    Set-Location $PSScriptRoot
    Write-Host "Generating custom report..." -ForegroundColor Yellow
    node generate-test-report.js
    
    if (Test-Path "SADS_TEST_REPORT.html") {
        Write-Host "✅ Custom report generated!" -ForegroundColor Green
        $openCustom = Read-Host "Open custom report? (Y/N)"
        if ($openCustom -eq 'Y' -or $openCustom -eq 'y') {
            Start-Process "SADS_TEST_REPORT.html"
        }
    }
}

Write-Host ""
Write-Host "All done! 🎉" -ForegroundColor Green
Write-Host ""

Set-Location $PSScriptRoot
