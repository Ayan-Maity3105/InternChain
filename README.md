# InternChain

An internship lifecycle management platform with blockchain-based certificate verification and AI-powered performance analytics.

## Problem

Managing intern data, tasks and performance manually is slow and hard to track, and certificates are hard to verify. InternChain brings the whole lifecycle into one digital system.

## Features

**Company web dashboard**
- Company registration and login
- Internship setup, intern onboarding (OTP by email) and enrollment
- Task management and mentor feedback
- Insights, certificate ledger and audit log

**Intern mobile app**
- Login and first-time password setup
- Tasks with status tracking and mentor feedback
- Performance report with PDF download
- Certificate with QR code and PDF download

**Public verification**
- Scan a certificate QR code to verify it, no login needed

## How certificate verification works

1. A SHA-256 hash of the certificate is stored on the blockchain; other details are stored in MySQL.
2. The QR code carries that hash.
3. The backend checks the hash on the blockchain and, if valid, fetches the details from MySQL.
4. Each verification attempt is logged.

## AI performance analytics

An LLM generates a readiness score, strengths and areas for improvement using mentor scores and feedback. It depends on the quality and fairness of that input.

## Tech stack

| Layer | Technology |
|---|---|
| Backend | Java 21, Spring Boot 3.5, Maven, JWT |
| Web | React, Vite, Tailwind CSS, Axios |
| Mobile | Flutter, Riverpod, Dio |
| Database | MySQL |
| Blockchain | Solidity, Web3j, Ganache |
| AI | LLM API |

## Project structure

```
InternChain/
├── backend/            # Spring Boot API
├── company-dashboard/  # React web app
├── intern-app/         # Flutter app
├── smart-contract/     # Solidity contract
└── docs/
```

## Getting started

### Prerequisites
Java 21, Maven, MySQL, Ganache, Node.js, Flutter SDK

### Setup
1. Start MySQL and create the database.
2. Start Ganache and deploy the contract in `smart-contract/`.
3. Set the database, JWT, email, blockchain and LLM settings in the backend configuration. Never commit secrets.
4. Run the backend:
   ```bash
   cd backend
   mvn spring-boot:run
   ```
5. Run the dashboard:
   ```bash
   cd company-dashboard
   npm install
   npm run dev
   ```
6. Set the API base URL in the app (use your computer's LAN IP for a physical phone), then run:
   ```bash
   cd intern-app
   flutter pub get
   flutter run
   ```

## Screenshots

### 1) Company dashboard
![Company dashboard](docs/screenshots/dashboard.png)
### 2) Internship
![Internship](docs/screenshots/internships.png)
### 3) Intern
![Intern](docs/screenshots/interns.png)
### 4) Task
![Task](docs/screenshots/task.png)
### 5) Mentor Feedback
![Mentor Feedback](docs/screenshots/feedback.png)
### 6) Performance Report
![Performance Report](docs/screenshots/report.png)
### 6) Certificate
![Certificate](docs/screenshots/certificate.png)
### 7) Analytics
![Analytics](docs/screenshots/analytic1.png)
![Analytics](docs/screenshots/analytic2.png)
![Analytics](docs/screenshots/analytic3.png)
### 8) Home Screen - Intern
<img src="docs/screenshots/home-screen.png" alt="Intern app home" width="250">

### 9) Task Screen - Intern
<img src="docs/screenshots/task-screen.png" alt="Intern app task" width="250">

### 10) Certificate Screen - Intern
<img src="docs/screenshots/certificate-screen.png" alt="Intern app certificate" width="250">

### 11) Verification Screen - Intern
<img src="docs/screenshots/verification.png" alt="Intern app verify" width="250">

## Documentation
- [Project report](docs/InternChain_Report.pdf)

## Team

- **Ayan Maity**: Backend and React company dashboard ([GitHub](https://github.com/Ayan-Maity3105))
- **Shlok Acharya**: Intern App