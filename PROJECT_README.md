# AI-Driven Digital Asset Transfer System (ADATS)

Full-stack academic prototype: **React + Node.js + Express + MongoDB (Mongoose)**.

The system lets a user register digital assets and nominate a beneficiary. It monitors account
activity server-side; if the user becomes inactive beyond configurable thresholds, it raises an
inactivity warning, generates simulated email notifications, requires nominee verification, runs an
ethical risk evaluation, and — only if approved — executes the transfer workflow and records a
simulated blockchain transaction.

> **Prototype notice.** Email delivery, blockchain transactions, the AI/risk scorer and asset
> transfer are **prototype simulations** implemented inside the application. No email provider is
> contacted, no public blockchain is used, and no real financial asset is moved. Every simulated
> feature is labelled in the UI.

---

## 1. Features

- JWT authentication (register / login / logout), bcrypt password hashing, protected routes
- Role-based access: `USER` and `ADMIN`
- Digital asset management (create, read, update, delete, detail view)
- Nominee management with a prototype verification workflow (PENDING → VERIFIED)
- Server-side inactivity detection with a persistent state machine
- Email Simulation Service with five real templates, stored as email events
- Prototype AI/risk module producing an Activity Score (0–100) and LOW/MEDIUM/HIGH risk
- Ethical Risk Evaluation with an explained TRANSFER APPROVED / BLOCKED decision
- Transfer workflow with a visual stepper/timeline
- Blockchain Transaction Simulation with transaction ID, hash reference and confirmation status
- Transfer history and full event/audit trail
- Admin dashboard with statistics and six event tables
- Prototype Demonstration Controls to run the whole demo in minutes

## 2. Architecture

```text
React (Vite, React Router, Axios)
        |  HTTP / REST + JWT
Node.js + Express (controllers -> services -> models)
        |  Mongoose ODM
MongoDB
```

Internal services (`backend/src/services/`):

| Service | Responsibility |
|---|---|
| `emailService.js` | Renders templates and persists simulated email events |
| `inactivityService.js` | State machine, thresholds, transitions, event logging |
| `riskService.js` | Activity score + ethical evaluation |
| `blockchainService.js` | Simulated transaction records |
| `transferService.js` | Orchestrates the whole transfer workflow |

## 3. Technology stack

Frontend: React 18, Vite, React Router 6, Axios, plain modern CSS design system.
Backend: Node.js, Express 4, Mongoose 8, jsonwebtoken, bcryptjs, zod, cors, morgan, dotenv.
Database: MongoDB.

## 4. Folder structure

```text
project-root/
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app.js                  # express app, cors, json, routes, error handling
│       ├── server.js               # db connection, scheduler, listen
│       ├── config/                 # env.js, db.js
│       ├── models/                 # User, Asset, Nominee, InactivityEvent, EmailEvent,
│       │                           # Transfer, RiskEvaluation, BlockchainTransaction
│       ├── controllers/            # auth, asset, nominee, inactivity, email,
│       │                           # risk, transfer, blockchain, admin
│       ├── routes/                 # one router per domain + index.js
│       ├── services/               # email, inactivity, risk, blockchain, transfer
│       ├── middleware/             # auth (JWT + roles), validate (zod), error
│       ├── jobs/                   # inactivityJob.js (prototype scheduler)
│       └── utils/                  # token.js, ApiError.js, seed.js
├── frontend/
│   ├── .env.example
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── src/
│       ├── main.jsx, App.jsx
│       ├── components/             # Layout, ProtectedRoute, DemoControls, ui.jsx
│       ├── context/                # AuthContext, ToastContext
│       ├── pages/                  # Landing, Login, Register, Dashboard, Assets, Nominee,
│       │                           # Inactivity, Risk, Ethics, Transfer, Blockchain,
│       │                           # History, Emails, Admin
│       ├── services/api.js         # axios instance + typed API helpers
│       └── styles/global.css
├── .env.example
└── PROJECT_README.md
```

## 5. Installation

Requirements: Node.js 18+, npm, MongoDB 6/7 (local) or a free MongoDB Atlas cluster.

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env

# 2. Frontend
cd ../frontend
npm install
cp .env.example .env
```

### MongoDB setup

**Local:** install MongoDB Community Server, start the service (`mongod`), and keep
`MONGO_URI=mongodb://127.0.0.1:27017/adats`.

**Atlas:** create a free cluster, add a database user, allow your IP, then set
`MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/adats`.

## 6. Environment variables

`backend/.env`

| Variable | Purpose | Default |
|---|---|---|
| `PORT` | API port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/adats` |
| `JWT_SECRET` | JWT signing secret | — |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `CLIENT_ORIGIN` | Allowed CORS origin | `http://localhost:5173` |
| `WARNING_AFTER_MINUTES` | Inactivity warning threshold | `5` |
| `FINAL_VERIFICATION_AFTER_MINUTES` | Final verification threshold | `10` |
| `INACTIVE_AFTER_MINUTES` | Inactive threshold | `15` |
| `INACTIVITY_SCAN_INTERVAL_SECONDS` | Scheduler interval | `30` |
| `DEMO_MODE` | Enables Prototype Demonstration Controls | `true` |

`frontend/.env`: `VITE_API_URL=http://localhost:5000/api`

## 7. Running the project

Open two terminals in VS Code:

```bash
# Terminal 1 — backend  (http://localhost:5000)
cd backend
npm run seed     # optional: demo accounts + sample data
npm run dev      # or: npm start

# Terminal 2 — frontend (http://localhost:5173)
cd frontend
npm run dev
```

Open <http://localhost:5173>.

Optional single-command startup (from the project root):

```bash
npm install -g concurrently
concurrently "cd backend && npm run dev" "cd frontend && npm run dev"
```

### Demo accounts (after `npm run seed`)

| Role | Email | Password |
|---|---|---|
| USER | `user@demo.com` | `Demo@1234` |
| ADMIN | `admin@demo.com` | `Demo@1234` |

## 8. Prototype Demonstration Controls

Available on the Dashboard and Inactivity Monitor when `DEMO_MODE=true` (always for ADMIN):
**Simulate Activity**, **Simulate Warning**, **Simulate Final Verification**, **Simulate Inactivity**.
Each control back-dates `lastActivityAt` and moves the persisted state machine, so no waiting is needed.
The Transfer page provides **Start Transfer** and **Generate blockchain record & complete**.

## 9. Complete demo workflow (5–10 minutes)

1. Login as `user@demo.com`.
2. Dashboard shows Account Status **ACTIVE**.
3. Add a digital asset (Digital Assets page).
4. Add a nominee (Nominee page).
5. Click **Verify Nominee** → status becomes **VERIFIED**.
6. Open **Inactivity Monitor** — last activity, thresholds, activity score, risk.
7. Prototype Demonstration Controls → **Simulate Warning** → state `WARNING_SENT`.
8. Open **Email Events** → the `INACTIVITY_WARNING` email content is shown.
9. **Simulate Final Verification** → state `FINAL_VERIFICATION`.
10. **Simulate Inactivity** → state `INACTIVE`.
11. Open **Ethical Evaluation** → decision **TRANSFER APPROVED** with reasoning.
12. Open **Transfer Workflow** → **Start Transfer** → state `TRANSFER_PENDING`.
13. Click **Generate blockchain record & complete** → transaction **CONFIRMED**.
14. Stepper shows **TRANSFER COMPLETED**; Blockchain Records lists `TX-YYYY-NNNNNN`.
15. Login as `admin@demo.com` → Admin Dashboard shows all users, events and records.

## 10. API overview

Base URL: `http://localhost:5000/api`. Protected routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | — | Create account, returns JWT |
| POST | `/auth/login` | — | Login, returns JWT |
| GET | `/auth/me` | user | Current user + inactivity status |
| GET | `/assets` | user | List assets |
| POST | `/assets` | user | Create asset |
| GET | `/assets/:id` | user | Asset detail |
| PUT | `/assets/:id` | user | Update asset |
| DELETE | `/assets/:id` | user | Delete asset |
| GET | `/nominee` | user | Get nominee |
| POST/PUT | `/nominee` | user | Create or update nominee |
| POST | `/nominee/verify` | user | Prototype nominee verification |
| GET | `/inactivity/status` | user | Server-computed inactivity status + events |
| POST | `/inactivity/activity` | user | "I'm Still Active" — resets workflow |
| POST | `/inactivity/simulate` | user (demo) | Jump to a state |
| GET | `/email/events` | user | Simulated email events |
| POST | `/email/simulate` | user | Generate an email from a template |
| GET | `/risk/preview` | user | Live activity score / risk / ethics |
| POST | `/risk/evaluate` | user | Persist a risk evaluation |
| GET | `/risk/:userId` | user/admin | Current + historical evaluations |
| GET | `/transfers` | user | Transfer records |
| POST | `/transfers` | user | Start the transfer workflow |
| POST | `/transfers/simulate` | user | Complete a transfer (creates blockchain record) |
| GET | `/blockchain/transactions` | user | Simulated transactions |
| POST | `/blockchain/simulate` | user | Generate a transaction record |
| GET | `/admin/stats` | admin | Dashboard statistics |
| GET | `/admin/users` | admin | All users |
| GET | `/admin/events` | admin | Inactivity, email, risk and blockchain events |
| GET | `/admin/transfers` | admin | All transfers |
| GET | `/health` | — | Health check |

All responses use `{ success: boolean, data?: any, message?: string }`.

## 11. Data models

`User` (name, email, passwordHash, role, lastActivityAt, inactivityState, loginCount, actionCount),
`Asset`, `Nominee`, `InactivityEvent`, `EmailEvent`, `Transfer`, `RiskEvaluation`,
`BlockchainTransaction`. All use Mongoose timestamps; `email`, `lastActivityAt` and
`inactivityState` are indexed.

## 12. Security

Bcrypt password hashing (passwords never stored or returned in plain text), JWT auth,
role-based authorization middleware, zod input validation with length limits, centralised error
handling, CORS restricted to the configured client origin, and all secrets in environment variables.
Assets store only safe demo reference text — never credentials, private keys or account numbers.

## 13. Exporting the source code

Use the **GitHub** button in the Lovable editor to export/sync the repository, or **Download ZIP**
from the project menu. Open the extracted folder in VS Code — `backend/` and `frontend/` are the
complete runnable project. Run `npm install` in each folder before starting.

## 14. Future production roadmap

| Prototype module | Production replacement |
|---|---|
| Email simulation | Resend / SendGrid / AWS SES / SMTP (swap `deliver()` in `emailService.js`) |
| setInterval scheduler | Server cron or a managed scheduled job / queue |
| Rule-based risk scorer | Trained ML model or a Python microservice behind the same interface |
| Blockchain simulation | Ethereum / Polygon via ethers.js (swap `submit()` in `blockchainService.js`) |
| Simulated asset transfer | Regulated financial/custodial APIs |
| Basic security | MFA, refresh-token rotation, encryption at rest, auditing and monitoring |
