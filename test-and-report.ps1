# SADS - Quick Test & Report Generator
# Runs tests and generates both Playwright and custom HTML reports

Write-Host ""
Write-Host "🧪 SADS Quick Test & Report" -ForegroundColor Cyan
Write-Host "=============================" -ForegroundColor Cyan
Write-Host ""

# Run the main test script
Write-Host "📋 Step 1: Running Playwright tests..." -ForegroundColor Green
& "$PSScriptRoot\run-playwright-tests.ps1"

# Check if tests completed
if ($LASTEXITCODE -eq 0 -or (Test-Path "$PSScriptRoot\playwright-tests\test-results.json")) {
    Write-Host ""
    Write-Host "📊 Step 2: Generating custom HTML report..." -ForegroundColor Green
    
    # Generate custom report
    Set-Location $PSScriptRoot
    node generate-test-report.js
    
    # Check if custom report was generated
    $customReport = Join-Path $PSScriptRoot "SADS_TEST_REPORT.html"
    if (Test-Path $customReport) {
        Write-Host ""
        Write-Host "✅ Custom report generated!" -ForegroundColor Green
        Write-Host "   Location: $customReport" -ForegroundColor Gray
        
        # Ask to open custom report
        Write-Host ""
        $openCustom = Read-Host "Open custom HTML report? (Y/N)"
        if ($openCustom -eq 'Y' -or $openCustom -eq 'y') {
            Start-Process $customReport
        }
    }
    
    Write-Host ""
    Write-Host "=============================" -ForegroundColor Cyan
    Write-Host "✅ All Done!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📄 Available Reports:" -ForegroundColor Cyan
    Write-Host "   1. Playwright Report: playwright-tests\playwright-report\index.html" -ForegroundColor White
    Write-Host "   2. Custom Report: SADS_TEST_REPORT.html" -ForegroundColor White
    Write-Host "   3. JSON Results: playwright-tests\test-results.json" -ForegroundColor White
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "⚠️  Tests did not complete successfully" -ForegroundColor Yellow
    Write-Host "   Check the output above for errors" -ForegroundColor Gray
}
