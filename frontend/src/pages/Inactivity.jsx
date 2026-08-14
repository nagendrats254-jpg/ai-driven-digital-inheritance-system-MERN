import { useCallback, useEffect, useState } from 'react';
import { inactivityApi } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Badge, Empty, ErrorState, Loader, Stat, ago, fmtDate } from '../components/ui.jsx';
import DemoControls from '../components/DemoControls.jsx';

const STATES = ['ACTIVE', 'WARNING_SENT', 'FINAL_VERIFICATION', 'INACTIVE', 'TRANSFER_PENDING', 'TRANSFER_COMPLETED'];

export default function Inactivity() {
  const toast = useToast();
  const { refresh } = useAuth();
  const [status, setStatus] = useState(null);
  const [state, setState] = useState({ loading: true, error: null });

  const load = useCallback(async () => {
    try {
      setStatus(await inactivityApi.status());
      setState({ loading: false, error: null });
    } catch (e) { setState({ loading: false, error: e.message }); }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, 20000);
    return () => clearInterval(id);
  }, [load]);

  if (state.loading) return <Loader />;
  if (state.error) return <ErrorState message={state.error} onRetry={load} />;

  const confirm = async () => {
    try { await inactivityApi.confirm(); await refresh(); toast.success('Activity recorded — workflow reset to ACTIVE'); load(); }
    catch (e) { toast.error(e.message); }
  };

  return (
    <div>
      <h2>Inactivity Monitor</h2>
      <p className="muted small">
        Inactivity is computed server-side as <span className="mono">serverTime − lastActivityAt</span>. Browser timestamps
        are never trusted. Thresholds are configurable through backend environment variables.
      </p>

      <div className="grid cols-4 mt">
        <Stat label="Current State" value={<Badge status={status.inactivityState} />} />
        <Stat label="Last Activity" value={ago(status.lastActivityAt)} foot={fmtDate(status.lastActivityAt)} />
        <Stat label="Inactive For" value={`${status.inactiveForMinutes} min`} />
        <Stat label="Next Threshold" value={status.nextThresholdInMinutes ? `${status.nextThresholdInMinutes} min` : '—'} foot={`W ${status.thresholds.warning} / F ${status.thresholds.finalVerification} / I ${status.thresholds.inactive} min`} />
      </div>

      <div className="card mt">
        <h3>State machine</h3>
        <div className="row">
          {STATES.map((s, i) => (
            <span key={s} className="row" style={{ gap: 8 }}>
              <span className={`badge ${s === status.inactivityState ? 'ok' : ''}`}>{s.replace(/_/g, ' ')}</span>
              {i < STATES.length - 1 && <span className="muted">→</span>}
            </span>
          ))}
        </div>
        <button className="btn mt" onClick={confirm}>I&apos;m Still Active</button>
      </div>

      <div className="mt"><DemoControls onChange={() => { refresh(); load(); }} /></div>

      <div className="card mt">
        <h3>Inactivity events</h3>
        {status.events?.length ? (
          <div className="table-wrap">
            <table>
              <thead><tr><th>When</th><th>From</th><th>To</th><th>Trigger</th><th>Inactive (min)</th><th>Note</th></tr></thead>
              <tbody>
                {status.events.map((e) => (
                  <tr key={e._id}>
                    <td className="small muted">{fmtDate(e.createdAt)}</td>
                    <td><Badge status={e.fromState} /></td>
                    <td><Badge status={e.toState} /></td>
                    <td className="small">{e.trigger}</td>
                    <td>{e.inactiveForMinutes}</td>
                    <td className="small muted">{e.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <Empty text="No inactivity events recorded yet." />}
      </div>
    </div>
  );
}
