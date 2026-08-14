import { Link } from 'react-router-dom';

const features = [
  ['AI-Based Inactivity Detection', 'Server-side activity tracking with a configurable state machine: ACTIVE → WARNING → FINAL VERIFICATION → INACTIVE.'],
  ['Digital Asset Management', 'Register bank accounts, crypto wallets, investments, domains and documents with safe reference information only.'],
  ['Nominee Verification', 'Register a beneficiary and complete a structured verification workflow before any transfer is allowed.'],
  ['Ethical Risk Evaluation', 'Every transfer is checked against inactivity, verification and consent conditions, with a fully explained decision.'],
  ['Blockchain Security', 'Each completed transfer produces an immutable-style transaction record with a hash reference and confirmation status.'],
  ['Automated Transfer Workflow', 'A guided pipeline from inactivity detection through approval, transaction recording and completion.'],
];

const flow = ['Inactivity Detected', 'User Verification', 'Nominee Verification', 'Ethical Risk Evaluation', 'Transfer Approved', 'Blockchain Record', 'Transfer Completed'];

export default function Landing() {
  return (
    <div>
      <header className="nav">
        <div className="container nav-inner">
          <div className="brand"><span className="dot" /> ADATS</div>
          <div className="row">
            <Link className="btn ghost sm" to="/login">Login</Link>
            <Link className="btn sm" to="/register">Get Started</Link>
          </div>
        </div>
      </header>

      <section className="container hero">
        <span className="proto">Academic Prototype — Simulated Email, Blockchain &amp; Risk Modules</span>
        <h1 className="mt">AI-Driven <span>Digital Asset</span> Transfer System</h1>
        <p>
          Securely manage and transfer digital assets through intelligent inactivity detection, nominee verification,
          ethical risk evaluation, and blockchain-based transaction records.
        </p>
        <div className="row" style={{ justifyContent: 'center' }}>
          <Link className="btn" to="/register">Get Started</Link>
          <Link className="btn ghost" to="/login">Login</Link>
        </div>
      </section>

      <section className="container mb">
        <div className="grid cols-3">
          {features.map(([title, text]) => (
            <div className="card" key={title}>
              <h3>{title}</h3>
              <p className="muted small" style={{ margin: 0 }}>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container mb">
        <div className="card">
          <h3>Automated Transfer Workflow</h3>
          <div className="row" style={{ gap: 8 }}>
            {flow.map((step, i) => (
              <span key={step} className="row" style={{ gap: 8 }}>
                <span className="badge info">{step}</span>
                {i < flow.length - 1 && <span className="muted">→</span>}
              </span>
            ))}
          </div>
        </div>
      </section>

      <footer className="container center muted small" style={{ padding: '40px 0 60px' }}>
        AI-Driven Digital Asset Transfer System · React + Node.js + Express + MongoDB · Final-year project prototype.
        Email delivery, blockchain transactions and risk scoring are prototype simulations, not production services.
      </footer>
    </div>
  );
}
