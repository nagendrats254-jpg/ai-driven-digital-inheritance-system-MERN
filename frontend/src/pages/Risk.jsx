import { useCallback, useEffect, useState } from 'react';
import { riskApi } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Badge, Empty, ErrorState, Loader, Stat, fmtDate } from '../components/ui.jsx';

export default function Risk() {
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [state, setState] = useState({ loading: true, error: null });

  const load = useCallback(async () => {
    try { setData(await riskApi.history(user.id)); setState({ loading: false, error: null }); }
    catch (e) { setState({ loading: false, error: e.message }); }
  }, [user.id]);
  useEffect(() => { load(); }, [load]);

  if (state.loading) return <Loader />;
  if (state.error) return <ErrorState message={state.error} onRetry={load} />;

  const { current, evaluations } = data;
  const f = current.features;

  const runEvaluation = async () => {
    try { await riskApi.evaluate(); toast.success('Risk evaluation recorded'); load(); }
    catch (e) { toast.error(e.message); }
  };

  return (
    <div>
      <div className="row between">
        <h2>AI Inactivity &amp; Risk Analysis</h2>
        <span className="proto">Risk Evaluation</span>
      </div>
      <p className="muted small">
        This is the project&apos;s risk-analysis module: an explainable, feature-weighted scorer — not a trained
        machine-learning model. The service is modular so a trained model or Python microservice can replace it later.
      </p>

      <div className="grid cols-3 mt">
        <Stat label="Activity Score" value={`${current.activityScore}/100`} />
        <Stat label="Risk" value={<Badge status={current.riskLevel} />} foot="0–30 HIGH · 31–60 MEDIUM · 61–100 LOW" />
        <Stat label="Engine" value={<span className="small mono">RULE_BASED_SCORER_V1</span>} />
      </div>

      <div className="grid cols-2 mt">
        <div className="card">
          <h3>Input features</h3>
          <table><tbody>
            <tr><th>Inactivity duration</th><td>{f.inactiveForMinutes} minutes</td></tr>
            <tr><th>Login frequency</th><td>{f.loginCount} logins</td></tr>
            <tr><th>Recent account actions</th><td>{f.actionCount}</td></tr>
            <tr><th>Nominee verified</th><td>{f.nomineeVerified ? 'YES' : 'NO'}</td></tr>
            <tr><th>Registered assets</th><td>{f.assetCount}</td></tr>
            <tr><th>Inactivity state</th><td><Badge status={f.inactivityState} /></td></tr>
          </tbody></table>
          <button className="btn mt" onClick={runEvaluation}>Run &amp; record evaluation</button>
        </div>

        <div className="card">
          <h3>Scoring model</h3>
          <p className="muted small">Base score 100, adjusted by weighted features:</p>
          <ul className="muted small">
            <li>−4 points per inactive minute (max −60)</li>
            <li>+3 per recorded login (max +15)</li>
            <li>+1 per recent account action (max +15)</li>
            <li>+5 when the nominee is verified</li>
            <li>−5 when no assets are registered</li>
          </ul>
          <div className="bar-track mt"><div className="bar-fill" style={{ width: `${current.activityScore}%` }} /></div>
        </div>
      </div>

      <div className="card mt">
        <h3>Evaluation history</h3>
        {evaluations.length ? (
          <div className="table-wrap">
            <table>
              <thead><tr><th>When</th><th>Score</th><th>Risk</th><th>Decision</th></tr></thead>
              <tbody>
                {evaluations.map((e) => (
                  <tr key={e._id}>
                    <td className="small muted">{fmtDate(e.createdAt)}</td>
                    <td>{e.activityScore}</td>
                    <td><Badge status={e.riskLevel} /></td>
                    <td><Badge status={e.ethical?.decision} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <Empty text="No recorded evaluations yet." />}
      </div>
    </div>
  );
}
