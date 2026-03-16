# 🧪 How to Run SADS Playwright Tests

Quick guide to run E2E tests and generate HTML reports.

---

## ⚡ Quick Start (Easiest Method)

### Windows Users

**Double-click one of these files:**
- `run-playwright-tests.bat` - Full automated test runner
- `test-and-report.ps1` - Tests + Custom report

**Or run in PowerShell:**
```powershell
.\run-playwright-tests.ps1
```

**Or run in Command Prompt:**
```cmd
run-playwright-tests.bat
```

That's it! The script will:
1. ✅ Start backend and frontend servers
2. ✅ Run all Playwright tests
3. ✅ Generate HTML report
4. ✅ Open report in browser
5. ✅ Clean up (optional)

---

## 📋 What You Need

### Before Running Tests

1. **Install Node.js** (if not installed)
   - Download from: https://nodejs.org/
   - Version 16 or higher

2. **Install Dependencies** (first time only)
   ```bash
   # In project root
   npm install
   
   # In backend folder
   cd backend
   npm install
   
   # In frontend folder
   cd ../frontend
   npm install
   
   # In playwright-tests folder
   cd ../playwright-tests
   npm install
   npx playwright install
   ```

3. **Configure Backend** (if not done)
   ```bash
   # Copy environment template
   copy backend\env-template.txt backend\.env
   
   # Edit backend\.env with your MongoDB URI and other settings
   ```

4. **Create Test Users** (important!)
   
   Start the app and create these users:
   
   **Admin User:**
   - Email: `admin@test.com`
   - Password: `password123`
   - Role: Admin
   
   **Manager User:**
   - Email: `manager@test.com`
   - Password: `password123`
   - Role: Manager
   
   Or edit `playwright-tests\.env` with your existing user credentials.

---

## 🎯 Running Tests

### Method 1: Automated Script (Recommended)

**PowerShell:**
```powershell
.\run-playwright-tests.ps1
```

**Features:**
- ✅ Automatically starts servers
- ✅ Waits for servers to be ready
- ✅ Runs all tests
- ✅ Generates HTML report
- ✅ Opens report in browser
- ✅ Optionally stops servers

### Method 2: Manual Steps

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
# Terminal 3: Tests
cd playwright-tests
npx playwright test
```

**Step 3: View Report**
```bash
npx playwright show-report
```

### Method 3: Quick Test & Custom Report

```powershell
.\test-and-report.ps1
```

This runs tests AND generates a beautiful custom HTML report.

---

## 📊 Viewing Reports

### Playwright HTML Report (Default)

After tests run:
```bash
cd playwright-tests
npx playwright show-report
```

Or open manually:
```
playwright-tests\playwright-report\index.html
```

### Custom Enhanced Report

Generate custom report:
```bash
node generate-test-report.js
```

Then open:
```
SADS_TEST_REPORT.html
```

The custom report includes:
- 📊 Beautiful statistics dashboard
- 📈 Pass/fail rates with progress bars
- ⏱️ Test duration metrics
- 🌐 Browser coverage
- 📝 Detailed test results
- ❌ Error messages for failures

---

## 🎨 Test Options

### Run Specific Browser

```bash
cd playwright-tests

# Chrome only
npx playwright test --project=chromium

# Firefox only
npx playwright test --project=firefox

# Safari only
npx playwright test --project=webkit
```

### Run Specific Test File

```bash
# Authentication tests only
npx playwright test tests/01-auth.spec.ts

# Camera detection tests only
npx playwright test tests/05-camera-detection.spec.ts
```

### Run in Debug Mode

```bash
npx playwright test --debug
```

### Run with Visible Browser

```bash
npx playwright test --headed
```

### Run in UI Mode (Interactive)

```bash
npx playwright test --ui
```

---

## 🐛 Troubleshooting

### Problem: "Port already in use"

**Solution:**
```powershell
# Stop all servers
.\stop-dev.ps1

# Or manually kill processes
netstat -ano | findstr :5000
taskkill /PID <process_id> /F
```

### Problem: "Test users not found"

**Solution:**
1. Start the application
2. Register users at http://localhost:5173/register
3. Use credentials:
   - Admin: `admin@test.com` / `password123`
   - Manager: `manager@test.com` / `password123`

### Problem: "Cannot connect to backend"

**Solution:**
1. Check backend is running: http://localhost:5000/api/health
2. Check `backend\.env` has correct MongoDB URI
3. Restart backend server

### Problem: "Playwright not installed"

**Solution:**
```bash
cd playwright-tests
npm install
npx playwright install
```

### Problem: "Tests timing out"

**Solution:**
- Increase timeout in `playwright.config.ts`
- Check servers are running properly
- Check internet connection (for MongoDB Atlas)

---

## 📁 Output Files

After running tests, you'll find:

```
📁 Project Root
├── 📄 SADS_TEST_REPORT.html          # Custom HTML report
│
└── 📁 playwright-tests
    ├── 📄 test-results.json          # JSON results
    │
    ├── 📁 playwright-report
    │   └── 📄 index.html              # Playwright HTML report
    │
    └── 📁 test-results
        ├── 📸 Screenshots (on failure)
        ├── 🎥 Videos (on failure)
        └── 📊 Traces (on retry)
```

---

## ✅ What Gets Tested

### Test Suites (5 files)

1. **Authentication** (`01-auth.spec.ts`)
   - Login/Logout
   - Registration
   - Google OAuth
   - Password validation

2. **Manager Dashboard** (`02-manager-dashboard.spec.ts`)
   - Dashboard navigation
   - Detection viewing
   - Profile management

3. **Admin Dashboard** (`03-admin-dashboard.spec.ts`)
   - User management
   - System statistics
   - Admin features

4. **Detections & Notifications** (`04-detections-notifications.spec.ts`)
   - Detection creation
   - Notification system
   - Alert preferences

5. **Camera Detection** (`05-camera-detection.spec.ts`)
   - Browser camera
   - Real-time detection
   - Image capture

### Browsers Tested

- ✅ Chrome (Desktop)
- ✅ Firefox (Desktop)
- ✅ Safari (Desktop)
- ✅ Chrome (Mobile - Pixel 5)
- ✅ Safari (Mobile - iPhone 12)

---

## 🎯 Expected Results

### Healthy Test Run

```
✅ Total Tests: 50+
✅ Passed: 45+ (90%+)
✅ Failed: 0-5 (minor issues)
✅ Duration: 2-5 minutes
✅ Browsers: 5 (all passing)
```

### Common Failures (Non-Critical)

- Google OAuth tests (if not configured)
- Camera tests (if camera not available)
- Notification tests (if Twilio not configured)

These are expected if external services aren't set up.

---

## 💡 Tips

### Speed Up Tests

```bash
# Run in parallel (faster)
npx playwright test --workers=4

# Run single browser (fastest)
npx playwright test --project=chromium
```

### Debug Specific Test

```bash
# Run one test in debug mode
npx playwright test tests/01-auth.spec.ts --debug
```

### Generate Test Code

```bash
# Record your actions as test code
npx playwright codegen http://localhost:5173
```

### Keep Servers Running

When running multiple test sessions:
1. Start servers once: `.\start-dev.ps1`
2. Run tests multiple times: `cd playwright-tests && npx playwright test`
3. Stop servers when done: `.\stop-dev.ps1`

---

## 📞 Need Help?

1. **Check Documentation:**
   - `TESTING_GUIDE.md` - Comprehensive testing guide
   - `PROJECT_ANALYSIS.md` - Full project analysis
   - `TESTING_REPORT.md` - Testing status report

2. **Check Logs:**
   - Backend console output
   - Frontend console output
   - Playwright test output

3. **Common Issues:**
   - Servers not running → Use `.\start-dev.ps1`
   - Test users missing → Create via registration
   - Ports in use → Use `.\stop-dev.ps1`

---

## 🎉 Success!

If you see:
```
✅ Tests completed
✅ HTML report generated
✅ All critical tests passing
```

Your SADS application is working correctly! 🎊

---

**Quick Commands Summary:**

```powershell
# Easiest way - Run everything
.\run-playwright-tests.ps1

# Or with custom report
.\test-and-report.ps1

# Manual way
.\start-dev.ps1                    # Start servers
cd playwright-tests
npx playwright test                # Run tests
npx playwright show-report         # View report
cd ..
.\stop-dev.ps1                     # Stop servers
```

---

**Last Updated**: February 7, 2026  
**Project**: SADS - Smart Animal Deterrent System
