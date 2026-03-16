# 🚀 SADS Testing - Quick Reference Card

## ⚡ Run Tests (Choose One)

```powershell
# Option 1: Full automated (Recommended)
.\run-playwright-tests.ps1

# Option 2: Double-click
run-playwright-tests.bat

# Option 3: With custom report
.\test-and-report.ps1
```

---

## 📊 View Reports

```powershell
# Playwright report
cd playwright-tests
npx playwright show-report

# Custom report (after generating)
start SADS_TEST_REPORT.html
```

---

## 🎯 Quick Commands

```powershell
# Start servers
.\start-dev.ps1

# Stop servers
.\stop-dev.ps1

# Run tests (manual)
cd playwright-tests
npx playwright test

# Generate custom report
node generate-test-report.js

# Debug mode
npx playwright test --debug

# UI mode
npx playwright test --ui

# Single browser
npx playwright test --project=chromium
```

---

## ✅ Prerequisites Checklist

- [ ] Node.js 16+ installed
- [ ] Dependencies installed: `npm install` (in root, backend, frontend, playwright-tests)
- [ ] Playwright browsers: `npx playwright install`
- [ ] Backend `.env` configured
- [ ] Test users created:
  - admin@test.com / password123
  - manager@test.com / password123
- [ ] Playwright `.env` configured

---

## 🐛 Quick Fixes

```powershell
# Port in use
.\stop-dev.ps1

# Playwright not installed
cd playwright-tests
npx playwright install

# Missing dependencies
npm install
cd backend && npm install
cd ../frontend && npm install
cd ../playwright-tests && npm install
```

---

## 📁 Important Files

```
run-playwright-tests.ps1          → Main test runner
HOW_TO_RUN_TESTS.md              → Quick guide
TESTING_GUIDE.md                 → Full guide
SADS_TEST_REPORT.html            → Custom report
playwright-tests/playwright-report/index.html → Playwright report
```

---

## 🎯 Expected Results

- **Total Tests**: 50+
- **Pass Rate**: 90%+
- **Duration**: 2-5 minutes
- **Browsers**: 5 (Chrome, Firefox, Safari, Mobile Chrome, Mobile Safari)

---

## 💡 Pro Tips

- Keep servers running for multiple test runs
- Use `--project=chromium` for faster single-browser testing
- Use `--debug` to troubleshoot failures
- Use `--ui` for interactive testing

---

**Need Help?** Read `HOW_TO_RUN_TESTS.md` or `TESTING_GUIDE.md`
