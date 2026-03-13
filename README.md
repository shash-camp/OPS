# Playwright Automation - Operations Portal

Playwright TypeScript automation framework for Operations Portal testing with Page Object Model (POM).

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)

### Setup Steps

```bash
# 1. Install dependencies
npm install

# 2. Install Playwright browsers
npx playwright install

# 3. Install Oracle database driver (optional - for DB validation)
# Download Oracle Instant Client from:
# https://www.oracle.com/database/technologies/instant-client/downloads.html
# - Extract to: C:\oracle\instantclient_19_23
# - Add to PATH or set ORACLE_CLIENT_PATH in .env.test

npm install oracledb
npm i --save-dev @types/oracledb

# Add your credentials to .env file
```

## ⚙️ Environment Variables

Create `.env.test` file with these variables:

```env
# Application URL
BASE_URL=https://your-portal-url.com

# Login Credentials
LOGIN_USER=your_username
LOGIN_PASS=your_password

# Timeouts
LOGIN_TIMEOUT_MS=50000

# Selectors
POST_LOGIN_READY_SELECTOR=#landing-title-bar
PORTAL_CONTENT_IFRAME=

# API Configuration
API_BASE_URL=http://your-api-url:8080

# Database (optional - for validation)
DB_HOST=your_db_host
DB_PORT=1521
DB_SERVICE_NAME=your_service
DB_USERNAME=your_db_user
DB_PASSWORD=your_db_pass
DB_SCHEMA=your_schema
ORACLE_CLIENT_PATH=C:\oracle\instantclient_19_23

# Test Data
CALENDAR_NAME_PREFIX=Ademo

# Logging (see below)
LOG_LEVEL=info
```

**⚠️ Security:** Never commit `.env.test` file - it's gitignored!

## 📁 Project Structure

```
Automation/
├── src/
│   ├── pages/                      # Page Object Models
│   │   ├── LoginPage.ts            # Login page
│   │   ├── topNav.component.ts     # Top navigation
│   │   ├── dashboards.page.ts      # Dashboards page
│   │   ├── operationalHours.page.ts # Operational Hours
│   │   └── forecasting-admin.page.ts # Forecasting Admin
│   └── utils/
│       ├── database.helper.ts      # Oracle DB helper
│       └── logger.ts               # Logging utility
├── tests/
│   ├── login.spec.ts               # Login tests
│   ├── dashboards-operationalHours.spec.ts
│   └── forecasting-admin.spec.ts   # Calendar tests
├── .env.test                       # Environment config (gitignored)
└── playwright.config.ts            # Playwright config
```

## 🎯 What Each Section Handles

### **LoginPage** (`src/pages/LoginPage.ts`)
- RSA authentication login
- Credentials input and submission
- Post-login validation

### **Dashboards** (`src/pages/dashboards.page.ts`)
- Dashboard links validation (10 links)
- Navigation to different modules
- Iframe handling for embedded content

### **Forecasting Admin** (`src/pages/forecasting-admin.page.ts`)
- Calendar creation, update, copy operations
- Success message validation
- API and database validation
- Calendar year copy functionality

### **Operational Hours** (`src/pages/operationalHours.page.ts`)
- Operational hours management UI
- Schedule configuration

### **Database Helper** (`src/utils/database.helper.ts`)
- Oracle database connectivity
- Test data validation
- Automated cleanup after tests

## 📊 Log Levels

Control log output using `LOG_LEVEL` environment variable:

| Level | What You See | When to Use |
|-------|-------------|-------------|
| **silent** | No logs | Production deployment |
| **error** | Errors only | Production monitoring |
| **warn** | Warnings + Errors | Staging environment |
| **info** | Progress + Warnings + Errors | Normal test runs (DEFAULT) |
| **debug** | Everything (detailed) | Troubleshooting failures |

### Examples:

```typescript
import { logger } from '../src/utils/logger';

logger.info('[STEP 1] Creating calendar');        // Test progress
logger.debug('[API] Response:', data);             // Detailed info
logger.warn('[Performance] Slow response');        // Warning
logger.error('[Error] Test failed:', error);       // Failures
```

**Set in `.env.test`:**
```env
LOG_LEVEL=info    # For normal runs
LOG_LEVEL=debug   # For debugging
LOG_LEVEL=silent  # For production
```

## 🧪 Running Tests

```bash
# Run all tests
npx playwright test

# Run specific test file
npx playwright test tests/login.spec.ts
npx playwright test tests/forecasting-admin.spec.ts

# Run with visible browser
npx playwright test --headed

# Debug mode (step through tests)
npx playwright test --debug

# View test report
npx playwright show-report

# Run specific browser
npx playwright test --project=chromium
```

## 📚 Resources

- [Playwright Documentation](https://playwright.dev)
- [TypeScript Documentation](https://www.typescriptlang.org)
- [Page Object Model Pattern](https://playwright.dev/docs/pom)

---

**Made with ❤️ using Playwright + TypeScript**
