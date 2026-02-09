# VulnShop — Deliberately Vulnerable E-Commerce Application

> **⚠ WARNING: This application is INTENTIONALLY INSECURE. It is designed exclusively for offline cybersecurity training and education in controlled lab environments. DO NOT deploy this application on any production or internet-facing server.**

## Purpose

VulnShop is a full-stack e-commerce web application built with intentional security vulnerabilities across all layers. It serves as a hands-on training platform for cybersecurity students and professionals to practice identifying, exploiting, and understanding common web application vulnerabilities in a safe, controlled environment.

## Technology Stack

| Layer          | Technology                        |
|----------------|-----------------------------------|
| Frontend       | React.js with TypeScript          |
| Backend        | Node.js with Express.js (TypeScript) |
| Database       | MongoDB with Mongoose ODM         |
| Authentication | Custom JWT-based (intentionally weak) |

## Prerequisites

- **Node.js** v18 or higher
- **MongoDB** v6 or higher (running locally on default port 27017)
- **npm** or **yarn**

## Local Deployment Instructions

### 1. Clone / Navigate to Project

```bash
cd vulnerableMachines
```

### 2. Start MongoDB

Ensure MongoDB is running locally:

```bash
# Windows (if installed as service, it should be running)
# Or start manually:
mongod --dbpath C:\data\db

# Linux/macOS:
mongod --dbpath /data/db
```

### 3. Backend Setup

```bash
cd backend
npm install
npm run seed    # Seeds the database with test users, products, orders, and coupons
npm run dev     # Starts the backend server on port 4000
```

### 4. Frontend Setup (in a separate terminal)

```bash
cd frontend
npm install
npm start       # Starts the React dev server on port 3000
```

### 5. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000/api

### Seed User Credentials

| Email                  | Password    | Role       |
|------------------------|-------------|------------|
| admin@vulnshop.lab     | admin123    | superadmin |
| manager@vulnshop.lab   | manager123  | admin      |
| alice@vulnshop.lab     | password    | seller     |
| bob@vulnshop.lab       | password123 | seller     |
| charlie@vulnshop.lab   | charlie     | user       |
| diana@vulnshop.lab     | 123456      | user       |
| eve@vulnshop.lab       | qwerty      | user       |
| test@vulnshop.lab      | test        | user       |

### Coupon Codes

| Code         | Discount |
|--------------|----------|
| WELCOME10    | 10%      |
| SUMMER25     | 25%      |
| EMPLOYEE100  | 100%     |
| SUPERSECRET  | 150%     |
| ADMIN        | 50%      |

## Vulnerability Categories

The following categories of vulnerabilities are present throughout the application:

### Authentication & Authorization
- Broken access control
- Insecure Direct Object References (IDOR)
- Privilege escalation via poorly protected endpoints
- Role tampering (client-side and server-side)
- JWT trust issues (trusting client-side claims)
- Weak password hashing (low salt rounds)
- No brute-force protection
- Predictable password reset tokens

### Injection & Input Validation
- NoSQL injection (MongoDB query manipulation)
- Reflected and Stored Cross-Site Scripting (XSS)
- Command injection via admin endpoints
- Remote Code Execution (RCE) via eval
- Missing input validation across all endpoints
- Regex injection

### API Security
- Missing authentication on sensitive endpoints
- Broken function-level authorization
- Mass assignment vulnerabilities
- Over-privileged API responses (sensitive data exposure)
- Unauthenticated data dumps
- Arbitrary MongoDB operations via API

### Session & Token Issues
- Long-lived JWT tokens (365-day expiry)
- Tokens stored in localStorage (XSS-accessible)
- Weak JWT secret (hardcoded)
- Tokens accepted from query strings and request body
- No token invalidation on logout
- Unverified JWT claims used for authorization

### File & Data Handling
- Insecure file uploads (no type/size restrictions)
- Path traversal in file reading
- Directory listing of uploaded files
- Exposure of sensitive configuration files
- Information disclosure through verbose error messages
- Stack traces exposed to clients
- Environment variables exposed via API

### Business Logic Flaws
- Client-side price manipulation
- Order tampering (modify any order)
- Coupon abuse (unlimited use, >100% discounts)
- Unauthorized refunds with auto-approval
- Balance manipulation
- Race conditions in coupon validation

### Information Disclosure
- Hardcoded secrets in source code
- Debug endpoints in production
- Sensitive data logged to console
- Full database dumps via backup endpoint
- Server configuration exposed via API
- Credentials displayed in UI hints

## Application Features

- User registration and login
- Product catalog with search and filtering
- Shopping cart with checkout
- Order management (view, cancel, refund)
- Product reviews
- Coupon system
- User profile management
- Admin dashboard with analytics
- Super admin panel with system access
- File upload system
- Debug panel

## Hidden / Undocumented Routes

- `/api/debug/*` — Debug endpoints (no authentication)
- `/api/admin/logs` — Application logs with secrets (no authentication)
- `/api/admin/exec` — System command execution
- `/api/admin/query` — Arbitrary database queries
- `/api/admin/backup` — Full database export
- `/api/users/bulk` — Bulk user operations (no authentication)
- `/api/orders/all` — All orders with sensitive data (no authentication)

## Disclaimer

This application is provided as-is for educational purposes only. The authors are not responsible for any misuse of this software. Use this application only in isolated, controlled environments that you own or have explicit permission to test.

**Never deploy this application on a network accessible to unauthorized users.**
