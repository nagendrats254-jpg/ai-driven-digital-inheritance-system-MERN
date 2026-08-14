import { useCallback, useEffect, useState } from 'react';
import { transferApi } from '../services/api.js';
import { Badge, Empty, ErrorState, Loader, fmtDate } from '../components/ui.jsx';

export default function History() {
  const [transfers, setTransfers] = useState([]);
  const [state, setState] = useState({ loading: true, error: null });

  const load = useCallback(async () => {
    try { setTransfers(await transferApi.list()); setState({ loading: false, error: null }); }
    catch (e) { setState({ loading: false, error: e.message }); }
  }, []);
  useEffect(() => { load(); }, [load]);

  if (state.loading) return <Loader />;
  if (state.error) return <ErrorState message={state.error} onRetry={load} />;

  return (
    <div>
      <h2>Transfer History</h2>
      <p className="muted small">Complete audit trail of every transfer record, its risk evaluation and transaction reference.</p>
      <div className="card mt">
        {transfers.length === 0 ? <Empty text="No transfer history yet." /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Asset</th><th>Previous owner</th><th>Nominee</th><th>Status</th><th>Risk</th><th>Transaction</th><th>Date</th></tr></thead>
              <tbody>
                {transfers.map((t) => (
                  <tr key={t._id}>
                    <td>{t.assetName}</td>
                    <td className="small muted">{t.previousOwner}</td>
                    <td className="small muted">{t.nomineeName}</td>
                    <td><Badge status={t.status} /></td>
                    <td>{t.riskEvaluation ? <Badge status={t.riskEvaluation.riskLevel} /> : '—'}</td>
                    <td className="mono small">{t.blockchainTransaction?.transactionId || '—'}</td>
                    <td className="small muted">{fmtDate(t.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
