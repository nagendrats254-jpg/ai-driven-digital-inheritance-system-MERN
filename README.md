# AI-Driven Digital Asset Transfer System (ADATS)

[![Node.js](https://img.shields.io/badge/Node.js-16%2B-green)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express.js-4.x-orange)](https://expressjs.com/)
[![React](https://img.shields.io/badge/React-18%2B-blue)](https://reactjs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-brightgreen)](https://www.mongodb.com/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6-yellow)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![CI](https://github.com/nagendrats254-jpg/ai-driven-digital-inheritance-system-MERN/actions/workflows/node-ci.yml/badge.svg?branch=main)](https://github.com/nagendrats254-jpg/ai-driven-digital-inheritance-system-MERN/actions)

A concise, academic prototype demonstrating an end-to-end digital-asset legacy management workflow.

## 📌 Overview

ADATS (AI-Driven Digital Asset Transfer System) is a full-stack prototype that demonstrates how a service could manage digital assets and perform automated transfer workflows when an account becomes inactive. It is intended as an academic / portfolio project and implements server-side inactivity detection, nominee management, asset cataloging, explainable risk/ethical evaluation, and a simulated transfer and blockchain-record workflow.

Intended users: demonstrators, evaluators, and developers reviewing the prototype.

Overall workflow (high-level):
- User registration & authentication
- Register digital assets and a nominee (beneficiary)
- Server-side inactivity monitoring advances the user's inactivity state (WARNING → FINAL_VERIFICATION → INACTIVE)
- Risk and ethical evaluation determines whether transfers may proceed
- Transfer workflow creates transfer records and simulates blockchain transaction records
- Simulated email notifications are persisted as events (no external provider used by default)

## 🎯 Objectives

- Provide a working prototype of an automated legacy-transfer workflow for digital assets.
- Demonstrate explainable, rule-based risk/ethical evaluation.
- Implement server-side inactivity detection and a state machine for transfer initiation.
- Keep the system modular so simulation components (email, blockchain, scoring) can be replaced later.

## ✨ Key Features

- Authentication: register/login with JWTs and password hashing (bcrypt).
- Digital asset management: CRUD endpoints to manage assets tied to a user.
- Nominee management: register a nominee and mark verification status (prototype: in-app verification).
- Inactivity monitoring: server-side scanner advances inactivity states based on configurable thresholds.
- Risk & ethical evaluation: rule-based, explainable scorer producing activity score and decision.
- Transfer workflow: creates transfer records per asset and simulates blockchain transaction records.
- Email simulation: rendered email templates are stored as `EmailEvent` documents (no external provider).
- Admin routes: some endpoints support admin-level operations (viewing all records).

## 🏗️ System Architecture

React frontend
	↓
Node.js + Express.js REST API
	↓
MongoDB (Mongoose models)
	↓
Application workflows: inactivity scanner, risk evaluator, transfer service, simulated blockchain/email

```mermaid
flowchart TD
	A[React Frontend] --> B[Express REST API]
	B --> C[(MongoDB)]
	subgraph Services
		B --> D[Inactivity Scanner]
		B --> E[Risk / Ethical Evaluator]
		B --> F[Transfer Service]
		B --> G[Email Simulation]
		B --> H[Blockchain Simulation]
	end
```

## 🔄 Application Workflow

The implemented end-to-end workflow (as present in the codebase):

User Registration/Login
	↓
Digital Asset Management (register assets)
	↓
Nominee Management (assign nominee and verify in-app)
	↓
Activity/Inactivity Monitoring (server-side thresholds)
	↓
Verification stages (WARNING_SENT → FINAL_VERIFICATION → INACTIVE)
	↓
Risk/Ethical Evaluation (rule-based, feature-weighted)
	↓
Transfer Workflow (creates `Transfer` records per asset)
	↓
Blockchain Transaction Simulation (creates `BlockchainTransaction` records)


## 🧠 AI / Inactivity Detection

- The project uses a rule-based, explainable scorer rather than a trained ML model.
- Activity tracking: `User.lastActivityAt` is the server-side timestamp of last activity.
- Thresholds are configurable via environment variables (`WARNING_AFTER_MINUTES`, `FINAL_VERIFICATION_AFTER_MINUTES`, `INACTIVE_AFTER_MINUTES`).
- Inactivity state machine: `ACTIVE -> WARNING_SENT -> FINAL_VERIFICATION -> INACTIVE -> TRANSFER_PENDING -> TRANSFER_COMPLETED`.
- Warning stage: the server sends a simulated inactivity warning email (persisted as `EmailEvent`).
- Final verification: another simulated email is sent requesting confirmation.
- Inactive stage: if nominee exists, a nominee notification is simulated and the transfer workflow may start depending on risk evaluation.
- Scheduler: a simple `setInterval` scanner (`backend/src/jobs/inactivityJob.js`) evaluates users periodically (configurable `INACTIVITY_SCAN_INTERVAL_SECONDS`) and advances states when thresholds are crossed. This is a prototype scheduler suitable for demonstrational use.

## 🔐 Authentication & Security

- Passwords: hashed with `bcryptjs` before storing (`passwordHash`).
- Authentication: JWT tokens signed using a secret configured by `JWT_SECRET` and expiry `JWT_EXPIRES_IN`.
- Protected routes: server middleware `requireAuth` validates `Authorization: Bearer <token>` and populates `req.user`.
- Role-based checks: `requireRole` helper supports `USER` and `ADMIN` roles.
- Input validation: request bodies are validated server-side with `zod` schemas.
- CORS: a `CLIENT_ORIGIN` env variable is available in the backend config for configuring allowed origins.

## 💾 Database Design (MongoDB / Mongoose)

Key models implemented in `backend/src/models`:

- `User` — primary account model, stores `name`, `email`, `passwordHash`, `lastActivityAt`, `inactivityState`, `loginCount`, `actionCount`, and `role`.
- `Asset` — digital asset metadata tied to a `user` (type, name, estimatedValue, referenceInfo, transferStatus).
- `Nominee` — beneficiary for a user's assets (`verificationStatus`, contact information).
- `InactivityEvent` — event log of inactivity state transitions.
- `RiskEvaluation` — persisted scoring results and ethical decision details.
- `Transfer` — the per-asset transfer workflow record with step-by-step statuses and optional blockchainTransaction reference.
- `BlockchainTransaction` — simulated transaction record (no real chain interaction).
- `EmailEvent` — rendered email messages persisted as simulation artifacts.

```mermaid
erDiagram
	USER ||--o{ ASSET : owns
	USER ||--o{ NOMINEE : assigns
	USER ||--o{ RISK_EVALUATION : evaluated_by
	USER ||--o{ TRANSFER : initiates
	TRANSFER ||--o{ BLOCKCHAINTRANSACTION : records
	USER ||--o{ INACTIVITYEVENT : logs
	USER ||--o{ EMAILEVENT : emails
```

## 🔌 API Overview

All API routes are prefixed by `/api` in the frontend client (backend route registration is in `backend/src/routes/index.js`).

| Method | Endpoint | Purpose | Authentication |
|--------|----------|---------|----------------|
| POST | /auth/register | Create account and send account-verification email (simulated) | No |
| POST | /auth/login | Login and receive JWT | No |
| GET | /auth/me | Get current user + inactivity status | Yes (Bearer)

| GET | /assets | List user's assets | Yes |
| POST | /assets | Create asset | Yes |
| GET | /assets/:id | Get single asset | Yes |
| PUT | /assets/:id | Update asset | Yes |
| DELETE | /assets/:id | Delete asset | Yes |
| GET | /assets/types | Get allowed asset types | Yes |

| GET | /nominee | Get nominee for user | Yes |
| POST | /nominee | Create or update nominee (sends nominee notification on create) | Yes |
| PUT | /nominee | Update nominee | Yes |
| POST | /nominee/verify | Mark nominee as VERIFIED (prototype) | Yes |

| GET | /inactivity/status | Get inactivity status and recent events | Yes |
| POST | /inactivity/activity | Confirm activity ("I'm still active") | Yes |
| POST | /inactivity/simulate | Demo control to set inactivity state (admin or demo mode) | Yes |

| GET | /email/events | List simulated email events | Yes |
| POST | /email/simulate | Generate a simulated email event | Yes |
| GET | /email/types | List email types | Yes |

| GET | /transfers | List transfer records | Yes |
| POST | /transfers | Start transfer workflow for a user's registered assets | Yes |
| POST | /transfers/simulate | Complete a transfer (simulate blockchain completion) | Yes |

| GET | /risk/preview | Run a live risk/score preview (non-persisted) | Yes |
| POST | /risk/evaluate | Persist a risk evaluation record | Yes |
| GET | /risk/:userId | Get evaluation history for a user (admin or self) | Yes |

| GET | /blockchain/transactions | List simulated blockchain transactions | Yes |
| POST | /blockchain/simulate | Create a simulated blockchain transaction for a transfer | Yes |

| GET | /admin/* | Admin-only routes (see `backend/src/routes/adminRoutes.js`) | Yes (ADMIN)

| Note: many endpoints accept query flags such as `?all=true` when the authenticated user is an `ADMIN` to view global records.

## 🖥️ Screenshots

This repository does not include pre-captured screenshots. A `docs/screenshots/` folder has been created. Please capture and add the following PNG files to this folder:

- `docs/screenshots/login.png` — Login / Register screen
- `docs/screenshots/dashboard.png` — Dashboard overview
- `docs/screenshots/assets.png` — Digital assets page
- `docs/screenshots/nominee.png` — Nominee management page
- `docs/screenshots/inactivity.png` — Inactivity monitor page
- `docs/screenshots/risk.png` — Risk / Ethical evaluation page
- `docs/screenshots/transfer_workflow.png` — Transfer workflow page
- `docs/screenshots/transfer_history.png` — Transfer / blockchain transaction history

You can reference them in this README later as:

![Dashboard](docs/screenshots/dashboard.png)

## 📁 Project Structure

- backend/ — Express API and services (main server)
	- src/
		- config/ (env, db)
		- controllers/
		- models/
		- routes/
		- services/
		- jobs/ (inactivity scanner)
		- utils/
- frontend/ — React single-page app (Vite)
	- src/
		- pages/ (Dashboard, Assets, Inactivity, Risk, Transfer, Nominee, etc.)
		- components/
		- context/ (Auth, Toast)
- docs/screenshots/ — (empty) place for UI screenshots
- README.md

## ⚙️ Prerequisites

- Node.js 16+ (development tested with Node 18+ recommended)
- npm or yarn
- A MongoDB connection (Atlas URI recommended)

Versions can be inspected in `backend/package.json` and `frontend/package.json`.

## 🚀 Local Installation

1. Clone the repository

```bash
git clone <repo-url>
cd lovable-project-56fc72c2
```

2. Backend setup

```bash
cd backend
npm install
# Create a .env file (see variables below)
npm run seed   # optional: seeds demo data
npm run dev    # runs nodemon src/server.js
```

3. Frontend setup

```bash
cd ../frontend
npm install
npm run dev    # starts Vite dev server (default port 5173)
```

4. Open the frontend in your browser (e.g. http://localhost:5173) and register/login.

## 🔑 Environment Variables

The backend reads configuration from environment variables. Provide the following names in a `.env` file (values are examples — do NOT commit secrets):

```env
PORT=
MONGO_URI=
JWT_SECRET=
JWT_EXPIRES_IN=
CLIENT_ORIGIN=
WARNING_AFTER_MINUTES=
FINAL_VERIFICATION_AFTER_MINUTES=
INACTIVE_AFTER_MINUTES=
INACTIVITY_SCAN_INTERVAL_SECONDS=
DEMO_MODE=
```

## ☁️ Deploying to Render

You can deploy both backend and frontend to Render. A sample `render.yaml` manifest is included at the repository root to help bootstrapping services. Do NOT commit secrets — set them in Render's dashboard when creating the services.

Quick steps:

1. Push this repository to GitHub (use `push.sh` or push manually).
2. Sign in to Render (https://render.com) and click "New -> Web Service" for the backend and "New -> Static Site" for the frontend, or import this repository via the Render dashboard which will detect `render.yaml`.
3. For the backend service set environment variables (MONGO_URI, JWT_SECRET, CLIENT_ORIGIN, thresholds if needed).
4. For the frontend static site set the build command (already in `render.yaml`) and point the publish directory to `frontend/dist`.
5. Deploy and monitor build logs in Render. If using the provided `render.yaml`, Render will create two services named `adats-backend` and `adats-frontend` (branch: `main`).

Notes:
- The `render.yaml` contains placeholders for sensitive values — replace them in Render's dashboard or use Render's secrets management.
- Ensure your MongoDB Atlas IP access and user/role allow connections from Render.

### Render badges

After you deploy services on Render you can create status badges from the Render dashboard and embed them here. Replace the placeholder URLs below with the badge URLs Render provides for each service.

Example badge markdown (replace with your service badge URL):

```md
[![Render Backend](https://render.com/badge/example-backend-badge.svg)](https://dashboard.render.com)
[![Render Frontend](https://render.com/badge/example-frontend-badge.svg)](https://dashboard.render.com)
```

To add a badge:
- Open your service on Render -> Settings -> Badges -> copy the 'Status badge' Markdown and paste it into this README.

## 🧾 Push helpers & CI

I added push helper scripts to simplify pushing this repository to GitHub using SSH.

Usage (Linux / macOS):

```bash
chmod +x push.sh
./push.sh main    # or pass another branch name
```

Usage (Windows PowerShell):

```powershell
.\push.ps1 -Branch main
```

Notes:
- `push.sh` and `push.ps1` set the SSH remote to `git@github.com:nagendrats254-jpg/ai-driven-digital-inheritance-system-MERN.git` and push the selected branch.
- Ensure your SSH key is configured in your GitHub account before using these scripts.
- The CI badge above will display build status after the repository is pushed and Actions run.


## Contributing

This project is a student/academic prototype. If you plan to extend it:
- Replace the email `deliver()` in `backend/src/services/emailService.js` with a real provider.
- Replace the blockchain `submit()` in `backend/src/services/blockchainService.js` with a real SDK (ethers/web3).
- Replace the rule-based scorer in `backend/src/services/riskService.js` with a trained model or microservice if desired.

## License

This repository does not include a license file by default — add a LICENSE if you plan to make it public.

---

If you want, I can:
- Add the screenshots placeholders to the README with markdown if you add images,
- Generate a small sample `.env.example` file,
- Run `npm run seed` and start the servers to verify locally (I can provide commands).
