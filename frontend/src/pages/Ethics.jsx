import { useCallback, useEffect, useState } from 'react';
import { riskApi } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { Badge, ErrorState, Loader } from '../components/ui.jsx';

export default function Ethics() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [state, setState] = useState({ loading: true, error: null });

  const load = useCallback(async () => {
    try { setData(await riskApi.preview()); setState({ loading: false, error: null }); }
    catch (e) { setState({ loading: false, error: e.message }); }
  }, []);
  useEffect(() => { load(); }, [load]);

  if (state.loading) return <Loader />;
  if (state.error) return <ErrorState message={state.error} onRetry={load} />;

  const { ethical, riskLevel, activityScore } = data;
  const approved = ethical.decision === 'TRANSFER_APPROVED';

  const record = async () => {
    try { await riskApi.evaluate(); toast.success('Ethical evaluation recorded'); load(); }
    catch (e) { toast.error(e.message); }
  };

  const rows = [
    ['User inactive', ethical.userInactive],
    ['Nominee verified', ethical.nomineeVerified],
    ['Assets registered', ethical.hasAssets],
    ['Required verification completed', ethical.verificationCompleted],
  ];

  return (
    <div>
      <div className="row between">
        <h2>Ethical Risk Evaluation</h2>
        <span className="proto">Evaluation Module</span>
      </div>
      <p className="muted small">
        Before any asset moves, the system checks that the owner is genuinely inactive, the beneficiary is verified and
        all required confirmation stages are complete. Every decision is explained.
      </p>

      <div className="grid cols-2 mt">
        <div className="card">
          <h3>Evaluation conditions</h3>
          <table><tbody>
            {rows.map(([label, val]) => (
              <tr key={label}><th>{label}</th><td><Badge status={val ? 'VERIFIED' : 'PENDING'} /> <span className="muted small">{val ? 'YES' : 'NO'}</span></td></tr>
            ))}
            <tr><th>Activity risk</th><td><Badge status={riskLevel} /> <span className="muted small">score {activityScore}</span></td></tr>
          </tbody></table>
        </div>

        <div className="card">
          <h3>Decision</h3>
          <div style={{ fontSize: 22, fontFamily: 'Sora, sans-serif', color: approved ? 'var(--primary)' : 'var(--danger)' }}>
            {ethical.decision.replace(/_/g, ' ')}
          </div>
          <p className="muted small mt" style={{ marginBottom: 6 }}>Reasoning</p>
          <ul className="small muted">{ethical.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
          <div className="row mt">
            <button className="btn ghost" onClick={load}>Re-evaluate</button>
            <button className="btn" onClick={record}>Record evaluation</button>
          </div>
        </div>
      </div>
    </div>
  );
}
