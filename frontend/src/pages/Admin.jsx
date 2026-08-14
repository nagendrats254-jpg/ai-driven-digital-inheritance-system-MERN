import { useCallback, useEffect, useState } from 'react';
import { adminApi } from '../services/api.js';
import { Badge, Empty, ErrorState, Loader, Stat, fmtDate } from '../components/ui.jsx';

const TABS = ['Users', 'Inactivity Events', 'Email Events', 'Transfers', 'Risk Evaluations', 'Blockchain Records'];

export default function Admin() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState(TABS[0]);
  const [state, setState] = useState({ loading: true, error: null });

  const load = useCallback(async () => {
    setState({ loading: true, error: null });
    try {
      const [stats, users, events, transfers] = await Promise.all([
        adminApi.stats(), adminApi.users(), adminApi.events(), adminApi.transfers(),
      ]);
      setData({ stats, users, ...events, transfers });
      setState({ loading: false, error: null });
    } catch (e) { setState({ loading: false, error: e.message }); }
  }, []);
  useEffect(() => { load(); }, [load]);

  if (state.loading) return <Loader text="Loading admin data…" />;
  if (state.error) return <ErrorState message={state.error} onRetry={load} />;

  const s = data.stats;

  return (
    <div>
      <div className="row between">
        <h2>Admin Dashboard</h2>
        <button className="btn ghost sm" onClick={load}>Refresh</button>
      </div>

      <div className="grid cols-4 mt">
        <Stat label="Users" value={s.users} />
        <Stat label="Assets" value={s.assets} />
        <Stat label="Active Users" value={s.activeUsers} />
        <Stat label="Inactive Users" value={s.inactiveUsers} />
        <Stat label="Pending Transfers" value={s.pendingTransfers} />
        <Stat label="Completed Transfers" value={s.completedTransfers} />
        <Stat label="Risk Alerts (HIGH)" value={s.riskAlerts} />
        <Stat label="Simulated Emails" value={s.simulatedEmails} />
      </div>

      <div className="row mt">
        {TABS.map((t) => (
          <button key={t} className={`btn ${tab === t ? '' : 'ghost'} sm`} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      <div className="card mt table-wrap">
        {tab === 'Users' && (data.users.length ? (
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>State</th><th>Assets</th><th>Nominee</th><th>Last activity</th></tr></thead>
            <tbody>{data.users.map((u) => (
              <tr key={u.id}><td>{u.name}</td><td className="small muted">{u.email}</td><td>{u.role}</td>
                <td><Badge status={u.inactivityState} /></td><td>{u.assetCount}</td>
                <td>{u.nominee ? <Badge status={u.nominee.verificationStatus} /> : '—'}</td>
                <td className="small muted">{fmtDate(u.lastActivityAt)}</td></tr>
            ))}</tbody>
          </table>
        ) : <Empty text="No users." />)}

        {tab === 'Inactivity Events' && (data.inactivityEvents.length ? (
          <table>
            <thead><tr><th>User</th><th>From</th><th>To</th><th>Trigger</th><th>When</th></tr></thead>
            <tbody>{data.inactivityEvents.map((e) => (
              <tr key={e._id}><td className="small">{e.user?.email}</td><td><Badge status={e.fromState} /></td>
                <td><Badge status={e.toState} /></td><td className="small">{e.trigger}</td>
                <td className="small muted">{fmtDate(e.createdAt)}</td></tr>
            ))}</tbody>
          </table>
        ) : <Empty text="No inactivity events." />)}

        {tab === 'Email Events' && (data.emailEvents.length ? (
          <table>
            <thead><tr><th>User</th><th>Type</th><th>Recipient</th><th>Subject</th><th>Status</th><th>When</th></tr></thead>
            <tbody>{data.emailEvents.map((e) => (
              <tr key={e._id}><td className="small">{e.user?.email}</td><td className="small">{e.type.replace(/_/g, ' ')}</td>
                <td className="small muted">{e.recipient}</td><td className="small">{e.subject}</td>
                <td><Badge status={e.status} /></td><td className="small muted">{fmtDate(e.createdAt)}</td></tr>
            ))}</tbody>
          </table>
        ) : <Empty text="No email events." />)}

        {tab === 'Transfers' && (data.transfers.length ? (
          <table>
            <thead><tr><th>User</th><th>Asset</th><th>Nominee</th><th>Status</th><th>Risk</th><th>Transaction</th><th>When</th></tr></thead>
            <tbody>{data.transfers.map((t) => (
              <tr key={t._id}><td className="small">{t.user?.email}</td><td>{t.assetName}</td>
                <td className="small muted">{t.nomineeName}</td><td><Badge status={t.status} /></td>
                <td>{t.riskEvaluation ? <Badge status={t.riskEvaluation.riskLevel} /> : '—'}</td>
                <td className="mono small">{t.blockchainTransaction?.transactionId || '—'}</td>
                <td className="small muted">{fmtDate(t.createdAt)}</td></tr>
            ))}</tbody>
          </table>
        ) : <Empty text="No transfers." />)}

        {tab === 'Risk Evaluations' && (data.riskEvaluations.length ? (
          <table>
            <thead><tr><th>User</th><th>Score</th><th>Risk</th><th>Decision</th><th>Engine</th><th>When</th></tr></thead>
            <tbody>{data.riskEvaluations.map((r) => (
              <tr key={r._id}><td className="small">{r.user?.email}</td><td>{r.activityScore}</td>
                <td><Badge status={r.riskLevel} /></td><td><Badge status={r.ethical?.decision} /></td>
                <td className="mono small">{r.engine}</td><td className="small muted">{fmtDate(r.createdAt)}</td></tr>
            ))}</tbody>
          </table>
        ) : <Empty text="No risk evaluations." />)}

        {tab === 'Blockchain Records' && (data.blockchainTransactions.length ? (
          <table>
            <thead><tr><th>Transaction ID</th><th>User</th><th>Asset</th><th>Block</th><th>Status</th><th>When</th></tr></thead>
            <tbody>{data.blockchainTransactions.map((t) => (
              <tr key={t._id}><td className="mono">{t.transactionId}</td><td className="small">{t.user?.email}</td>
                <td>{t.asset}</td><td className="mono">{t.blockNumber}</td><td><Badge status={t.status} /></td>
                <td className="small muted">{fmtDate(t.createdAt)}</td></tr>
            ))}</tbody>
          </table>
        ) : <Empty text="No blockchain records." />)}
      </div>
    </div>
  );
}
