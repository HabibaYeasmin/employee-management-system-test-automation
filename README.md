# Employee Management System - Full-Stack Development & Test Automation

An end-to-end quality engineering portfolio project demonstrating full-stack application development, automated testing, API validation, database testing, and continuous integration.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, JavaScript, Vite |
| Backend | Node.js, Express.js, REST APIs |
| Database | MySQL |
| Authentication | JWT, bcrypt |
| Test Automation | Playwright, Page Object Model |
| API Testing | Postman, Playwright |
| Performance Testing | Apache JMeter |
| Continuous Integration | GitHub Actions |
| Version Control | Git, GitHub |

## Application Features

- Backend-based user authentication
- Password hashing and JWT-protected APIs
- Employee creation, retrieval, update, and deletion
- Input validation and duplicate email handling
- Persistent employee data using MySQL
- Error handling and user feedback

## Application Architecture

React Frontend
       |
       | HTTP / REST API / JSON
       v
Node.js + Express Backend
       |
       | SQL Queries
       v
MySQL Database

## Testing and Quality Engineering

### UI Automation

Automated login and employee CRUD workflows using Playwright.

### API Testing

Validated REST API status codes, response data, error handling,
authentication, and employee operations.

### Database Validation

Used SQL queries to verify data persistence and CRUD operations.

### Boundary Value Analysis

Implemented parameterized tests for employee name lengths of
99, 100, and 101 characters.

### Concurrency Testing

Simulated simultaneous employee creation requests with the same
email address and verified duplicate prevention.

### Cross-Browser Testing

Executed six UI scenarios across Chromium, Firefox, and WebKit,
resulting in 18 successful browser-specific test executions.

### Performance Testing

Performed introductory API load testing using Apache JMeter
against the local backend health endpoint, evaluating response
time, throughput, percentile latency, and error rate.

## Automation Framework

The Playwright automation suite uses the Page Object Model
to improve code reusability and maintainability.

Test modules include:

- login.spec.js
- employee.spec.js
- api.spec.js
- concurrency.spec.js
- boundary.spec.js

The project includes 16 distinct automated test scenarios
across these five modules.

## Continuous Integration

GitHub Actions automatically validates code changes through
a reproducible CI workflow.

The pipeline performs:

1. Source code checkout
2. Node.js and dependency installation
3. MySQL service initialization
4. Database schema creation
5. Test administrator seeding
6. React application build
7. Playwright Chromium installation
8. Frontend and backend startup
9. Application readiness checks
10. Automated test execution
11. Test report and artifact uploads

## Project Structure

```text
employee-management-system/
├── .github/workflows/
├── backend/
│   ├── db.js
│   ├── server.js
│   ├── seed-admin.js
│   └── .env.example
├── database/
│   └── schema.sql
└── frontend/
    ├── src/
    ├── pages/
    ├── tests/
    └── playwright.config.js
```

## Local Setup

### Prerequisites

- Node.js 24
- npm
- MySQL
- Git

### Backend Setup

Copy `backend/.env.example` to `backend/.env`
and configure your own database and authentication credentials.

Execute `database/schema.sql` using MySQL Workbench
or a MySQL client.

From the backend directory:

```bash
npm ci
node seed-admin.js
npm start
```

Run the admin seed script once for a new database.

### Frontend Setup

From the frontend directory:

```bash
npm ci
npm run dev
```

Frontend: http://localhost:5173

Backend: http://localhost:5000

### Run Automated Tests

Keep the backend, frontend, and MySQL running.

Configure TEST_EMAIL and TEST_PASSWORD environment variables
with the credentials of your local test administrator.

From the frontend directory:

```bash
npx playwright install
npx playwright test login.spec.js employee.spec.js api.spec.js concurrency.spec.js boundary.spec.js --project=chromium
```

View the HTML test report:

```bash
npx playwright show-report
```

## Security Practices

- Environment-based credential configuration
- Password hashing using bcrypt
- JWT authentication
- Protected REST API endpoints
- Separate CI test database and credentials
- Sensitive environment files excluded from version control

This project is intended for learning and demonstration purposes,
not production use.

## Future Enhancements

- AWS cloud deployment
- Continuous deployment
- Load balancing and auto scaling
- Infrastructure monitoring
- Expanded performance and security testing
- Advanced test data management
- Code coverage reporting

## Author

Habiba Yeasmin

Software Quality Engineering | Software Development |
Test Automation | Applied AI/ML

- LinkedIn: https://www.linkedin.com/in/habiba-yeasmin/
- GitHub: https://github.com/HabibaYeasmin
