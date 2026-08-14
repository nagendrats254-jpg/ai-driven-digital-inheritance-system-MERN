import { useCallback, useEffect, useState } from 'react';
import { emailApi } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { Badge, Empty, ErrorState, Loader, fmtDate } from '../components/ui.jsx';

const TYPES = ['ACCOUNT_VERIFICATION', 'INACTIVITY_WARNING', 'FINAL_VERIFICATION', 'NOMINEE_NOTIFICATION', 'ASSET_TRANSFER_NOTIFICATION'];

export default function Emails({ all = false }) {
  const toast = useToast();
  const [events, setEvents] = useState([]);
  const [selected, setSelected] = useState(null);
  const [type, setType] = useState(TYPES[1]);
  const [state, setState] = useState({ loading: true, error: null });

  const load = useCallback(async () => {
    try { const data = await emailApi.events(all); setEvents(data); setSelected((s) => s || data[0] || null); setState({ loading: false, error: null }); }
    catch (e) { setState({ loading: false, error: e.message }); }
  }, [all]);
  useEffect(() => { load(); }, [load]);

  const simulate = async () => {
    try { await emailApi.simulate(type); toast.success('✓ Email notification generated (Prototype Mode)'); load(); }
    catch (e) { toast.error(e.message); }
  };

  if (state.loading) return <Loader />;
  if (state.error) return <ErrorState message={state.error} onRetry={load} />;

  return (
    <div>
      <div className="row between">
        <h2>Email Notifications</h2>
        
      </div>
      <p className="muted small">
        Emails are rendered from real templates and stored in MongoDB as email events with status SIMULATED_SENT.
        The service is structured so Resend, SendGrid, AWS SES or SMTP can replace it without any frontend change.
      </p>

      <div className="card mt row between">
        <div className="row">
          <select value={type} onChange={(e) => setType(e.target.value)} style={{ width: 280 }}>
            {TYPES.map((t) => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}
          </select>
          <button className="btn sm" onClick={simulate}>Generate email</button>
        </div>
        <span className="muted small">{events.length} event(s)</span>
      </div>

      <div className="grid cols-2 mt">
        <div className="card">
          <h3>Email events</h3>
          {events.length === 0 ? <Empty text="No email events yet." /> : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Type</th><th>Recipient</th><th>Status</th><th>When</th></tr></thead>
                <tbody>
                  {events.map((e) => (
                    <tr key={e._id} onClick={() => setSelected(e)} style={{ cursor: 'pointer' }}>
                      <td className="small">{e.type.replace(/_/g, ' ')}</td>
                      <td className="small muted">{e.recipient}</td>
                      <td><Badge status={e.status} /></td>
                      <td className="small muted">{fmtDate(e.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <h3>Generated content</h3>
          {selected ? (
            <>
              <p className="small muted">To: {selected.recipient} · Provider: {selected.provider}</p>
              <p><strong>Subject: {selected.subject}</strong></p>
              <pre className="email">{selected.body}</pre>
            </>
          ) : <Empty text="Select an email event to preview its content." />}
        </div>
      </div>
    </div>
  );
}
