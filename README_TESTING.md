# 🧪 SADS Automated Testing System

Complete automated E2E testing with beautiful HTML reports for the Smart Animal Deterrent System.

---

## 🎯 What This Does

This automated testing system will:

1. ✅ **Start your servers** (backend + frontend)
2. ✅ **Run comprehensive E2E tests** (50+ tests across 5 browsers)
3. ✅ **Generate beautiful HTML reports** (2 formats)
4. ✅ **Open reports in your browser**
5. ✅ **Clean up automatically**

**All with one command!** 🚀

---

## ⚡ Quick Start

### Step 1: First Time Setup (5 minutes)

```bash
# Install all dependencies
npm install
cd backend && npm install
cd ../frontend && npm install
cd ../playwright-tests && npm install

# Install Playwright browsers
cd playwright-tests
npx playwright install
```

### Step 2: Create Test Users

Start your app and create these users:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@test.com | password123 |
| Manager | manager@test.com | password123 |

### Step 3: Run Tests

```powershell
# Just run this!
.\run-playwright-tests.ps1
```

That's it! ✨

---

## 📊 What You Get

### 1. Playwright HTML Report

![Playwright Report](https://playwright.dev/img/playwright-logo.svg)

**Features:**
- Interactive test results
- Screenshots on failure
- Videos on failure
- Trace viewer for debugging
- Filter by browser/status

**Location:** `playwright-tests/playwright-report/index.html`

### 2. Custom Enhanced Report

**Features:**
- 📊 Beautiful statistics dashboard
- 📈 Pass/fail progress bars
- ⏱️ Duration metrics
- 🌐 Browser coverage badges
- 📝 Detailed test results by suite
- ❌ Error messages displayed
- 🎨 Professional gradient design
- 🖨️ Print-friendly layout

**Location:** `SADS_TEST_REPORT.html`

---

## 🎯 Test Coverage

### Test Suites

| Suite | Tests | Coverage |
|-------|-------|----------|
| **Authentication** | 10+ | Login, Register, OAuth, Validation |
| **Manager Dashboard** | 10+ | Navigation, Detections, Profile |
| **Admin Dashboard** | 10+ | User Management, Statistics |
| **Detections & Notifications** | 10+ | Detection System, Alerts |
| **Camera Detection** | 10+ | Browser Camera, Real-time |

### Browsers Tested

- ✅ Chrome (Desktop)
- ✅ Firefox (Desktop)
- ✅ Safari (Desktop)
- ✅ Chrome Mobile (Pixel 5)
- ✅ Safari Mobile (iPhone 12)

### Expected Results

```
✅ Total Tests: 50+
✅ Pass Rate: 90%+
✅ Duration: 2-5 minutes
✅ Browsers: 5
```

---

## 🚀 Usage

### Automated (Recommended)

```powershell
# Full automated test run
.\run-playwright-tests.ps1

# With custom report generation
.\test-and-report.ps1

# Or double-click
run-playwright-tests.bat
```

### Manual

```bash
# Start servers
.\start-dev.ps1

# Run tests
cd playwright-tests
npx playwright test

# View report
npx playwright show-report

# Stop servers
cd ..
.\stop-dev.ps1
```

### Specific Tests

```bash
cd playwright-tests

# Single browser (faster)
npx playwright test --project=chromium

# Specific test file
npx playwright test tests/01-auth.spec.ts

# Debug mode
npx playwright test --debug

# UI mode (interactive)
npx playwright test --ui

# Headed mode (see browser)
npx playwright test --headed
```

---

## 📁 Files Created

### Scripts

| File | Purpose |
|------|---------|
| `run-playwright-tests.ps1` | Main automated test runner |
| `run-playwright-tests.bat` | Windows batch wrapper |
| `test-and-report.ps1` | Tests + custom report |
| `generate-test-report.js` | Custom HTML report generator |

### Documentation

| File | Content |
|------|---------|
| `HOW_TO_RUN_TESTS.md` | Quick start guide |
| `TESTING_GUIDE.md` | Comprehensive testing guide |
| `TEST_EXECUTION_SUMMARY.md` | What was created and why |
| `QUICK_TEST_REFERENCE.md` | Command reference card |
| `README_TESTING.md` | This file |

### Reports

| File | Description |
|------|-------------|
| `SADS_TEST_REPORT.html` | Custom enhanced HTML report |
| `playwright-tests/playwright-report/index.html` | Playwright HTML report |
| `playwright-tests/test-results.json` | JSON test results |

---

## 🎨 Report Features

### Playwright Report

```
✅ Interactive UI
✅ Filter by browser/status
✅ Screenshots on failure
✅ Videos on failure
✅ Trace viewer
✅ Test duration
✅ Retry information
```

### Custom Report

```
✅ Statistics dashboard
✅ Pass/fail progress bars
✅ Duration metrics
✅ Browser badges
✅ Test results by suite
✅ Error messages
✅ Professional design
✅ Print-friendly
```

---

## 🐛 Troubleshooting

### Common Issues

| Issue | Solution |
|-------|----------|
| Port already in use | Run `.\stop-dev.ps1` |
| Test users not found | Create users via registration |
| Cannot connect to backend | Check `backend/.env` MongoDB URI |
| Playwright not installed | Run `npx playwright install` |
| Tests timing out | Increase timeout in config |

### Quick Fixes

```powershell
# Stop all servers
.\stop-dev.ps1

# Reinstall Playwright
cd playwright-tests
npm install
npx playwright install

# Check server health
curl http://localhost:5000/api/health
curl http://localhost:5173
```

---

## ⚙️ Configuration

### Test Credentials

Edit `playwright-tests/.env`:

```env
TEST_ADMIN_EMAIL=admin@test.com
TEST_ADMIN_PASSWORD=password123
TEST_MANAGER_EMAIL=manager@test.com
TEST_MANAGER_PASSWORD=password123
```

### Playwright Config

Edit `playwright-tests/playwright.config.ts`:

```typescript
export default defineConfig({
  timeout: 60000,        // Test timeout
  retries: 0,            // Retry count
  workers: undefined,    // Parallel workers
  
  use: {
    baseURL: 'http://localhost:5173',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    // ... mobile devices
  ],
});
```

---

## 💡 Pro Tips

### Speed Up Testing

```bash
# Single browser (fastest)
npx playwright test --project=chromium

# Parallel execution
npx playwright test --workers=4

# Skip slow tests
npx playwright test --grep-invert @slow
```

### Debug Failed Tests

```bash
# Debug mode (step through)
npx playwright test --debug

# UI mode (interactive)
npx playwright test --ui

# Headed mode (see browser)
npx playwright test --headed

# Specific test
npx playwright test tests/01-auth.spec.ts:10
```

### Keep Servers Running

```powershell
# Start once
.\start-dev.ps1

# Run tests multiple times
cd playwright-tests
npx playwright test
npx playwright test
npx playwright test

# Stop when done
cd ..
.\stop-dev.ps1
```

### Generate Test Code

```bash
# Record actions as test code
npx playwright codegen http://localhost:5173
```

---

## 📈 CI/CD Integration

### GitHub Actions Example

```yaml
name: Playwright Tests
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      
      - name: Install dependencies
        run: |
          npm ci
          cd backend && npm ci
          cd ../frontend && npm ci
          cd ../playwright-tests && npm ci
      
      - name: Install Playwright
        run: |
          cd playwright-tests
          npx playwright install --with-deps
      
      - name: Run tests
        run: |
          cd playwright-tests
          npx playwright test
      
      - name: Upload report
        uses: actions/upload-artifact@v3
        if: always()
        with:
          name: playwright-report
          path: playwright-tests/playwright-report/
```

---

## 📚 Documentation

### Quick Reference

- **Quick Start**: `HOW_TO_RUN_TESTS.md`
- **Full Guide**: `TESTING_GUIDE.md`
- **Command Reference**: `QUICK_TEST_REFERENCE.md`
- **What Was Created**: `TEST_EXECUTION_SUMMARY.md`

### Project Documentation

- **Project Analysis**: `PROJECT_ANALYSIS.md`
- **Testing Report**: `TESTING_REPORT.md`
- **Test Results**: `TEST_RESULTS_SUMMARY.md`
- **UML Diagrams**: `UML_DIAGRAMS_README.md`

---

## ✅ Success Checklist

Before running tests:

- [ ] Node.js 16+ installed
- [ ] All dependencies installed
- [ ] Playwright browsers installed
- [ ] Backend `.env` configured
- [ ] Test users created
- [ ] Playwright `.env` configured
- [ ] Ports 5000 and 5173 available

After running tests:

- [ ] Tests completed successfully
- [ ] HTML reports generated
- [ ] Pass rate 90%+
- [ ] No critical failures
- [ ] Reports viewable in browser

---

## 🎉 You're All Set!

Just run:

```powershell
.\run-playwright-tests.ps1
```

And watch the magic happen! ✨

---

## 📞 Need Help?

1. **Read the guides**: Start with `HOW_TO_RUN_TESTS.md`
2. **Check troubleshooting**: See common issues above
3. **Review logs**: Check console output for errors
4. **Verify setup**: Ensure all prerequisites are met

---

## 🏆 What Makes This Special

✅ **Fully Automated** - One command does everything  
✅ **Beautiful Reports** - Professional HTML reports  
✅ **Cross-Browser** - Tests on 5 browsers  
✅ **Comprehensive** - 50+ tests covering all features  
✅ **Well Documented** - Multiple guides and references  
✅ **Easy to Use** - Double-click or one command  
✅ **Production Ready** - CI/CD integration examples  

---

**Project**: SADS - Smart Animal Deterrent System  
**Test Framework**: Playwright  
**Created**: February 7, 2026  
**Status**: ✅ Ready to Use
