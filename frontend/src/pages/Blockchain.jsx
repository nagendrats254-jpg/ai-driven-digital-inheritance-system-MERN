import { useCallback, useEffect, useState } from 'react';
import { blockchainApi } from '../services/api.js';
import { Badge, Empty, ErrorState, Loader, fmtDate } from '../components/ui.jsx';

export default function Blockchain() {
  const [txs, setTxs] = useState([]);
  const [state, setState] = useState({ loading: true, error: null });

  const load = useCallback(async () => {
    try { setTxs(await blockchainApi.list()); setState({ loading: false, error: null }); }
    catch (e) { setState({ loading: false, error: e.message }); }
  }, []);
  useEffect(() => { load(); }, [load]);

  if (state.loading) return <Loader />;
  if (state.error) return <ErrorState message={state.error} onRetry={load} />;

  return (
    <div>
      <div className="row between">
        <h2>Blockchain Transaction Simulation</h2>
        <span className="proto">Blockchain</span>
      </div>
      <p className="muted small">
        Each completed transfer generates a transaction record with a hash-like reference and confirmation status.
        Nothing is broadcast to a public blockchain and no value is moved. The service can later be replaced with a
        real Ethereum or Polygon integration.
      </p>

      <div className="card mt">
        {txs.length === 0 ? <Empty text="No blockchain records yet. Complete a transfer to generate one." /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Transaction ID</th><th>Asset</th><th>Sender</th><th>Recipient</th><th>Block</th><th>Status</th><th>Timestamp</th></tr></thead>
              <tbody>
                {txs.map((t) => (
                  <tr key={t._id}>
                    <td className="mono">{t.transactionId}</td>
                    <td>{t.asset}</td>
                    <td className="small muted">{t.sender}</td>
                    <td className="small muted">{t.recipient}</td>
                    <td className="mono">{t.blockNumber}</td>
                    <td><Badge status={t.status} /></td>
                    <td className="small muted">{fmtDate(t.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {txs.map((t) => (
        <div className="card mt" key={`h-${t._id}`}>
          <div className="row between"><strong className="mono">{t.transactionId}</strong><Badge status={t.status} /></div>
          <p className="mono small" style={{ wordBreak: 'break-all', color: 'var(--accent)' }}>{t.txHash}</p>
          <span className="muted small">Network: {t.network}</span>
        </div>
      ))}
    </div>
  );
}
