# SADS Project - Testing Guide

Complete guide for running Playwright E2E tests and generating HTML reports.

---

## 🚀 Quick Start

### Option 1: Automated Test Runner (Recommended)

**Windows PowerShell:**
```powershell
.\run-playwright-tests.ps1
```

**Windows Command Prompt:**
```cmd
run-playwright-tests.bat
```

This script will:
1. ✅ Check if servers are running
2. ✅ Start backend and frontend servers automatically
3. ✅ Wait for servers to be ready
4. ✅ Run all Playwright tests
5. ✅ Generate HTML report
6. ✅ Open report in browser (optional)
7. ✅ Clean up servers (optional)

### Option 2: Manual Testing

**Step 1: Start Servers**
```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm run dev
```

**Step 2: Run Tests**
```bash
cd playwright-tests
npx playwright test
```

**Step 3: View Report**
```bash
npx playwright show-report
```

---

## 📋 Prerequisites

### Required Software
- ✅ Node.js 16+ and npm
- ✅ PowerShell (Windows) or Bash (Linux/Mac)
- ✅ Modern web browser (Chrome, Firefox, or Safari)

### Required Setup
1. **Install Dependencies**
   ```bash
   # Root dependencies
   npm install
   
   # Backend dependencies
   cd backend
   npm install
   
   # Frontend dependencies
   cd ../frontend
   npm install
   
   # Playwright dependencies
   cd ../playwright-tests
   npm install
   npx playwright install
   ```

2. **Configure Environment**
   ```bash
   # Backend .env
   cp backend/env-template.txt backend/.env
   # Edit backend/.env with your credentials
   
   # Playwright .env
   cp playwright-tests/.env.example playwright-tests/.env
   # Edit with test user credentials
   ```

3. **Create Test Users**
   
   You need to create test users in your database:
   
   **Admin User:**
   - Email: `admin@test.com`
   - Password: `password123`
   - Role: `admin`
   
   **Manager User:**
   - Email: `manager@test.com`
   - Password: `password123`
   - Role: `manager`
   
   You can create these users via:
   - Registration page (http://localhost:5173/register)
   - MongoDB directly
   - Backend API

---

## 🧪 Test Suites

### Available Test Files

1. **01-auth.spec.ts** - Authentication Tests
   - Login functionality
   - Registration
   - Google OAuth
   - Password validation
   - Session management

2. **02-manager-dashboard.spec.ts** - Manager Dashboard Tests
   - Dashboard navigation
   - Manager-specific features
   - Detection viewing
   - Profile management

3. **03-admin-dashboard.spec.ts** - Admin Dashboard Tests
   - Admin navigation
   - User management
   - System statistics
   - Admin-only features

4. **04-detections-notifications.spec.ts** - Detection System Tests
   - Detection creation
   - Notification system
   - Alert preferences
   - Detection filtering

5. **05-camera-detection.spec.ts** - Camera Detection Tests
   - Browser camera access
   - Real-time detection
   - Image capture
   - Detection accuracy

---

## 🎯 Running Specific Tests

### Run Single Test File
```bash
cd playwright-tests
npx playwright test tests/01-auth.spec.ts
```

### Run Specific Browser
```bash
# Chrome only
npx playwright test --project=chromium

# Firefox only
npx playwright test --project=firefox

# Safari only
npx playwright test --project=webkit
```

### Run in Debug Mode
```bash
npx playwright test --debug
```

### Run in UI Mode
```bash
npx playwright test --ui
```

### Run with Headed Browser (See the browser)
```bash
npx playwright test --headed
```

---

## 📊 Test Reports

### Playwright HTML Report (Default)

Generated automatically after test run:
```bash
# View report
npx playwright show-report

# Report location
playwright-tests/playwright-report/index.html
```

### Custom Enhanced Report

Generate a custom comprehensive HTML report:
```bash
# Run tests first
cd playwright-tests
npx playwright test

# Generate custom report
cd ..
node generate-test-report.js

# Report location
SADS_TEST_REPORT.html
```

The custom report includes:
- ✅ Beautiful UI with statistics
- ✅ Pass/Fail rates with progress bars
- ✅ Test duration metrics
- ✅ Browser coverage
- ✅ Detailed test results by suite
- ✅ Error messages for failed tests
- ✅ Print-friendly layout

---

## 🔧 Configuration

### Playwright Configuration

Edit `playwright-tests/playwright.config.ts`:

```typescript
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  retries: 0,  // Change to 2 for CI
  workers: undefined,  // Change to 1 for CI
  
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  
  timeout: 60000,  // 60 seconds per test
  
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'Mobile Chrome', use: { ...devices['Pixel 5'] } },
    { name: 'Mobile Safari', use: { ...devices['iPhone 12'] } },
  ],
});
```

### Test Environment Variables

Edit `playwright-tests/.env`:

```env
# Test User Credentials
TEST_ADMIN_EMAIL=admin@test.com
TEST_ADMIN_PASSWORD=password123

TEST_MANAGER_EMAIL=manager@test.com
TEST_MANAGER_PASSWORD=password123

# URLs
FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:5000
```

---

## 🐛 Troubleshooting

### Issue: Servers Not Starting

**Solution:**
```bash
# Check if ports are in use
netstat -ano | findstr :5000
netstat -ano | findstr :5173

# Kill processes if needed
taskkill /PID <process_id> /F

# Or use the stop script
.\stop-dev.ps1
```

### Issue: Tests Failing Due to Timeout

**Solution:**
```typescript
// Increase timeout in playwright.config.ts
timeout: 120000,  // 2 minutes

// Or in specific test
test('my test', async ({ page }) => {
  test.setTimeout(120000);
  // test code
});
```

### Issue: Browser Not Installed

**Solution:**
```bash
cd playwright-tests
npx playwright install
```

### Issue: Test Users Don't Exist

**Solution:**
1. Start the application
2. Go to http://localhost:5173/register
3. Create admin and manager users
4. Update `.env` with correct credentials

### Issue: Database Connection Failed

**Solution:**
1. Check `backend/.env` has correct MongoDB URI
2. Verify internet connection
3. Check MongoDB Atlas IP whitelist
4. Restart backend server

---

## 📈 Best Practices

### Writing Tests

1. **Use Page Objects**
   ```typescript
   // Good
   const loginPage = new LoginPage(page);
   await loginPage.login(email, password);
   
   // Avoid
   await page.fill('#email', email);
   await page.fill('#password', password);
   await page.click('button[type="submit"]');
   ```

2. **Use Descriptive Test Names**
   ```typescript
   // Good
   test('should display error message for invalid email format', async ({ page }) => {
     // test code
   });
   
   // Avoid
   test('test1', async ({ page }) => {
     // test code
   });
   ```

3. **Clean Up After Tests**
   ```typescript
   test.afterEach(async ({ page }) => {
     // Clean up test data
     await page.evaluate(() => localStorage.clear());
   });
   ```

4. **Use Fixtures for Common Setup**
   ```typescript
   test.beforeEach(async ({ page }) => {
     await page.goto('/');
     // Common setup
   });
   ```

### Running Tests in CI/CD

```yaml
# Example GitHub Actions workflow
name: Playwright Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - name: Install dependencies
        run: npm ci
      - name: Install Playwright
        run: npx playwright install --with-deps
      - name: Run tests
        run: npx playwright test
      - name: Upload report
        uses: actions/upload-artifact@v3
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
```

---

## 📚 Additional Resources

### Playwright Documentation
- Official Docs: https://playwright.dev/
- API Reference: https://playwright.dev/docs/api/class-playwright
- Best Practices: https://playwright.dev/docs/best-practices

### SADS Project Documentation
- Project Analysis: `PROJECT_ANALYSIS.md`
- Testing Report: `TESTING_REPORT.md`
- Test Results: `TEST_RESULTS_SUMMARY.md`
- UML Diagrams: `UML_DIAGRAMS_README.md`

---

## 🎯 Test Coverage Goals

### Current Coverage
- **E2E Tests**: 5 test suites
- **Browsers**: 5 (Chrome, Firefox, Safari, Mobile Chrome, Mobile Safari)
- **Features**: Authentication, Dashboard, Detection, Notifications, Camera

### Target Coverage
- ✅ All critical user flows
- ✅ All user roles (Admin, Manager)
- ✅ All major features
- ✅ Cross-browser compatibility
- ✅ Mobile responsiveness

---

## 💡 Tips & Tricks

### Speed Up Tests
```bash
# Run tests in parallel
npx playwright test --workers=4

# Run only changed tests
npx playwright test --only-changed
```

### Debug Failed Tests
```bash
# Run with debug mode
npx playwright test --debug

# Run specific test
npx playwright test tests/01-auth.spec.ts:10
```

### Generate Test Code
```bash
# Record test actions
npx playwright codegen http://localhost:5173
```

### View Test Traces
```bash
# Open trace viewer
npx playwright show-trace trace.zip
```

---

## 📞 Support

For testing issues:
1. Check this guide
2. Review Playwright documentation
3. Check test files for examples
4. Review error messages in reports

---

**Last Updated**: February 7, 2026  
**Project**: Smart Animal Deterrent System (SADS)  
**Test Framework**: Playwright
