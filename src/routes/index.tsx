import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ADATS — AI-Driven Digital Asset Transfer System" },
      {
        name: "description",
        content:
          "Full-stack React, Node.js, Express and MongoDB prototype for secure digital asset transfer using inactivity detection, nominee verification, ethical risk evaluation and blockchain records.",
      },
      { property: "og:title", content: "ADATS — AI-Driven Digital Asset Transfer System" },
      {
        property: "og:description",
        content:
          "React + Express + MongoDB academic prototype: inactivity detection, nominee verification, ethical risk evaluation and simulated blockchain transaction records.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const features: [string, string][] = [
  [
    "AI-Based Inactivity Detection",
    "Server-side activity tracking with a persisted state machine: ACTIVE → WARNING → FINAL VERIFICATION → INACTIVE.",
  ],
  [
    "Digital Asset Management",
    "Bank accounts, crypto wallets, investments, domains and documents — safe reference data only.",
  ],
  [
    "Nominee Verification",
    "Register a beneficiary and complete a structured verification workflow before any transfer is allowed.",
  ],
  [
    "Ethical Risk Evaluation",
    "Every transfer is checked against inactivity, verification and consent conditions with an explained decision.",
  ],
  [
    "Blockchain Security",
    "Completed transfers produce a transaction record with a hash reference and confirmation status.",
  ],
  [
    "Automated Transfer Workflow",
    "A guided pipeline from inactivity detection through approval, transaction recording and completion.",
  ],
];

const flow = [
  "Inactivity Detected",
  "User Verification",
  "Nominee Verification",
  "Ethical Risk Evaluation",
  "Transfer Approved",
  "Blockchain Record",
  "Transfer Completed",
];

const tree = `project-root/
├── backend/            Node.js + Express + Mongoose REST API
│   └── src/
│       ├── models/         User, Asset, Nominee, InactivityEvent,
│       │                   EmailEvent, Transfer, RiskEvaluation,
│       │                   BlockchainTransaction
│       ├── controllers/    auth, assets, nominee, inactivity, email,
│       │                   risk, transfers, blockchain, admin
│       ├── routes/         REST routers mounted at /api
│       ├── services/       email, inactivity, risk, blockchain, transfer
│       ├── middleware/     JWT auth, roles, zod validation, errors
│       ├── jobs/           prototype inactivity scheduler
│       └── utils/          token, seed data
└── frontend/           React + Vite + React Router + Axios
    └── src/
        ├── pages/          Landing, Login, Register, Dashboard, Assets,
        │                   Nominee, Inactivity, Risk, Ethics, Transfer,
        │                   Blockchain, History, Emails, Admin
        ├── components/     Layout, ProtectedRoute, DemoControls, ui
        ├── context/        AuthContext, ToastContext
        └── services/api.js axios client for every endpoint`;

const commands = `# Terminal 1 — API on http://localhost:5000
cd backend && npm install && cp .env.example .env
npm run seed        # demo accounts + sample data
npm run dev

# Terminal 2 — React app on http://localhost:5173
cd frontend && npm install && cp .env.example .env
npm run dev`;

function Index() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto flex w-[92vw] max-w-6xl items-center justify-between py-4">
          <div className="flex items-center gap-3 font-semibold tracking-tight">
            <span className="size-2.5 rounded-full bg-primary shadow-[0_0_14px_var(--primary)]" />
            ADATS
          </div>
          <span className="rounded-md border border-dashed border-chart-3/50 px-2 py-1 text-[11px] uppercase tracking-[0.12em] text-chart-3">
            Prototype Mode
          </span>
        </div>
      </header>

      <main className="mx-auto w-[92vw] max-w-6xl pb-24">
        <section className="py-20 text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
            Final-year project · React + Node.js + Express + MongoDB
          </p>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-6xl">
            AI-Driven{" "}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Digital Asset
            </span>{" "}
            Transfer System
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base text-muted-foreground sm:text-lg">
            Securely manage and transfer digital assets through intelligent inactivity detection,
            nominee verification, ethical risk evaluation, and blockchain-based transaction records.
          </p>
        </section>

        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold">Where the application lives</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            This preview is documentation only. The complete, runnable full-stack prototype is in the{" "}
            <code className="rounded bg-secondary px-1.5 py-0.5 text-xs">backend/</code> and{" "}
            <code className="rounded bg-secondary px-1.5 py-0.5 text-xs">frontend/</code> folders of this
            project. Export the source code and run both in VS Code with MongoDB — full setup, API
            reference and the presentation script are in{" "}
            <code className="rounded bg-secondary px-1.5 py-0.5 text-xs">PROJECT_README.md</code>.
          </p>
          <pre className="mt-4 overflow-x-auto rounded-lg border border-border bg-secondary/40 p-4 text-xs leading-relaxed">
            {commands}
          </pre>
          <p className="mt-3 text-sm text-muted-foreground">
            Demo accounts: <strong className="text-foreground">user@demo.com</strong> and{" "}
            <strong className="text-foreground">admin@demo.com</strong> — password{" "}
            <strong className="text-foreground">Demo@1234</strong>.
          </p>
        </section>

        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(([title, text]) => (
            <article key={title} className="rounded-xl border border-border bg-card p-5">
              <h3 className="text-base font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{text}</p>
            </article>
          ))}
        </section>

        <section className="mt-6 rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold">Automated transfer workflow</h2>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {flow.map((step, i) => (
              <span key={step} className="flex items-center gap-2">
                <span className="rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
                  {step}
                </span>
                {i < flow.length - 1 && <span className="text-muted-foreground">→</span>}
              </span>
            ))}
          </div>
        </section>

        <section className="mt-6 rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold">Project structure</h2>
          <pre className="mt-4 overflow-x-auto rounded-lg border border-border bg-secondary/40 p-4 text-xs leading-relaxed">
            {tree}
          </pre>
        </section>

        <section className="mt-6 rounded-xl border border-dashed border-chart-3/50 bg-card p-6">
          <h2 className="text-lg font-semibold text-chart-3">Prototype simulation notice</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Email delivery, blockchain transactions, the risk-scoring module and the asset transfer
            itself are prototype simulations implemented inside the application and labelled in the
            UI. No email provider is contacted, no public blockchain is used, and no real financial
            asset is moved. Each service is modular so a production integration can replace it later.
          </p>
        </section>
      </main>

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        AI-Driven Digital Asset Transfer System · Academic full-stack prototype
      </footer>
    </div>
  );
}
