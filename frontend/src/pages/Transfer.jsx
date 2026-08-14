import { useCallback, useEffect, useState } from 'react';
import { transferApi } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Badge, Empty, ErrorState, Loader, fmtDate } from '../components/ui.jsx';

function Stepper({ steps }) {
  return (
    <div className="stepper">
      {steps.map((s, i) => (
        <div key={s.key} className={`step ${s.status === 'DONE' ? 'done' : s.status === 'BLOCKED' ? 'blocked' : ''}`}>
          <div className="line">
            <div className="bullet">{s.status === 'DONE' ? '✓' : s.status === 'BLOCKED' ? '!' : i + 1}</div>
            {i < steps.length - 1 && <div className="bar" />}
          </div>
          <div className="body">
            <strong>{s.label}</strong>
            <span className="muted small">{s.at ? fmtDate(s.at) : 'Pending'}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Transfer() {
  const toast = useToast();
  const { refresh } = useAuth();
  const [transfers, setTransfers] = useState([]);
  const [state, setState] = useState({ loading: true, error: null });
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try { setTransfers(await transferApi.list()); setState({ loading: false, error: null }); }
    catch (e) { setState({ loading: false, error: e.message }); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const start = async () => {
    setBusy(true);
    try {
      const res = await transferApi.start();
      res.data.approved ? toast.success('Transfer workflow started — status TRANSFER_PENDING')
        : toast.error('Transfer blocked by the ethical risk evaluation');
      await refresh(); load();
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };

  const complete = async (id) => {
    setBusy(true);
    try {
      await transferApi.complete(id);
      toast.success('Blockchain record created — transfer completed (Simulation)');
      await refresh(); load();
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };

  if (state.loading) return <Loader />;
  if (state.error) return <ErrorState message={state.error} onRetry={load} />;

  return (
    <div>
      <div className="row between">
        <h2>Asset Transfer Workflow</h2>
        <span className="proto">system</span>
      </div>
      <p className="muted small">
        The transfer workflow only starts when the ethical risk evaluation approves it. Assets are transferred within
        the application only — no real financial instrument is moved.
      </p>

      <div className="card mt">
        <div className="row between">
          <div>
            <h3 style={{ marginBottom: 2 }}>Start transfer workflow</h3>
            <span className="muted small">Creates a transfer record for every registered asset and runs the ethical evaluation.</span>
          </div>
          <button className="btn" disabled={busy} onClick={start}>Start Transfer</button>
        </div>
      </div>

      {transfers.length === 0 ? (
        <div className="card mt"><Empty text="No transfers yet. Use Start Transfer once the account reaches INACTIVE and the nominee is verified." /></div>
      ) : (
        <div className="grid cols-2 mt">
          {transfers.map((t) => (
            <div className="card" key={t._id}>
              <div className="row between">
                <h3 style={{ marginBottom: 0 }}>{t.assetName}</h3>
                <Badge status={t.status} />
              </div>
              <p className="muted small">To {t.nomineeName} &lt;{t.nomineeEmail}&gt;</p>
              <Stepper steps={t.steps} />
              {t.blockchainTransaction && (
                <p className="mono small">TX {t.blockchainTransaction.transactionId} · {t.blockchainTransaction.status}</p>
              )}
              {t.status !== 'COMPLETED' && t.status !== 'BLOCKED' && (
                <button className="btn sm" disabled={busy} onClick={() => complete(t._id)}>Generate blockchain record &amp; complete</button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
