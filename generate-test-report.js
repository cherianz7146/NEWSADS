/**
 * SADS Project - Enhanced Test Report Generator
 * Generates a comprehensive HTML report from Playwright test results
 */

const fs = require('fs');
const path = require('path');

// Paths
const resultsPath = path.join(__dirname, 'playwright-tests', 'test-results.json');
const outputPath = path.join(__dirname, 'SADS_TEST_REPORT.html');

// Check if results file exists
if (!fs.existsSync(resultsPath)) {
    console.error('❌ Test results file not found:', resultsPath);
    console.log('💡 Run Playwright tests first: npm test or npx playwright test');
    process.exit(1);
}

// Read test results
console.log('📖 Reading test results...');
const results = JSON.parse(fs.readFileSync(resultsPath, 'utf8'));

// Calculate statistics
const stats = {
    total: 0,
    passed: 0,
    failed: 0,
    skipped: 0,
    flaky: 0,
    duration: 0,
    browsers: new Set(),
    suites: {}
};

// Process test results
results.suites.forEach(suite => {
    processSuite(suite, stats);
});

function processSuite(suite, stats) {
    suite.specs.forEach(spec => {
        stats.total++;
        
        spec.tests.forEach(test => {
            const projectName = test.projectName || 'unknown';
            stats.browsers.add(projectName);
            
            // Determine test status
            if (test.status === 'expected') {
                stats.passed++;
            } else if (test.status === 'unexpected') {
                stats.failed++;
            } else if (test.status === 'skipped') {
                stats.skipped++;
            } else if (test.status === 'flaky') {
                stats.flaky++;
            }
            
            // Add duration
            stats.duration += test.results[0]?.duration || 0;
            
            // Group by suite
            const suiteName = suite.title || 'Unnamed Suite';
            if (!stats.suites[suiteName]) {
                stats.suites[suiteName] = {
                    total: 0,
                    passed: 0,
                    failed: 0,
                    tests: []
                };
            }
            
            stats.suites[suiteName].total++;
            if (test.status === 'expected') stats.suites[suiteName].passed++;
            if (test.status === 'unexpected') stats.suites[suiteName].failed++;
            
            stats.suites[suiteName].tests.push({
                title: spec.title,
                status: test.status,
                duration: test.results[0]?.duration || 0,
                error: test.results[0]?.error?.message || null,
                browser: projectName
            });
        });
    });
    
    // Process nested suites
    if (suite.suites) {
        suite.suites.forEach(nestedSuite => processSuite(nestedSuite, stats));
    }
}

// Calculate pass rate
const passRate = stats.total > 0 ? ((stats.passed / stats.total) * 100).toFixed(2) : 0;
const failRate = stats.total > 0 ? ((stats.failed / stats.total) * 100).toFixed(2) : 0;

// Format duration
function formatDuration(ms) {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    
    if (minutes > 0) {
        return `${minutes}m ${remainingSeconds}s`;
    }
    return `${seconds}s`;
}

// Generate HTML report
console.log('📝 Generating HTML report...');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SADS Test Report - ${new Date().toLocaleDateString()}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 20px;
            min-height: 100vh;
        }
        
        .container {
            max-width: 1400px;
            margin: 0 auto;
            background: white;
            border-radius: 20px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            overflow: hidden;
        }
        
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 40px;
            text-align: center;
        }
        
        .header h1 {
            font-size: 2.5em;
            margin-bottom: 10px;
            font-weight: 700;
        }
        
        .header p {
            font-size: 1.1em;
            opacity: 0.9;
        }
        
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            padding: 40px;
            background: #f8f9fa;
        }
        
        .stat-card {
            background: white;
            padding: 25px;
            border-radius: 15px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            text-align: center;
            transition: transform 0.3s ease;
        }
        
        .stat-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 8px 12px rgba(0, 0, 0, 0.15);
        }
        
        .stat-value {
            font-size: 3em;
            font-weight: bold;
            margin: 10px 0;
        }
        
        .stat-label {
            color: #6c757d;
            font-size: 0.9em;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        
        .stat-card.passed .stat-value { color: #28a745; }
        .stat-card.failed .stat-value { color: #dc3545; }
        .stat-card.total .stat-value { color: #667eea; }
        .stat-card.duration .stat-value { color: #17a2b8; font-size: 2em; }
        
        .progress-bar {
            width: 100%;
            height: 30px;
            background: #e9ecef;
            border-radius: 15px;
            overflow: hidden;
            margin: 20px 0;
        }
        
        .progress-fill {
            height: 100%;
            background: linear-gradient(90deg, #28a745 0%, #20c997 100%);
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: bold;
            transition: width 1s ease;
        }
        
        .suites-section {
            padding: 40px;
        }
        
        .suite {
            background: white;
            border: 2px solid #e9ecef;
            border-radius: 15px;
            margin-bottom: 30px;
            overflow: hidden;
            transition: all 0.3s ease;
        }
        
        .suite:hover {
            border-color: #667eea;
            box-shadow: 0 4px 12px rgba(102, 126, 234, 0.2);
        }
        
        .suite-header {
            background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
            padding: 20px 30px;
            cursor: pointer;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        
        .suite-title {
            font-size: 1.3em;
            font-weight: 600;
            color: #333;
        }
        
        .suite-stats {
            display: flex;
            gap: 20px;
            font-size: 0.9em;
        }
        
        .suite-stat {
            padding: 5px 15px;
            border-radius: 20px;
            font-weight: 600;
        }
        
        .suite-stat.passed {
            background: #d4edda;
            color: #155724;
        }
        
        .suite-stat.failed {
            background: #f8d7da;
            color: #721c24;
        }
        
        .suite-body {
            padding: 20px 30px;
        }
        
        .test-item {
            padding: 15px;
            margin: 10px 0;
            border-left: 4px solid #e9ecef;
            background: #f8f9fa;
            border-radius: 8px;
            transition: all 0.3s ease;
        }
        
        .test-item:hover {
            background: #e9ecef;
        }
        
        .test-item.passed {
            border-left-color: #28a745;
            background: #d4edda;
        }
        
        .test-item.failed {
            border-left-color: #dc3545;
            background: #f8d7da;
        }
        
        .test-item.skipped {
            border-left-color: #ffc107;
            background: #fff3cd;
        }
        
        .test-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 5px;
        }
        
        .test-title {
            font-weight: 600;
            color: #333;
        }
        
        .test-meta {
            display: flex;
            gap: 15px;
            font-size: 0.85em;
            color: #6c757d;
        }
        
        .test-browser {
            background: #667eea;
            color: white;
            padding: 3px 10px;
            border-radius: 12px;
            font-size: 0.8em;
        }
        
        .test-duration {
            color: #6c757d;
        }
        
        .test-error {
            margin-top: 10px;
            padding: 10px;
            background: #fff;
            border-radius: 5px;
            font-family: 'Courier New', monospace;
            font-size: 0.85em;
            color: #dc3545;
            white-space: pre-wrap;
            word-break: break-word;
        }
        
        .status-badge {
            padding: 5px 12px;
            border-radius: 20px;
            font-size: 0.8em;
            font-weight: 600;
            text-transform: uppercase;
        }
        
        .status-badge.passed {
            background: #28a745;
            color: white;
        }
        
        .status-badge.failed {
            background: #dc3545;
            color: white;
        }
        
        .status-badge.skipped {
            background: #ffc107;
            color: #333;
        }
        
        .browsers-section {
            padding: 20px 40px;
            background: #f8f9fa;
            border-top: 2px solid #e9ecef;
        }
        
        .browsers-list {
            display: flex;
            gap: 15px;
            flex-wrap: wrap;
            margin-top: 15px;
        }
        
        .browser-badge {
            background: white;
            padding: 10px 20px;
            border-radius: 25px;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
            font-weight: 600;
            color: #667eea;
        }
        
        .footer {
            background: #343a40;
            color: white;
            padding: 30px;
            text-align: center;
        }
        
        .footer p {
            margin: 5px 0;
            opacity: 0.8;
        }
        
        @media print {
            body {
                background: white;
                padding: 0;
            }
            
            .container {
                box-shadow: none;
            }
            
            .stat-card:hover,
            .suite:hover,
            .test-item:hover {
                transform: none;
                box-shadow: none;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <!-- Header -->
        <div class="header">
            <h1>🧪 SADS Test Report</h1>
            <p>Smart Animal Deterrent System - Playwright E2E Tests</p>
            <p style="margin-top: 10px; font-size: 0.9em;">Generated: ${new Date().toLocaleString()}</p>
        </div>
        
        <!-- Statistics Grid -->
        <div class="stats-grid">
            <div class="stat-card total">
                <div class="stat-label">Total Tests</div>
                <div class="stat-value">${stats.total}</div>
            </div>
            
            <div class="stat-card passed">
                <div class="stat-label">Passed</div>
                <div class="stat-value">${stats.passed}</div>
            </div>
            
            <div class="stat-card failed">
                <div class="stat-label">Failed</div>
                <div class="stat-value">${stats.failed}</div>
            </div>
            
            <div class="stat-card duration">
                <div class="stat-label">Duration</div>
                <div class="stat-value">${formatDuration(stats.duration)}</div>
            </div>
        </div>
        
        <!-- Progress Bar -->
        <div style="padding: 0 40px 20px 40px; background: #f8f9fa;">
            <h3 style="margin-bottom: 10px; color: #333;">Pass Rate: ${passRate}%</h3>
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${passRate}%;">
                    ${passRate}% Passed
                </div>
            </div>
        </div>
        
        <!-- Browsers Section -->
        <div class="browsers-section">
            <h3 style="color: #333; margin-bottom: 10px;">Tested Browsers</h3>
            <div class="browsers-list">
                ${Array.from(stats.browsers).map(browser => 
                    `<div class="browser-badge">${browser}</div>`
                ).join('')}
            </div>
        </div>
        
        <!-- Test Suites -->
        <div class="suites-section">
            <h2 style="margin-bottom: 30px; color: #333;">Test Suites</h2>
            
            ${Object.entries(stats.suites).map(([suiteName, suite]) => `
                <div class="suite">
                    <div class="suite-header">
                        <div class="suite-title">${suiteName}</div>
                        <div class="suite-stats">
                            <div class="suite-stat passed">${suite.passed} Passed</div>
                            ${suite.failed > 0 ? `<div class="suite-stat failed">${suite.failed} Failed</div>` : ''}
                        </div>
                    </div>
                    <div class="suite-body">
                        ${suite.tests.map(test => `
                            <div class="test-item ${test.status === 'expected' ? 'passed' : test.status === 'unexpected' ? 'failed' : 'skipped'}">
                                <div class="test-header">
                                    <div class="test-title">${test.title}</div>
                                    <span class="status-badge ${test.status === 'expected' ? 'passed' : test.status === 'unexpected' ? 'failed' : 'skipped'}">
                                        ${test.status === 'expected' ? '✓ Passed' : test.status === 'unexpected' ? '✗ Failed' : '⊘ Skipped'}
                                    </span>
                                </div>
                                <div class="test-meta">
                                    <span class="test-browser">${test.browser}</span>
                                    <span class="test-duration">⏱️ ${formatDuration(test.duration)}</span>
                                </div>
                                ${test.error ? `<div class="test-error">${test.error}</div>` : ''}
                            </div>
                        `).join('')}
                    </div>
                </div>
            `).join('')}
        </div>
        
        <!-- Footer -->
        <div class="footer">
            <p><strong>SADS Project</strong> - Smart Animal Deterrent System</p>
            <p>Test Framework: Playwright | Report Generated: ${new Date().toLocaleString()}</p>
            <p style="margin-top: 15px; font-size: 0.9em;">
                Total: ${stats.total} | Passed: ${stats.passed} | Failed: ${stats.failed} | Pass Rate: ${passRate}%
            </p>
        </div>
    </div>
</body>
</html>`;

// Write HTML file
fs.writeFileSync(outputPath, html, 'utf8');

console.log('✅ HTML report generated successfully!');
console.log('📄 Report location:', outputPath);
console.log('');
console.log('📊 Test Summary:');
console.log(`   Total Tests: ${stats.total}`);
console.log(`   Passed: ${stats.passed} (${passRate}%)`);
console.log(`   Failed: ${stats.failed} (${failRate}%)`);
console.log(`   Duration: ${formatDuration(stats.duration)}`);
console.log('');
console.log('🌐 Open the report in your browser to view detailed results.');
