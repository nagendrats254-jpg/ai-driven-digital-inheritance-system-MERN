import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { assetApi, blockchainApi, inactivityApi, nomineeApi, riskApi, transferApi } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Badge, ErrorState, Loader, Stat, ago, money } from '../components/ui.jsx';
import DemoControls from '../components/DemoControls.jsx';

export default function Dashboard() {
  const { user, refresh } = useAuth();
  const [state, setState] = useState({ loading: true, error: null, data: null });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const [inactivity, assets, nominee, risk, transfers, chain] = await Promise.all([
        inactivityApi.status(), assetApi.list(), nomineeApi.get(), riskApi.preview(), transferApi.list(), blockchainApi.list(),
      ]);
      setState({ loading: false, error: null, data: { inactivity, assets, nominee, risk, transfers, chain } });
    } catch (e) {
      setState({ loading: false, error: e.message, data: null });
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (state.loading) return <Loader text="Loading dashboard…" />;
  if (state.error) return <ErrorState message={state.error} onRetry={load} />;

  const { inactivity, assets, nominee, risk, transfers, chain } = state.data;
  const totalValue = assets.reduce((s, a) => s + (a.estimatedValue || 0), 0);
  const transferStatus = transfers.some((t) => t.status === 'COMPLETED')
    ? 'COMPLETED'
    : transfers.length ? 'PENDING' : 'NOT_STARTED';

  return (
    <div>
      <div className="row between mb">
        <div>
          <h2>Welcome back, {user?.name}</h2>
          <p className="muted small" style={{ margin: 0 }}>Server time {new Date(inactivity.serverTime).toLocaleString()}</p>
        </div>
        <button className="btn ghost sm" onClick={load}>Refresh</button>
      </div>

      <div className="grid cols-4">
        <Stat label="Account Status" value={<Badge status="ACTIVE" />} foot={`${user?.loginCount || 0} logins recorded`} />
        <Stat label="Last Activity" value={ago(inactivity.lastActivityAt)} foot={`${inactivity.inactiveForMinutes} min inactive`} />
        <Stat label="Inactivity Status" value={<Badge status={inactivity.inactivityState} />} foot={`Warning at ${inactivity.thresholds.warning} min`} />
        <Stat label="Digital Assets" value={assets.length} foot={`Total value ${money(totalValue)}`} />
        <Stat label="Nominee" value={<Badge status={nominee ? nominee.verificationStatus : 'PENDING'} />} foot={nominee?.name || 'Not registered'} />
        <Stat label="Transfer Status" value={<Badge status={transferStatus} />} foot={`${transfers.length} transfer record(s)`} />
        <Stat label="Risk Status" value={<Badge status={risk.riskLevel} />} foot={`Activity score ${risk.activityScore}/100`} />
        <Stat label="Blockchain Status" value={<Badge status={chain.length ? 'RECORDED' : 'PENDING'} />} foot={`${chain.length} simulated transaction(s)`} />
      </div>

      <div className="grid cols-2 mt">
        <div className="card">
          <h3>Activity Score</h3>
          <div className="row between"><span className="muted small">risk-analysis module</span><strong>{risk.activityScore}/100</strong></div>
          <div className="bar-track mt"><div className="bar-fill" style={{ width: `${risk.activityScore}%` }} /></div>
          <p className="muted small mt">
            0–30 high inactivity risk · 31–60 medium · 61–100 low. Computed from inactivity duration, login frequency,
            recent account actions, nominee verification and registered assets.
          </p>
          <Link className="btn ghost sm" to="/app/risk">Open risk analysis</Link>
        </div>

        <div className="card">
          <h3>Confirm you are active</h3>
          <p className="muted small">
            Clicking below updates <span className="mono">lastActivityAt</span> in MongoDB, resets the workflow to ACTIVE
            and records an activity event.
          </p>
          <button className="btn" onClick={async () => { await inactivityApi.confirm(); await refresh(); load(); }}>
            I&apos;m Still Active
          </button>
        </div>
      </div>

      {(user?.role === 'ADMIN' || inactivity.prototypeMode) && (
        <div className="mt"><DemoControls onChange={() => { refresh(); load(); }} /></div>
      )}
    </div>
  );
}
